const fs = require('fs/promises');
const path = require('path');
const { env } = require('../config/env');

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FILE_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$/i;

const CONTENT_TYPE = 'image/jpeg';
const HEALTH_TIMEOUT_MS = 3000;

const baseDir = () => env.uploadDir;

const assertFileName = (name) => {
  if (typeof name !== 'string' || !FILE_RE.test(name)) {
    throw new Error('Nama berkas foto tidak valid');
  }
};

const assertSaveArgs = (detectionId, buffer) => {
  if (typeof detectionId !== 'string' || !UUID_RE.test(detectionId)) {
    throw new Error('detectionId bukan UUID');
  }
  if (!Buffer.isBuffer(buffer)) throw new Error('buffer foto tidak valid');
};

// ---------- Mode disk ----------

const getPhotoPath = (photoFileName) => {
  assertFileName(photoFileName);
  const base = baseDir();
  const full = path.resolve(base, photoFileName);
  if (path.dirname(full) !== base) throw new Error('Path foto di luar UPLOAD_DIR');
  return full;
};

const createDiskStorage = () => ({
  async savePhoto(detectionId, buffer) {
    assertSaveArgs(detectionId, buffer);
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
  },

  async getPhotoStream(photoFileName) {
    const full = getPhotoPath(photoFileName);
    try {
      // Buka dulu agar ENOENT terdeteksi sebelum stream dikembalikan.
      const handle = await fs.open(full, 'r');
      const stream = handle.createReadStream({ autoClose: true });
      return { stream, contentType: CONTENT_TYPE };
    } catch (err) {
      if (err.code === 'ENOENT') return null;
      throw err;
    }
  },

  async deletePhoto(photoFileName) {
    const full = getPhotoPath(photoFileName);
    try {
      await fs.unlink(full);
    } catch (err) {
      if (err.code !== 'ENOENT') throw err;
    }
  },

  async checkStorage() {
    await fs.access(baseDir(), fs.constants.W_OK);
  },
});

// ---------- Mode blob ----------

const isBlobNotFound = (err) =>
  Boolean(err) && (err.statusCode === 404 || err.code === 'BlobNotFound');

// containerClient bisa diinjeksi (fake) agar dapat diuji tanpa Azure.
const createBlobStorage = (containerClient) => ({
  async savePhoto(detectionId, buffer) {
    assertSaveArgs(detectionId, buffer);
    const fileName = `${detectionId}.jpg`;
    const blob = containerClient.getBlockBlobClient(fileName);
    await blob.uploadData(buffer, { blobHTTPHeaders: { blobContentType: CONTENT_TYPE } });
    return fileName;
  },

  async getPhotoStream(photoFileName) {
    assertFileName(photoFileName);
    try {
      const res = await containerClient.getBlockBlobClient(photoFileName).download();
      if (!res.readableStreamBody) return null;
      return { stream: res.readableStreamBody, contentType: CONTENT_TYPE };
    } catch (err) {
      if (isBlobNotFound(err)) return null;
      throw err;
    }
  },

  async deletePhoto(photoFileName) {
    assertFileName(photoFileName);
    try {
      await containerClient.getBlockBlobClient(photoFileName).delete();
    } catch (err) {
      if (!isBlobNotFound(err)) throw err;
    }
  },

  async checkStorage() {
    let timer;
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('timeout')), HEALTH_TIMEOUT_MS);
    });
    try {
      const exists = await Promise.race([
        containerClient.exists({ abortSignal: AbortSignal.timeout(HEALTH_TIMEOUT_MS) }),
        timeout,
      ]);
      if (!exists) throw new Error('kontainer tidak ditemukan');
    } finally {
      clearTimeout(timer);
    }
  },
});

let cachedContainer = null;

const getContainerClient = () => {
  if (cachedContainer) return cachedContainer;
  const { BlobServiceClient } = require('@azure/storage-blob');
  let service;
  if (env.azureStorageConnectionString) {
    service = BlobServiceClient.fromConnectionString(env.azureStorageConnectionString);
  } else {
    const { DefaultAzureCredential } = require('@azure/identity');
    service = new BlobServiceClient(
      `https://${env.azureStorageAccount}.blob.core.windows.net`,
      new DefaultAzureCredential(),
    );
  }
  cachedContainer = service.getContainerClient(env.azureStorageContainer);
  return cachedContainer;
};

// ---------- Pemilihan implementasi ----------

let disk = null;
let blob = null;

const impl = () => {
  if (env.photoStorage === 'blob') {
    if (!blob) blob = createBlobStorage(getContainerClient());
    return blob;
  }
  if (!disk) disk = createDiskStorage();
  return disk;
};

const savePhoto = (detectionId, buffer) => impl().savePhoto(detectionId, buffer);
const getPhotoStream = (photoFileName) => impl().getPhotoStream(photoFileName);
const deletePhoto = (photoFileName) => impl().deletePhoto(photoFileName);
const checkStorage = () => impl().checkStorage();

module.exports = {
  savePhoto,
  getPhotoStream,
  deletePhoto,
  checkStorage,
  getPhotoPath, // hanya bermakna untuk mode disk
  createDiskStorage,
  createBlobStorage,
};
