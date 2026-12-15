-- Beli tanpa akun: pembeli mengisi nama, email, dan WhatsApp, membayar, lalu akun dibuat
-- otomatis setelah pembayaran lunas. Pesanan tamu belum punya user_id sampai saat itu.

alter table public.pembayaran_midtrans alter column user_id drop not null;

-- Data pembeli tamu dan kredensial awal. Hanya service role (edge function) yang boleh membaca:
-- RLS aktif tanpa policy, dan hak akses anon/authenticated dicabut.
create table if not exists public.pembayaran_tamu (
  pembayaran_id uuid primary key references public.pembayaran_midtrans(id) on delete cascade,
  nama text not null check (char_length(nama) between 2 and 100),
  email text not null check (email = lower(email) and char_length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  nomor_hp text not null check (nomor_hp ~ '^\+?[0-9]{9,16}$'),
  sekolah text check (sekolah is null or char_length(sekolah) between 2 and 120),
  token_hash text not null check (token_hash ~ '^[0-9a-f]{64}$'),
  ip_hash text check (ip_hash is null or ip_hash ~ '^[0-9a-f]{64}$'),
  akun_baru boolean,
  password_awal text,
  created_at timestamptz not null default now()
);
create index if not exists pembayaran_tamu_email_idx on public.pembayaran_tamu (email, created_at desc);
create index if not exists pembayaran_tamu_ip_idx on public.pembayaran_tamu (ip_hash, created_at desc);
alter table public.pembayaran_tamu enable row level security;
revoke all on public.pembayaran_tamu from anon, authenticated, public;

create or replace function public.midtrans_create_guest_order(
  p_paket_id integer, p_environment text, p_payment_method text,
  p_nama text, p_email text, p_nomor_hp text, p_sekolah text, p_token_hash text, p_ip_hash text)
returns jsonb
language plpgsql
set search_path to ''
as $$
declare
  plan public.paket_membership%rowtype;
  payment public.pembayaran_midtrans%rowtype;
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_nama text := btrim(coalesce(p_nama, ''));
  v_hp text := regexp_replace(coalesce(p_nomor_hp, ''), '[\s.-]', '', 'g');
  v_sekolah text := nullif(btrim(coalesce(p_sekolah, '')), '');
begin
  if p_environment is distinct from 'production' then
    raise exception 'Pembelian tanpa akun hanya untuk pembayaran sungguhan.';
  end if;
  if p_payment_method is null or p_payment_method not in ('qris','shopeepay','dana','seabank_va','bca_va','bni_va','bri_va','permata_va','mandiri_va','cimb_va') then
    raise exception 'Metode pembayaran tidak valid.';
  end if;
  if char_length(v_nama) not between 2 and 100 then raise exception 'Isi nama lengkap (2–100 huruf).'; end if;
  if char_length(v_email) > 254 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'Alamat email tidak valid.';
  end if;
  if v_email like '%@siswa.osngeo.id' then
    raise exception 'Gunakan email pribadi, bukan akun siswa kelas.';
  end if;
  if v_hp !~ '^\+?[0-9]{9,16}$' then raise exception 'Nomor WhatsApp tidak valid.'; end if;
  if p_token_hash is null or p_token_hash !~ '^[0-9a-f]{64}$' then raise exception 'Permintaan tidak valid.'; end if;

  select * into plan from public.paket_membership where id = p_paket_id;
  if not found or plan.aktif is not true or plan.akses not in ('pemula', 'premium', 'platinum')
     or plan.jenis not in ('perorangan', 'kelas')
     or (plan.jenis = 'kelas' and (plan.akses not in ('premium', 'platinum') or coalesce(plan.kuota_siswa, 0) < 1))
     or plan.harga <= 0 or plan.durasi_hari is null or plan.durasi_hari <= 0 then
    raise exception 'Paket ini belum tersedia untuk pembayaran.';
  end if;
  if plan.jenis = 'kelas' and char_length(coalesce(v_sekolah, '')) < 2 then
    raise exception 'Isi nama sekolah atau lembaga untuk Paket Kelas.';
  end if;

  -- Email yang sudah terdaftar: masuk dulu, lalu upgrade dari akun itu (riwayat & akses tetap satu akun).
  if exists (select 1 from public.profiles where lower(email) = v_email) then
    raise exception 'Email ini sudah punya akun OSNGEO.id. Silakan Masuk dulu, lalu pilih paket dari akunmu.'
      using errcode = 'P0002';
  end if;

  -- Lanjutkan pesanan yang sama bila masih berjalan (token baru menggantikan yang lama).
  select m.* into payment from public.pembayaran_midtrans m join public.pembayaran_tamu t on t.pembayaran_id = m.id
    where t.email = v_email and m.paket_id = p_paket_id and m.environment = p_environment
      and m.payment_method = p_payment_method and m.user_id is null
      and m.status in ('created', 'pending') and m.expires_at > now()
    order by m.created_at desc limit 1;
  if found then
    update public.pembayaran_tamu set token_hash = p_token_hash, nama = v_nama, nomor_hp = v_hp,
      sekolah = coalesce(v_sekolah, sekolah) where pembayaran_id = payment.id;
    return jsonb_build_object('order', to_jsonb(payment), 'is_new', false);
  end if;

  -- Batas anti-spam: per email, per IP, dan total pesanan tamu.
  if (select count(*) from public.pembayaran_tamu where email = v_email and created_at > now() - interval '10 minutes') >= 3
     or (p_ip_hash is not null and (select count(*) from public.pembayaran_tamu
           where ip_hash = p_ip_hash and created_at > now() - interval '10 minutes') >= 5)
     or (select count(*) from public.pembayaran_tamu where created_at > now() - interval '10 minutes') >= 120 then
    raise exception 'Terlalu banyak pesanan baru. Lanjutkan pembayaran yang ada atau coba beberapa menit lagi.';
  end if;

  insert into public.pembayaran_midtrans
    (user_id, paket_id, order_id, environment, nama_paket, akses, durasi_hari, nominal, payment_method)
  values (null, plan.id, 'OSNGEO-PR-' || replace(gen_random_uuid()::text, '-', ''), p_environment, plan.nama,
    plan.akses, plan.durasi_hari, plan.harga, p_payment_method)
  returning * into payment;
  insert into public.pembayaran_tamu (pembayaran_id, nama, email, nomor_hp, sekolah, token_hash, ip_hash)
  values (payment.id, v_nama, v_email, v_hp, v_sekolah, p_token_hash, p_ip_hash);
  return jsonb_build_object('order', to_jsonb(payment), 'is_new', true);
end;
$$;

revoke all on function public.midtrans_create_guest_order(integer, text, text, text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.midtrans_create_guest_order(integer, text, text, text, text, text, text, text, text) to service_role;
