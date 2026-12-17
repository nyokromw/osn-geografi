-- Snapshot skema database OSN GEO (Supabase), diambil 17 Des 2026 dari database live.
-- Banyak tabel awal dibuat lewat dashboard (tidak ada di migrations/), jadi file ini
-- adalah gambaran lengkap struktur saat ini. Urutan: lihat 00_baca_dulu.md.
-- Tidak berisi data, password, atau kunci API.

create extension if not exists pgcrypto;
create extension if not exists "uuid-ossp";
create schema if not exists osngeo_private;   -- fungsi helper (is_admin, membership_level, dll)
create schema if not exists osngeo_analytics; -- statistik kunjungan web

-- ============ PENGGUNA ============
create table public.profiles (
  id uuid not null,
  nama text,
  role text default 'siswa'::text,            -- 'siswa' | 'admin'
  created_at timestamp without time zone default now(),
  status text default 'gratis'::text,          -- level akses: gratis | pemula | premium | platinum
  status_expired timestamp without time zone,  -- akhir masa aktif membership (UTC)
  email text,
  provinsi text,
  nomor_hp text,
  username text,                               -- hanya untuk akun siswa yang dibuat guru (Paket Kelas)
  sekolah text,
  kelas text,
  constraint profiles_pkey PRIMARY KEY (id),
  constraint profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id),
  constraint profiles_kelas_check CHECK ((char_length(kelas) <= 60)),
  constraint profiles_nomor_hp_check CHECK ((nomor_hp ~ '^[+]?[0-9]{8,15}$'::text)),
  constraint profiles_provinsi_check CHECK ((provinsi = ANY (ARRAY['Aceh','Bali','Banten','Bengkulu','DI Yogyakarta','DKI Jakarta','Gorontalo','Jambi','Jawa Barat','Jawa Tengah','Jawa Timur','Kalimantan Barat','Kalimantan Selatan','Kalimantan Tengah','Kalimantan Timur','Kalimantan Utara','Kepulauan Bangka Belitung','Kepulauan Riau','Lampung','Maluku','Maluku Utara','Nusa Tenggara Barat','Nusa Tenggara Timur','Papua','Papua Barat','Papua Barat Daya','Papua Pegunungan','Papua Selatan','Papua Tengah','Riau','Sulawesi Barat','Sulawesi Selatan','Sulawesi Tengah','Sulawesi Tenggara','Sulawesi Utara','Sumatera Barat','Sumatera Selatan','Sumatera Utara']::text[]))),
  constraint profiles_sekolah_check CHECK ((char_length(sekolah) <= 120)),
  constraint profiles_username_check CHECK ((username ~ '^[a-z0-9][a-z0-9_-]{2,31}$'::text))
);

-- ============ KATALOG MATERI ============
create table public.topik_materi (
  id serial primary key,
  nama text not null,
  deskripsi text,
  urutan integer default 1,
  aktif boolean default true,
  created_at timestamp without time zone default now()
);

create table public.jenis_soal (
  id serial primary key,
  nama text not null,
  kode text not null unique,
  deskripsi text,
  urutan integer default 1,
  aktif boolean default true,
  created_at timestamp without time zone default now()
);

create table public.materi_pendalaman (
  id serial primary key,
  topik_id integer not null references public.topik_materi(id) on delete cascade,
  urutan integer not null,
  nama text not null,
  frekuensi text not null check (frekuensi = any (array['sangat_sering','sering','kadang','pendukung'])),
  bentuk text,
  subbab text,
  halaman_modul integer,
  created_at timestamp with time zone default now() not null,
  video_ids integer[] default '{}'::integer[] not null,
  unique (topik_id, urutan)
);

create table public.modul_materi (
  id serial primary key,
  topik_id integer references public.topik_materi(id),
  judul text not null,
  file_url text,
  deskripsi text,
  is_premium boolean default false,
  urutan integer default 1,
  aktif boolean default true,
  created_at timestamp without time zone default now(),
  akses text default 'gratis'::text,
  folder_halaman text,          -- folder di bucket privat modul-halaman (halaman modul berupa gambar webp)
  jumlah_halaman integer,
  daftar_isi jsonb,
  constraint modul_materi_daftar_isi_privat_check CHECK (((daftar_isi IS NULL) OR ((folder_halaman IS NOT NULL) AND (jsonb_typeof(daftar_isi) = 'object'::text)))),
  constraint modul_materi_halaman_privat_check CHECK ((((folder_halaman IS NULL) AND (jumlah_halaman IS NULL)) OR ((folder_halaman IS NOT NULL) AND (folder_halaman ~ '^[a-z0-9][a-z0-9-]{1,79}$'::text) AND (jumlah_halaman IS NOT NULL) AND ((jumlah_halaman >= 1) AND (jumlah_halaman <= 9999)) AND (file_url IS NULL) AND (NOT (akses IS DISTINCT FROM 'platinum'::text)) AND (is_premium IS TRUE))))
);

