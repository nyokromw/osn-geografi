-- Paket Kelas self-service: a guru buys the plan online; after payment the midtrans-payment
-- Edge Function creates the class + student accounts automatically (one class per order).

alter table public.kelas
  add column pembayaran_id uuid unique references public.pembayaran_midtrans (id) on delete set null;

-- Allow class plans in checkout (student accounts cannot buy one).
create or replace function public.midtrans_create_order_for_method(p_user_id uuid, p_paket_id integer, p_environment text, p_payment_method text)
 returns jsonb
 language plpgsql
 set search_path to ''
as $function$
declare
  account public.profiles%rowtype;
  plan public.paket_membership%rowtype;
  payment public.pembayaran_midtrans%rowtype;
begin
  if p_payment_method is null or p_payment_method not in ('qris','shopeepay','dana','seabank_va','bca_va','bni_va','bri_va','permata_va','mandiri_va','cimb_va') then
    raise exception 'Metode pembayaran tidak valid.';
  end if;
  if p_environment is null or p_environment not in ('sandbox', 'production') then
    raise exception 'Lingkungan pembayaran tidak valid.';
  end if;
  select * into account from public.profiles where id = p_user_id for update;
  if not found then raise exception 'Profil akun tidak ditemukan.'; end if;
  if p_environment = 'sandbox' and account.role is distinct from 'admin' then
    raise exception 'Simulasi pembayaran hanya tersedia untuk admin.';
  end if;
  select * into plan from public.paket_membership where id = p_paket_id;
  if not found or plan.aktif is not true or plan.akses not in ('pemula', 'premium', 'platinum')
     or plan.jenis not in ('perorangan', 'kelas')
     or (plan.jenis = 'kelas' and (plan.akses not in ('premium', 'platinum') or coalesce(plan.kuota_siswa, 0) < 1))
     or plan.harga <= 0 or plan.durasi_hari is null or plan.durasi_hari <= 0 then
    raise exception 'Paket ini belum tersedia untuk pembayaran.';
  end if;
  if plan.jenis = 'kelas' and account.username is not null then
    raise exception 'Akun siswa tidak dapat membeli Paket Kelas. Masuk dengan akun guru (email).';
  end if;
  if p_environment = 'production' and osngeo_private.access_rank(account.status) > 0
     and (account.status_expired is null or account.status_expired > timezone('UTC', now())) then
    if account.status_expired is null then
      raise exception 'Akses akun tidak memiliki batas waktu. Hubungi admin sebelum membeli paket.';
    end if;
    if osngeo_private.access_rank(account.status) > osngeo_private.access_rank(plan.akses) then
      raise exception 'Akses yang lebih tinggi masih aktif. Pilih paket yang sama atau lebih tinggi.';
    end if;
  end if;
  select * into payment from public.pembayaran_midtrans
    where user_id = p_user_id and paket_id = p_paket_id and environment = p_environment
      and payment_method = p_payment_method
      and status in ('created', 'pending') and expires_at > now()
    order by created_at desc limit 1;
  if found then return jsonb_build_object('order', to_jsonb(payment), 'is_new', false); end if;
  if (select count(*) from public.pembayaran_midtrans where user_id = p_user_id
        and created_at > now() - interval '10 minutes') >= 5 then
    raise exception 'Terlalu banyak pesanan baru. Lanjutkan pembayaran yang ada atau coba beberapa menit lagi.';
  end if;
  insert into public.pembayaran_midtrans
    (user_id, paket_id, order_id, environment, nama_paket, akses, durasi_hari, nominal, payment_method)
  values (p_user_id, plan.id, 'OSNGEO-' || case p_environment when 'sandbox' then 'SB-' else 'PR-' end
    || replace(gen_random_uuid()::text, '-', ''), p_environment, plan.nama,
    plan.akses, plan.durasi_hari, plan.harga, p_payment_method)
  returning * into payment;
  return jsonb_build_object('order', to_jsonb(payment), 'is_new', true);
end;
$function$;

-- The guru manages their class: rename the class and set students' display names.
create function public.guru_ubah_nama_kelas(p_kelas uuid, p_nama text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare clean text := pg_catalog.btrim(coalesce(p_nama, ''));
begin
  if char_length(clean) < 2 or char_length(clean) > 120 then raise exception 'Nama kelas 2 sampai 120 karakter.'; end if;
  update public.kelas set nama = clean where id = p_kelas and guru_id = (select auth.uid());
  if not found then raise exception 'Kelas tidak ditemukan.'; end if;
end;
$$;
revoke execute on function public.guru_ubah_nama_kelas(uuid, text) from public, anon;
grant execute on function public.guru_ubah_nama_kelas(uuid, text) to authenticated;

create function public.guru_ubah_nama_siswa(p_user uuid, p_nama text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare clean text := pg_catalog.btrim(coalesce(p_nama, ''));
begin
  if not (select osngeo_private.is_guru_of(p_user)) then raise exception 'Siswa tidak ditemukan di kelas Anda.'; end if;
  if char_length(clean) < 2 or char_length(clean) > 80 then raise exception 'Nama siswa 2 sampai 80 karakter.'; end if;
  update public.profiles set nama = clean where id = p_user;
end;
$$;
revoke execute on function public.guru_ubah_nama_siswa(uuid, text) from public, anon;
grant execute on function public.guru_ubah_nama_siswa(uuid, text) to authenticated;
