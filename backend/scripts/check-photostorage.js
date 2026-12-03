// Uji manual penyimpanan foto: node scripts/check-photostorage.js
// Memakai folder sementara di os.tmpdir(); UPLOAD_DIR asli tidak disentuh.
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pilahyuk-photo-'));
process.env.UPLOAD_DIR = tmpDir; // harus sebelum service diimpor
const { Readable } = require('stream');
const {
  savePhoto,
  getPhotoPath,
  deletePhoto,
  getPhotoStream,
  checkStorage,
  createBlobStorage,
} = require('../src/services/photoStorage.service');

let failed = 0;
const report = (ok, name, detail) => {
  console.log(`${ok ? 'LULUS' : 'GAGAL'}  ${name}${ok ? '' : ` -> ${detail}`}`);
  if (!ok) failed += 1;
};

const throws = async (fn) => {
  try {
    await fn();
    return false;
  } catch {
    return true;
  }
};

const readAll = async (stream) => {
  const chunks = [];
  for await (const c of stream) chunks.push(Buffer.from(c));
  return Buffer.concat(chunks);
};

// Fake container client in-memory: meniru perilaku @azure/storage-blob tanpa Azure.
const makeFakeContainer = () => {
  const store = new Map();
  const notFound = () => Object.assign(new Error('BlobNotFound'), { statusCode: 404, code: 'BlobNotFound' });
  return {
    store,
    exists: async () => true,
    getBlockBlobClient: (name) => ({
      uploadData: async (buf, opts) => {
        store.set(name, { buf: Buffer.from(buf), type: opts?.blobHTTPHeaders?.blobContentType });
      },
      download: async () => {
        if (!store.has(name)) throw notFound();
        return { readableStreamBody: Readable.from([store.get(name).buf]) };
      },
      delete: async () => {
        if (!store.has(name)) throw notFound();
        store.delete(name);
      },
    }),
  };
};

const checkBlobMode = async () => {
  const container = makeFakeContainer();
  const blob = createBlobStorage(container);
  const id = crypto.randomUUID();
  const data = Buffer.from([0xff, 0xd8, 0xff, 9, 8, 7]);

  const name = await blob.savePhoto(id, data);
  report(name === `${id}.jpg`, 'blob: savePhoto mengembalikan <uuid>.jpg', name);
  report(
    container.store.get(name)?.type === 'image/jpeg',
    'blob: contentType image/jpeg dikirim',
    'tidak ada',
  );

  const got = await blob.getPhotoStream(name);
  report(
    Boolean(got) && got.contentType === 'image/jpeg' && (await readAll(got.stream)).equals(data),
    'blob: stream isi sama',
    'tidak cocok',
  );
  report(
    (await blob.getPhotoStream(`${crypto.randomUUID()}.jpg`)) === null,
    'blob: stream berkas tak ada -> null',
    'bukan null',
  );

  await blob.deletePhoto(name);
  report(!container.store.has(name), 'blob: berkas terhapus', 'masih ada');
  report(!(await throws(() => blob.deletePhoto(name))), 'blob: hapus ulang idempoten', 'melempar');

  report(await throws(() => blob.savePhoto('../evil', data)), 'blob: savePhoto menolak id non-UUID', 'lolos');
  report(await throws(() => blob.savePhoto(id, 'bukan buffer')), 'blob: savePhoto menolak non-Buffer', 'lolos');
  report(await throws(() => blob.getPhotoStream('../x.jpg')), 'blob: getPhotoStream menolak nama tak valid', 'lolos');
  report(await throws(() => blob.deletePhoto('foto.jpg')), 'blob: deletePhoto menolak nama tak valid', 'lolos');
  report(!(await throws(() => blob.checkStorage())), 'blob: checkStorage lulus (kontainer ada)', 'gagal');

  const missing = { ...container, exists: async () => false };
  report(await throws(() => createBlobStorage(missing).checkStorage()), 'blob: checkStorage gagal bila kontainer tak ada', 'lolos');

  const failing = {
    ...container,
    getBlockBlobClient: () => ({
      download: async () => {
        throw Object.assign(new Error('boom'), { statusCode: 500 });
      },
    }),
  };
  report(
    await throws(() => createBlobStorage(failing).getPhotoStream(`${id}.jpg`)),
    'blob: error non-404 diteruskan',
    'ditelan',
  );
};

const main = async () => {
  const id = crypto.randomUUID();
  const data = Buffer.from([0xff, 0xd8, 0xff, 1, 2, 3]);
  try {
    const name = await savePhoto(id, data);
    report(name === `${id}.jpg`, 'savePhoto mengembalikan <uuid>.jpg', name);

    const p = getPhotoPath(name);
    report(fs.existsSync(p) && fs.readFileSync(p).equals(data), 'berkas ada dan isi sama', 'tidak cocok');
    report(path.dirname(p) === path.resolve(tmpDir), 'path di dalam UPLOAD_DIR', 'di luar folder');
    report(
      !fs.readdirSync(tmpDir).some((f) => f.endsWith('.tmp')),
      'tidak ada berkas .tmp tersisa',
      'ada sisa',
    );

    const got = await getPhotoStream(name);
    report(
      Boolean(got) && got.contentType === 'image/jpeg' && (await readAll(got.stream)).equals(data),
      'disk: getPhotoStream mengembalikan isi sama',
      'tidak cocok',
    );
    report(
      (await getPhotoStream(`${crypto.randomUUID()}.jpg`)) === null,
      'disk: getPhotoStream berkas tak ada -> null',
      'bukan null',
    );
    report(
      (await throws(() => checkStorage())) === false,
      'disk: checkStorage lulus untuk UPLOAD_DIR yang bisa ditulis',
      'gagal',
    );

    await deletePhoto(name);
    report(!fs.existsSync(p), 'berkas terhapus', 'masih ada');
    report(!(await throws(() => deletePhoto(name))), 'hapus ulang (ENOENT) diabaikan', 'melempar');

    report(await throws(() => getPhotoPath('../x.jpg')), 'getPhotoPath menolak "../"', 'lolos');
    report(await throws(() => getPhotoPath(`..\\${id}.jpg`)), 'getPhotoPath menolak backslash', 'lolos');
    report(await throws(() => getPhotoPath(`sub/${id}.jpg`)), 'getPhotoPath menolak separator', 'lolos');
    report(await throws(() => getPhotoPath('foto.jpg')), 'getPhotoPath menolak non-UUID', 'lolos');
    report(await throws(() => deletePhoto('../../etc/passwd')), 'deletePhoto menolak nama tak valid', 'lolos');
    report(await throws(() => savePhoto('../evil', data)), 'savePhoto menolak id non-UUID', 'lolos');

    await checkBlobMode();
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
  process.exit(failed > 0 ? 1 : 0);
};

main().catch((e) => {
  console.log(`GAGAL  skrip error: ${e.message}`);
  process.exit(1);
});
