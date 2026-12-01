const fs = require('fs/promises');
const path = require('path');
const { env } = require('../config/env');

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FILE_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$/i;

const baseDir = () => env.uploadDir;

const assertFileName = (name) => {
  if (typeof name !== 'string' || !FILE_RE.test(name)) {
    throw new Error('Nama berkas foto tidak valid');
  }
};

const getPhotoPath = (photoFileName) => {
  assertFileName(photoFileName);
  const base = baseDir();
  const full = path.resolve(base, photoFileName);
  if (path.dirname(full) !== base) throw new Error('Path foto di luar UPLOAD_DIR');
  return full;
};

const savePhoto = async (detectionId, buffer) => {
  if (typeof detectionId !== 'string' || !UUID_RE.test(detectionId)) {
    throw new Error('detectionId bukan UUID');
  }
  if (!Buffer.isBuffer(buffer)) throw new Error('buffer foto tidak valid');

  const fileName = `${detectionId}.jpg`;
  const target = getPhotoPath(fileName);
  const tmp = `${target}.${process.pid}.tmp`;

  await fs.mkdir(baseDir(), { recursive: true });
  try {
    await fs.writeFile(tmp, buffer);
    await fs.rename(tmp, target);
  } catch (err) {
    await fs.rm(tmp, { force: true }).catch(() => {});
    throw err;
  }
  return fileName;
};

const deletePhoto = async (photoFileName) => {
  const full = getPhotoPath(photoFileName);
  try {
    await fs.unlink(full);
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
};

module.exports = { savePhoto, getPhotoPath, deletePhoto };
