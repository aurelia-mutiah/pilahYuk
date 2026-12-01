// Uji manual penyimpanan foto: node scripts/check-photostorage.js
// Memakai folder sementara di os.tmpdir(); UPLOAD_DIR asli tidak disentuh.
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pilahyuk-photo-'));
process.env.UPLOAD_DIR = tmpDir; // harus sebelum service diimpor
const { savePhoto, getPhotoPath, deletePhoto } = require('../src/services/photoStorage.service');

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

    await deletePhoto(name);
    report(!fs.existsSync(p), 'berkas terhapus', 'masih ada');
    report(!(await throws(() => deletePhoto(name))), 'hapus ulang (ENOENT) diabaikan', 'melempar');

    report(await throws(() => getPhotoPath('../x.jpg')), 'getPhotoPath menolak "../"', 'lolos');
    report(await throws(() => getPhotoPath(`..\\${id}.jpg`)), 'getPhotoPath menolak backslash', 'lolos');
    report(await throws(() => getPhotoPath(`sub/${id}.jpg`)), 'getPhotoPath menolak separator', 'lolos');
    report(await throws(() => getPhotoPath('foto.jpg')), 'getPhotoPath menolak non-UUID', 'lolos');
    report(await throws(() => deletePhoto('../../etc/passwd')), 'deletePhoto menolak nama tak valid', 'lolos');
    report(await throws(() => savePhoto('../evil', data)), 'savePhoto menolak id non-UUID', 'lolos');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
  process.exit(failed > 0 ? 1 : 0);
};

main().catch((e) => {
  console.log(`GAGAL  skrip error: ${e.message}`);
  process.exit(1);
});
