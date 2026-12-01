const { pool, withTransaction } = require('../config/db');

// DRAF, wajib dikurasi tim sebelum demo (backend/SDD.md Lampiran A).
// Terutama B3 dan medis: periksa kebenaran praktik dan sesuaikan dengan fasilitas setempat.
const GUIDANCE = [
  // Panduan kategori (fallback, sub_category null)
  {
    category: 'Organik',
    subCategory: null,
    title: 'Cara Menangani Sampah Organik',
    instructions:
      'Pisahkan dari sampah kering. Bisa dikomposkan atau dibuang ke tempat sampah organik. Hindari mencampur dengan plastik.',
    isHazardWarning: false,
  },
  {
    category: 'Anorganik',
    subCategory: null,
    title: 'Cara Menangani Sampah Anorganik',
    instructions:
      'Bersihkan dari sisa makanan/cairan, keringkan, lalu pisahkan menurut jenisnya untuk bank sampah atau tempat daur ulang.',
    isHazardWarning: false,
  },
  {
    category: 'B3',
    subCategory: null,
    title: 'Waspada: Limbah B3',
    instructions:
      'Jangan dibuang ke tempat sampah biasa atau saluran air. Simpan terpisah dalam wadah tertutup dan serahkan ke titik pengumpulan limbah B3 / fasilitas resmi.',
    isHazardWarning: true,
  },
  // Panduan sub-label
  {
    category: 'Anorganik',
    subCategory: 'Kertas_Karton',
    title: 'Kertas & Karton',
    instructions:
      'Jaga tetap kering dan bersih, ratakan kardus, lepas lakban/plastik bila mudah. Kertas berminyak atau basah tidak bisa didaur ulang.',
    isHazardWarning: false,
  },
  {
    category: 'Anorganik',
    subCategory: 'Plastik_Kemasan',
    title: 'Plastik Kemasan',
    instructions:
      'Kosongkan, bilas, keringkan. Pisahkan tutup/label bila memungkinkan; setorkan ke bank sampah.',
    isHazardWarning: false,
  },
  {
    category: 'Anorganik',
    subCategory: 'Tekstil',
    title: 'Tekstil / Pakaian',
    instructions:
      'Bila masih layak, donasikan atau gunakan ulang. Yang rusak bisa dijadikan lap atau diserahkan ke pengumpul tekstil.',
    isHazardWarning: false,
  },
  {
    category: 'Organik',
    subCategory: 'Limbah_Biologis',
    title: 'Limbah Biologis (daun, ranting, dsb.)',
    instructions: 'Kumpulkan untuk kompos atau biopori. Potong kecil agar cepat terurai.',
    isHazardWarning: false,
  },
  {
    category: 'Organik',
    subCategory: 'Sisa_Makanan',
    title: 'Sisa Makanan',
    instructions:
      'Tiriskan cairan, pisahkan dari kemasan, olah menjadi kompos/pakan maggot, atau buang ke wadah organik.',
    isHazardWarning: false,
  },
  {
    category: 'B3',
    subCategory: 'Baterai',
    title: 'Baterai Bekas',
    instructions:
      'Jangan dibuang ke tempat sampah biasa dan jangan dibakar/dibongkar. Tutup kutub dengan selotip, simpan di wadah kering, serahkan ke titik kumpul baterai bekas.',
    isHazardWarning: true,
  },
  {
    category: 'B3',
    subCategory: 'Medis_Farmasi',
    title: 'Limbah Medis & Farmasi',
    instructions:
      'Jangan dibuang sembarangan atau dialirkan ke saluran air. Tutup rapat, pisahkan dari sampah rumah tangga, dan tanyakan ke apotek/fasilitas kesehatan terdekat tentang penyerahan limbah.',
    isHazardWarning: true,
  },
  {
    category: 'B3',
    subCategory: 'Aerosol_Elektronik',
    title: 'Kaleng Aerosol & Elektronik',
    instructions:
      'Jangan ditusuk atau dibakar. Habiskan/kosongkan sesuai petunjuk kemasan, serahkan aerosol dan perangkat elektronik (e-waste) ke titik pengumpulan resmi.',
    isHazardWarning: true,
  },
];

const UPSERT_SQL = `
  INSERT INTO guidance_content (category, sub_category, title, instructions, is_hazard_warning)
  VALUES ($1, $2, $3, $4, $5)
  ON CONFLICT (category, (coalesce(sub_category, '')))
  DO UPDATE SET title = excluded.title,
                instructions = excluded.instructions,
                is_hazard_warning = excluded.is_hazard_warning`;

const run = async () => {
  const total = await withTransaction(async (client) => {
    for (const g of GUIDANCE) {
      await client.query(UPSERT_SQL, [
        g.category,
        g.subCategory,
        g.title,
        g.instructions,
        g.isHazardWarning,
      ]);
    }
    const { rows } = await client.query('SELECT count(*)::int AS n FROM guidance_content');
    return rows[0].n;
  });
  console.log(`Seed panduan selesai. Jumlah baris guidance_content: ${total}`);
};

run()
  .catch((err) => {
    console.error('Seed panduan gagal:', err.code || err.name);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