create table public.video_pembelajaran (
  id serial primary key,
  topik_id integer references public.topik_materi(id),
  judul text not null,
  youtube_id text,              -- ID YouTube 11 karakter atau 'drive:<id>'; null = "segera tayang"
  deskripsi text,
  is_premium boolean default false,
  urutan integer default 1,
  aktif boolean default true,
  created_at timestamp without time zone default now(),
  akses text default 'gratis'::text,
  kode text,
  tahap text,
  level text,
  prasyarat text,
  constraint video_pembelajaran_video_link_check CHECK (((youtube_id IS NULL) OR (youtube_id ~ '^([A-Za-z0-9_-]{11}|drive:[A-Za-z0-9_-]{25,80})$'::text))) NOT VALID
);

create table public.video_beranda (
  posisi smallint primary key check (posisi between 1 and 10),
  judul text not null check (char_length(btrim(judul)) between 1 and 90),
  youtube_id text not null check (youtube_id ~ '^([A-Za-z0-9_-]{11}|drive:[A-Za-z0-9_-]{25,80})$'),
  thumbnail_url text check (thumbnail_url is null or thumbnail_url ~ '^(/[A-Za-z0-9._/-]+|https://\S+)$')
);

create table public.banner (
  id serial primary key,
  judul text, gambar_url text, link text,
  aktif boolean default true,
  urutan integer default 1,
  created_at timestamp without time zone default now()
);

create table public.pengumuman (
  id serial primary key,
  judul text not null,
  isi text,
  aktif boolean default true,
  created_at timestamp without time zone default now()
);

create table public.grup_whatsapp (
  id serial primary key,
  nama text not null check (char_length(btrim(nama)) between 2 and 80),
  deskripsi text check (char_length(deskripsi) <= 200),
  link text check (link is null or link ~ '^https://(chat\.whatsapp\.com/[A-Za-z0-9]{10,40}|whatsapp\.com/channel/[A-Za-z0-9]{10,40})$'),
  akses_min text default 'gratis' not null check (akses_min = any (array['gratis','pemula','premium','platinum'])),
  aktif boolean default true not null,
  urutan integer default 0 not null
);

-- ============ TRYOUT ============
create table public.paket_to (
  id serial primary key,
  nama text not null,
  deskripsi text,
  level text default 'gratis'::text,
  urutan integer,
  jenis_id integer references public.jenis_soal(id),
  tahun integer,
  is_premium boolean default false,
  aktif boolean default true,
  jenis text default 'OSNK'::text,
  durasi_menit integer default 120,
  status text default 'aktif'::text,
  akses text default 'gratis'::text,          -- level minimum untuk membuka paket
  kategori text default 'latihan' not null check (kategori = any (array['latihan','prediksi']))
);

create table public.soal (
  id serial primary key,
  paket_id integer references public.paket_to(id) on delete cascade,
  pertanyaan text not null,
  pilihan_a text not null, pilihan_b text not null, pilihan_c text not null,
  pilihan_d text not null, pilihan_e text not null,
  jawaban_benar text not null,                -- 'A'..'E'
  pembahasan text,
  topik_id integer references public.topik_materi(id),
  is_premium boolean default false,
  gambar_url text,                            -- URL publik bucket soal-images
  akses text default 'gratis'::text
);

create table public.hasil_to (
  id serial primary key,
  user_id uuid references public.profiles(id),
  paket_id integer references public.paket_to(id) on delete cascade,
  skor integer,
  total_soal integer,
  created_at timestamp without time zone default now(),
  poin_benar integer default 0,
  poin_salah integer default 0,
  poin_kosong integer default 0,
  total_poin integer default 0
);

-- Tryout yang belum selesai (lanjut nanti)
create table public.progres_tryout (
  user_id uuid default auth.uid() not null references public.profiles(id) on delete cascade,
  paket_id integer not null references public.paket_to(id) on delete cascade,
  jawaban jsonb default '{}'::jsonb not null check (jsonb_typeof(jawaban) = 'object'),
  nomor integer default 0 not null check (nomor between 0 and 1000),
  sisa_detik integer not null check (sisa_detik between 0 and 86400),
  updated_at timestamp with time zone default now() not null,
  primary key (user_id, paket_id)
);

