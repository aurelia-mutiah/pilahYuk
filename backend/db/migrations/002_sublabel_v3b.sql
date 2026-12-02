-- 002_sublabel_v3b.sql - sinkronisasi sub-label dengan taksonomi AI v3b

-- 1) Lepas constraint lama
alter table detections drop constraint if exists detections_sub_category_check;

-- 2) Normalisasi baris lama
update detections set sub_category = 'Sisa_Makanan' where sub_category = 'Limbah_Biologis';
update detections
   set sub_category = null, sub_confidence = null, is_sub_low_confidence = false
 where sub_category = 'Aerosol_Elektronik';

-- 3) Constraint baru (12 nilai; NULL tetap diizinkan)
alter table detections add constraint detections_sub_category_check check (sub_category in (
  'Anorganik_Lainnya','Kaca_Logam','Kertas_Karton','Plastik_Kemasan','Tekstil',
  'Residu_Organik','Sisa_Makanan',
  'Aerosol','Baterai','Elektronik','Medis_Farmasi','B3_Lainnya'));

-- 4) Hapus panduan lama; panduan baru diisi ulang oleh npm run db:seed
delete from guidance_content where sub_category in ('Limbah_Biologis','Aerosol_Elektronik');
