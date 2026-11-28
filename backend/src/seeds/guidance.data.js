

// BE-06 - Konten panduan pembuangan PilahYuk.
// Referensi: PRD v1.3 dan backend/SDD.md Lampiran A.
// Status: draf kurasi, menunggu review tim.

const guidanceData = [
  // ==========================================
  // PANDUAN KATEGORI (FALLBACK)
  // ==========================================

  {
    category: 'Organik',
    subCategory: null,
    title: 'Cara Menangani Sampah Organik',
    instructions:
      'Pisahkan dari sampah anorganik dan B3. Sampah organik yang sesuai dapat diolah menjadi kompos atau dibuang ke tempat sampah organik.',
    isHazardWarning: false,
  },
  {
    category: 'Anorganik',
    subCategory: null,
    title: 'Cara Menangani Sampah Anorganik',
    instructions:
      'Pisahkan menurut jenisnya. Bersihkan dan keringkan sampah yang aman untuk dibersihkan. Serahkan ke bank sampah atau fasilitas daur ulang sesuai ketentuan penerimaan.',
    isHazardWarning: false,
  },
  {
    category: 'B3',
    subCategory: null,
    title: 'Waspada: Limbah B3',
    instructions:
      'Jangan mencampur limbah B3 dengan sampah biasa, membakar, atau membuangnya ke saluran air. Pisahkan secara aman dan hubungi fasilitas pengelolaan limbah resmi untuk petunjuk penyerahan.',
    isHazardWarning: true,
  },

  // ==========================================
  // SUBLABEL ANORGANIK
  // ==========================================

  {
    category: 'Anorganik',
    subCategory: 'Tekstil',
    title: 'Tekstil / Pakaian',
    instructions:
      'Gunakan kembali atau donasikan pakaian yang masih layak. Tekstil yang rusak dapat dimanfaatkan kembali atau diserahkan ke pengumpul tekstil yang menerimanya.',
    isHazardWarning: false,
  },
  {
    category: 'Anorganik',
    subCategory: 'Kertas_Karton',
    title: 'Kertas & Karton',
    instructions:
      'Jaga kertas dan karton tetap bersih dan kering. Ratakan kardus dan pisahkan bahan lain jika memungkinkan. Ikuti ketentuan penerimaan bank sampah.',
    isHazardWarning: false,
  },
  {
    category: 'Anorganik',
    subCategory: 'Plastik_Kemasan',
    title: 'Plastik Kemasan',
    instructions:
      'Kosongkan kemasan nonberbahaya, bersihkan, dan keringkan. Pisahkan berdasarkan jenis plastik jika memungkinkan, lalu serahkan ke fasilitas daur ulang yang menerimanya.',
    isHazardWarning: false,
  },

  // ==========================================
  // SUBLABEL ORGANIK
  // ==========================================

  {
    category: 'Organik',
    subCategory: 'Limbah_Biologis',
    title: 'Limbah Biologis',
    instructions:
      'Pisahkan daun, ranting, dan limbah tanaman dari sampah lainnya. Limbah tanaman yang sesuai dapat dimanfaatkan untuk kompos atau biopori.',
    isHazardWarning: false,
  },
  {
    category: 'Organik',
    subCategory: 'Sisa_Makanan',
    title: 'Sisa Makanan',
    instructions:
      'Pisahkan sisa makanan dari kemasan. Olah menjadi kompos jika sesuai dengan metode pengomposan yang digunakan, atau buang ke wadah sampah organik.',
    isHazardWarning: false,
  },

  // ==========================================
  // SUBLABEL B3
  // ==========================================

  {
    category: 'B3',
    subCategory: 'Baterai',
    title: 'Baterai Bekas',
    instructions:
      'Jangan mencampur baterai dengan sampah biasa, membakar, atau membongkarnya. Simpan baterai yang masih utuh secara terpisah dan hindari kontak antarkutub. Hubungi fasilitas pengumpulan resmi untuk baterai rusak atau bocor.',
    isHazardWarning: true,
  },
  {
    category: 'B3',
    subCategory: 'Medis_Farmasi',
    title: 'Limbah Medis & Farmasi',
    instructions:
      'Jangan mencampur limbah medis dan farmasi dengan sampah biasa atau membuangnya ke saluran air. Hindari kontak langsung dengan limbah terkontaminasi dan benda tajam. Hubungi fasilitas kesehatan atau apotek untuk petunjuk penanganan dan penyerahan yang sesuai.',
    isHazardWarning: true,
  },
  {
    category: 'B3',
    subCategory: 'Aerosol_Elektronik',
    title: 'Kaleng Aerosol & Elektronik',
    instructions:
      'Jangan mencampur aerosol dan limbah elektronik dengan sampah biasa. Jangan menusuk, membakar, membongkar, atau memaksa mengosongkan aerosol. Pisahkan aerosol dari perangkat elektronik dan hubungi fasilitas pengumpulan resmi yang sesuai.',
    isHazardWarning: true,
  },
];

module.exports = guidanceData;