-- Bank soal yang pernah salah (ulangan berjarak / spaced repetition)
create table public.soal_salah (
  user_id uuid default auth.uid() not null references public.profiles(id) on delete cascade,
  soal_id integer not null references public.soal(id) on delete cascade,
  salah_kali integer default 1 not null,
  benar_beruntun integer default 0 not null,
  jatuh_tempo date default (CURRENT_DATE + 1) not null,
  updated_at timestamp with time zone default now() not null,
  primary key (user_id, soal_id)
);

-- ============ PENDALAMAN (latihan per materi) ============
create table public.paket_pendalaman (
  id serial primary key,
  topik_id integer references public.topik_materi(id),
  nama text not null,
  deskripsi text,
  is_premium boolean default false,
  status text default 'aktif'::text,
  durasi_menit integer default 60,
  created_at timestamp without time zone default now(),
  akses text default 'gratis'::text
);

create table public.soal_pendalaman (
  id serial primary key,
  paket_id integer references public.paket_pendalaman(id),
  pertanyaan text not null,
  gambar_url text,
  pilihan_a text not null, pilihan_b text not null, pilihan_c text not null,
  pilihan_d text not null, pilihan_e text not null,
  jawaban_benar text not null,
  pembahasan text,
  is_premium boolean default false,
  created_at timestamp without time zone default now(),
  akses text default 'gratis'::text,
  materi_id integer references public.materi_pendalaman(id) on delete set null
);

create table public.hasil_pendalaman (
  id serial primary key,
  user_id uuid references auth.users(id),
  paket_id integer references public.paket_pendalaman(id),
  poin_benar integer default 0,
  poin_salah integer default 0,
  poin_kosong integer default 0,
  total_poin integer default 0,
  total_soal integer default 0,
  created_at timestamp without time zone default now()
);

create table public.soal_pendalaman_salah (
  user_id uuid default auth.uid() not null references public.profiles(id) on delete cascade,
  soal_id integer not null references public.soal_pendalaman(id) on delete cascade,
  salah_kali integer default 1 not null,
  benar_beruntun integer default 0 not null,
  jatuh_tempo date default (CURRENT_DATE + 1) not null,
  updated_at timestamp with time zone default now() not null,
  primary key (user_id, soal_id)
);

-- Drill harian (10–20 soal acak per hari; gratis 3 hari, lalu butuh membership)
create table public.drill_harian (
  user_id uuid default auth.uid() not null references public.profiles(id) on delete cascade,
  tanggal date default CURRENT_DATE not null,
  benar integer not null check (benar >= 0),
  total integer not null check (total > 0 and total <= 50),
  created_at timestamp with time zone default now() not null,
  primary key (user_id, tanggal)
);

-- Tabel lama (kosong, tidak dipakai lagi): latihan_soal, hasil_latihan
create table public.latihan_soal (
  id serial primary key,
  topik_id integer references public.topik_materi(id),
  pertanyaan text not null, gambar_url text,
  pilihan_a text not null, pilihan_b text not null, pilihan_c text not null, pilihan_d text not null, pilihan_e text not null,
  jawaban_benar text not null, pembahasan text,
  is_premium boolean default false,
  created_at timestamp without time zone default now()
);
create table public.hasil_latihan (
  id serial primary key,
  user_id uuid references auth.users(id),
  topik_id integer references public.topik_materi(id),
  skor integer, total_soal integer,
  poin_benar integer default 0, poin_salah integer default 0, poin_kosong integer default 0, total_poin integer default 0,
  created_at timestamp without time zone default now()
);

-- ============ MEMBERSHIP & PEMBAYARAN ============
create table public.paket_membership (
  id serial primary key,
  nama text not null,
  harga integer not null,                     -- rupiah
  deskripsi text,
  fitur jsonb,
  durasi_hari integer default 30,
  aktif boolean default true,
  created_at timestamp without time zone default now(),
  akses text default 'gratis' not null check (akses = any (array['gratis','pemula','premium','platinum'])),
  jenis text default 'perorangan' not null check (jenis = any (array['perorangan','kelas'])),
  kuota_siswa integer check (kuota_siswa is null or kuota_siswa > 0)   -- untuk Paket Kelas
);

