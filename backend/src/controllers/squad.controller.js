const squadService = require('../services/squad.service');

const create = async (req, res, next) => {
  try {
    const body = req.body || {};
    const result = await squadService.createSquad(req.user.id, body.name);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
};

const join = async (req, res, next) => {
  try {
    const body = req.body || {};
    const result = await squadService.joinSquad(req.user.id, body.inviteCode);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

const getDetail = async (req, res, next) => {
  try {
    const result = await squadService.getSquadDetail(req.user.id, req.params.squadId);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

module.exports = { create, join, getDetail };
