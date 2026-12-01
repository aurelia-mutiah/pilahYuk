const { pool, withTransaction } = require('../config/db');
const { AppError } = require('../utils/AppError');
const { generateInviteCode } = require('../utils/inviteCode');
const squadRepository = require('../repositories/squad.repository');

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_CODE_ATTEMPTS = 5;

const badRequest = () => new AppError(400, 'BAD_REQUEST', 'Permintaan tidak valid');
const alreadyInSquad = () =>
  new AppError(409, 'ALREADY_IN_SQUAD', 'Kamu sudah tergabung di sebuah Squad');
const squadNotFound = () => new AppError(404, 'NOT_FOUND', 'Squad tidak ditemukan');

const isInviteCodeCollision = (err) =>
  err && err.code === '23505' && /invite_code/.test(`${err.constraint || ''}`);

const createSquad = async (userId, name) => {
  if (typeof name !== 'string') throw badRequest();
  const trimmed = name.trim();
  if (trimmed.length < 3 || trimmed.length > 40) throw badRequest();

  for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt += 1) {
    const inviteCode = generateInviteCode();
    try {
      const squadId = await withTransaction(async (client) => {
        const { id } = await squadRepository.insertSquad(client, {
          name: trimmed,
          inviteCode,
          createdBy: userId,
        });
        const ok = await squadRepository.setUserSquadIfNone(client, userId, id);
        if (!ok) throw alreadyInSquad(); // rollback otomatis
        return id;
      });
      return { squadId, name: trimmed, inviteCode };
    } catch (err) {
      if (!isInviteCodeCollision(err)) throw err;
    }
  }
  throw new AppError(500, 'INTERNAL_ERROR', 'Terjadi kesalahan pada server');
};

const joinSquad = async (userId, inviteCode) => {
  if (typeof inviteCode !== 'string') throw badRequest();
  const code = inviteCode.trim().toUpperCase();
  if (code === '') throw badRequest();

  const squad = await squadRepository.findByInviteCode(code);
  if (!squad) {
    throw new AppError(404, 'INVALID_INVITE_CODE', 'Kode undangan tidak valid');
  }
  const ok = await squadRepository.setUserSquadIfNone(pool, userId, squad.id);
  if (!ok) throw alreadyInSquad();
  return { message: 'Berhasil bergabung ke Squad', squadId: squad.id };
};

const getSquadDetail = async (userId, squadId) => {
  if (typeof squadId !== 'string' || !UUID_RE.test(squadId)) throw squadNotFound();

  const ownSquadId = await squadRepository.findUserSquadId(userId);
  if (!ownSquadId || ownSquadId !== squadId) throw squadNotFound();

  const squad = await squadRepository.findById(squadId);
  if (!squad) throw squadNotFound();

  const [members, score] = await Promise.all([
    squadRepository.listMembers(squadId),
    squadRepository.scoreForSquad(squadId),
  ]);
  return {
    squadId: squad.id,
    name: squad.name,
    inviteCode: squad.inviteCode,
    members,
    score,
  };
};

module.exports = { createSquad, joinSquad, getSquadDetail };