create table public.pembayaran_midtrans (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id),          -- null = pembeli tamu (belum punya akun)
  paket_id integer not null references public.paket_membership(id),
  order_id text not null unique,                        -- 'OSNGEO-PR-<uuid>' / 'OSNGEO-SB-<uuid>'
  environment text not null check (environment = any (array['sandbox','production'])),
  nama_paket text not null,
  akses text not null check (akses = any (array['pemula','premium','platinum'])),
  durasi_hari integer not null check (durasi_hari > 0),
  nominal integer not null check (nominal > 0),
  status text default 'created' not null check (status = any (array['created','pending','paid','expired','failed','review','refunded'])),
  midtrans_status text,
  midtrans_transaction_id text unique,
  qr_url text,
  expires_at timestamp with time zone default (now() + '00:15:00'::interval) not null,
  paid_at timestamp with time zone,
  fulfilled_at timestamp with time zone,
  membership_ends_at timestamp with time zone,
  review_reason text,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null,
  payment_method text default 'qris' not null check (payment_method = any (array['qris','shopeepay','dana','seabank_va','bca_va','bni_va','bri_va','permata_va','mandiri_va','cimb_va'])),
  va_number text check (va_number is null or va_number ~ '^[0-9]{5,30}$'),
  biller_code text check (biller_code is null or biller_code ~ '^[0-9]{3,10}$'),
  checkout_url text
);

-- Data pembeli tamu (beli tanpa login; akun dibuat otomatis setelah lunas)
create table public.pembayaran_tamu (
  pembayaran_id uuid primary key references public.pembayaran_midtrans(id) on delete cascade,
  nama text not null check (char_length(nama) between 2 and 100),
  email text not null check (email = lower(email) and char_length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  nomor_hp text not null check (nomor_hp ~ '^\+?[0-9]{9,16}$'),
  sekolah text check (sekolah is null or char_length(sekolah) between 2 and 120),
  token_hash text not null check (token_hash ~ '^[0-9a-f]{64}$'),   -- sha256 token status pesanan
  ip_hash text check (ip_hash is null or ip_hash ~ '^[0-9a-f]{64}$'),
  akun_baru boolean,
  password_awal text,
  created_at timestamp with time zone default now() not null,
  provinsi text check (provinsi is null or char_length(provinsi) between 2 and 60)
);

-- Tabel lama transfer manual (kosong): transaksi, user_akses
create table public.transaksi (
  id serial primary key,
  kode text default ((('TRX-' || to_char(now(), 'YYYYMMDD')) || '-') || floor(random() * 9000 + 1000)::text) not null unique,
  user_id uuid references public.profiles(id),
  paket_id integer references public.paket_membership(id),
  nominal integer not null,
  status text default 'pending'::text,
  bukti_url text, catatan text,
  created_at timestamp without time zone default now(),
  updated_at timestamp without time zone default now()
);
create table public.user_akses (
  id serial primary key,
  user_id uuid references auth.users(id),
  paket_id integer references public.paket_membership(id),
  transaksi_id integer references public.transaksi(id),
  expired_at timestamp without time zone,
  aktif boolean default true,
  created_at timestamp without time zone default now()
);

-- ============ PAKET KELAS (guru + akun siswa) ============
create table public.kelas (
  id uuid default gen_random_uuid() primary key,
  nama text not null check (char_length(btrim(nama)) between 2 and 120),
  guru_id uuid not null references public.profiles(id) on delete restrict,
  akses text default 'platinum' not null check (akses = any (array['premium','platinum'])),
  kuota integer default 10 not null check (kuota between 1 and 200),
  kode text not null unique check (kode ~ '^[a-z][a-z0-9]{2,15}$'),   -- prefix username siswa
  berlaku_sampai timestamp without time zone not null,
  dibuat_oleh uuid references public.profiles(id) on delete set null,
  created_at timestamp with time zone default now() not null,
  pembayaran_id uuid unique references public.pembayaran_midtrans(id) on delete set null
);

create table public.kelas_anggota (
  kelas_id uuid not null references public.kelas(id) on delete cascade,
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  username text not null,
  password_awal text,           -- ditampilkan ke guru sampai siswa ganti password
  created_at timestamp with time zone default now() not null,
  primary key (kelas_id, user_id)
);

-- ============ ANALITIK ============
create table osngeo_analytics.settings (
  id boolean default true primary key check (id),
  started_at timestamp with time zone default now() not null
);
create table osngeo_analytics.visits (
  id uuid primary key,
  visitor_id uuid not null,
  session_id uuid not null,
  user_id uuid references auth.users(id) on delete cascade,
  path text not null check (char_length(path) <= 100),
  source text check (char_length(source) <= 120),
  device text not null check (device = any (array['mobile','desktop'])),
  created_at timestamp with time zone default now() not null,
  last_seen timestamp with time zone default now() not null
);

-- Semua tabel memakai Row Level Security
do $$ declare r record; begin
  for r in select schemaname, tablename from pg_tables where schemaname in ('public','osngeo_analytics') loop
    execute format('alter table %I.%I enable row level security', r.schemaname, r.tablename);
  end loop;
end $$;
