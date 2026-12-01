-- 001_init.sql — skema awal PilahYuk (PostgreSQL / Supabase)

-- 1) users ---------------------------------------------------------------
create table users (
  id            uuid primary key default gen_random_uuid(),
  name          text        not null,
  email         text        not null,
  password_hash text        not null,           -- hasil bcrypt; JANGAN pernah dikembalikan di API
  squad_id      uuid,                           -- null = belum punya squad (FK ditambah setelah tabel squads)
  created_at    timestamptz not null default now()
);
create unique index users_email_uidx on users (lower(email));

-- 2) squads --------------------------------------------------------------
create table squads (
  id          uuid primary key default gen_random_uuid(),
  name        text        not null check (char_length(name) between 3 and 40),
  invite_code text        not null unique,
  created_by  uuid        not null references users (id),
  created_at  timestamptz not null default now()
);

alter table users
  add constraint users_squad_fk
  foreign key (squad_id) references squads (id) on delete set null;
create index users_squad_idx on users (squad_id);

-- 3) detections ----------------------------------------------------------
create table detections (
  id                    uuid primary key,        -- dibuat di Node (crypto.randomUUID()) sebelum foto disimpan
  user_id               uuid        not null references users (id) on delete cascade,
  category              text        not null check (category in ('Organik','Anorganik','B3')),
  confidence            real        not null check (confidence between 0 and 1),
  is_low_confidence     boolean     not null,
  sub_category          text        check (sub_category in (
                          'Tekstil','Kertas_Karton','Plastik_Kemasan',
                          'Limbah_Biologis','Sisa_Makanan',
                          'Baterai','Medis_Farmasi','Aerosol_Elektronik')),
  sub_confidence        real        check (sub_confidence between 0 and 1),
  is_sub_low_confidence boolean     not null default false,
  main_probabilities    jsonb,                    -- [USULAN] audit: {"Organik":..,"Anorganik":..,"B3":..}
  sub_probabilities     jsonb,                    -- [USULAN]
  photo_path            text        not null,     -- nama berkas relatif terhadap UPLOAD_DIR (BUKAN URL publik)
  photo_mime            text        not null default 'image/jpeg',
  model_version         text        not null,     -- mis. "siglip-api-1.1.0"
  inference_ms          integer,                  -- dari inference_time_ms layanan AI
  created_at            timestamptz not null default now()
);
create index detections_user_created_idx on detections (user_id, created_at desc);
create index detections_created_idx      on detections (created_at desc);   -- [USULAN] leaderboard periode

-- 4) guidance_content ----------------------------------------------------
create table guidance_content (
  id                uuid primary key default gen_random_uuid(),
  category          text    not null check (category in ('Organik','Anorganik','B3')),
  sub_category      text,                         -- null = panduan umum kategori (fallback)
  title             text    not null,
  instructions      text    not null,
  is_hazard_warning boolean not null default false
);
create unique index guidance_cat_sub_uidx
  on guidance_content (category, coalesce(sub_category, ''));

-- 5) Keamanan: RLS aktif, TANPA kebijakan publik --------------------------
alter table users            enable row level security;
alter table squads           enable row level security;
alter table detections       enable row level security;
alter table guidance_content enable row level security;

-- Penyimpangan dari SDD: revoke dibungkus pengecekan peran agar tidak gagal
-- di PostgreSQL biasa (lokal) yang tidak punya peran anon/authenticated (khas Supabase).
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon')
     and exists (select 1 from pg_roles where rolname = 'authenticated') then
    revoke all on users, squads, detections, guidance_content from anon, authenticated;   -- [USULAN] lapis kedua
  end if;
end $$;
