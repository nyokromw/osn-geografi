-- Logika pembayaran Midtrans di database. Hanya service_role (edge function
-- midtrans-payment) yang boleh memanggil fungsi ini; browser tidak bisa langsung.
-- Alur lengkap: lihat 00_baca_dulu.md dan supabase/functions/midtrans-payment/.

-- 1) Buat pesanan untuk user yang login (atau pakai ulang pesanan aktif yang sama)
CREATE OR REPLACE FUNCTION public.midtrans_create_order_for_method(p_user_id uuid, p_paket_id integer, p_environment text, p_payment_method text)
 RETURNS jsonb LANGUAGE plpgsql SET search_path TO ''
AS $function$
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
  -- Tidak boleh turun level selama akses lebih tinggi masih aktif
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

-- Versi lama (QRIS saja)
CREATE OR REPLACE FUNCTION public.midtrans_create_order(p_user_id uuid, p_paket_id integer, p_environment text)
 RETURNS jsonb LANGUAGE sql SET search_path TO ''
AS $function$
  select public.midtrans_create_order_for_method(p_user_id, p_paket_id, p_environment, 'qris');
$function$;

-- 2) Pesanan tamu (tanpa login). Akun dibuat oleh edge function setelah lunas.
CREATE OR REPLACE FUNCTION public.midtrans_create_guest_order(p_paket_id integer, p_environment text, p_payment_method text, p_nama text, p_email text, p_nomor_hp text, p_sekolah text, p_token_hash text, p_ip_hash text, p_provinsi text)
 RETURNS jsonb LANGUAGE plpgsql SET search_path TO ''
AS $function$
declare
  plan public.paket_membership%rowtype;
  payment public.pembayaran_midtrans%rowtype;
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_nama text := btrim(coalesce(p_nama, ''));
  v_hp text := regexp_replace(coalesce(p_nomor_hp, ''), '[\s.-]', '', 'g');
  v_sekolah text := nullif(btrim(coalesce(p_sekolah, '')), '');
  v_provinsi text := nullif(btrim(coalesce(p_provinsi, '')), '');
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
  if v_provinsi is null or char_length(v_provinsi) > 60 then raise exception 'Pilih provinsi asal.'; end if;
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

  if exists (select 1 from public.profiles where lower(email) = v_email) then
    raise exception 'Email ini sudah punya akun OSNGEO.id. Silakan Masuk dulu, lalu pilih paket dari akunmu.'
      using errcode = 'P0002';
  end if;

  select m.* into payment from public.pembayaran_midtrans m join public.pembayaran_tamu t on t.pembayaran_id = m.id
    where t.email = v_email and m.paket_id = p_paket_id and m.environment = p_environment
      and m.payment_method = p_payment_method and m.user_id is null
      and m.status in ('created', 'pending') and m.expires_at > now()
    order by m.created_at desc limit 1;
  if found then
    update public.pembayaran_tamu set token_hash = p_token_hash, nama = v_nama, nomor_hp = v_hp,
      sekolah = coalesce(v_sekolah, sekolah), provinsi = v_provinsi where pembayaran_id = payment.id;
    return jsonb_build_object('order', to_jsonb(payment), 'is_new', false);
  end if;

  -- Batas laju: per email, per IP, dan global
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
  insert into public.pembayaran_tamu (pembayaran_id, nama, email, nomor_hp, sekolah, provinsi, token_hash, ip_hash)
  values (payment.id, v_nama, v_email, v_hp, v_sekolah, v_provinsi, p_token_hash, p_ip_hash);
  return jsonb_build_object('order', to_jsonb(payment), 'is_new', true);
end;
$function$;

-- 3) Rekonsiliasi status dari Midtrans (webhook / cek status). Satu-satunya tempat
--    membership diberikan: status settlement + kode 200 + fraud accept, nominal cocok.
CREATE OR REPLACE FUNCTION public.midtrans_reconcile_order(p_order_id text, p_environment text, p_nominal numeric, p_transaction_id text, p_payment_type text, p_status text, p_status_code text, p_fraud_status text, p_currency text)
 RETURNS pembayaran_midtrans LANGUAGE plpgsql SET search_path TO ''
AS $function$
declare
  payment public.pembayaran_midtrans%rowtype;
  account public.profiles%rowtype;
  expiry timestamptz;
begin
  select * into payment from public.pembayaran_midtrans where order_id = p_order_id for update;
  if not found then raise exception 'Pesanan tidak ditemukan.'; end if;
  if p_environment is distinct from payment.environment or p_nominal is distinct from payment.nominal::numeric
     or p_payment_type is distinct from (case payment.payment_method
       when 'qris' then 'qris' when 'mandiri_va' then 'echannel'
       when 'shopeepay' then 'shopeepay' when 'dana' then 'dana' else 'bank_transfer' end) or p_currency is distinct from 'IDR'
     or nullif(p_transaction_id, '') is null then
    raise exception 'Data pembayaran tidak cocok dengan pesanan.';
  end if;
  if payment.midtrans_transaction_id is not null
     and payment.midtrans_transaction_id <> p_transaction_id
     and not (payment.checkout_url is not null
       and payment.payment_method in ('qris','shopeepay','dana','seabank_va','bca_va','bni_va','bri_va','permata_va','mandiri_va','cimb_va')
       and payment.status in ('failed','expired')
       and payment.midtrans_status in ('deny','cancel','failure','expire')
       and p_status in ('pending','settlement')) then
    raise exception 'Identitas transaksi tidak cocok.';
  end if;
  -- Some VA providers can reverse a settlement. Flag it without granting again.
  if payment.status = 'paid' and p_status in ('deny', 'cancel', 'failure') then
    update public.pembayaran_midtrans set status = 'review', midtrans_status = p_status, updated_at = now(),
      review_reason = 'Status pembayaran berubah setelah lunas. Admin perlu meninjau transaksi dan akses akun.'
      where id = payment.id returning * into payment;
    return payment;
  end if;
  if payment.status in ('paid', 'review', 'refunded')
     and p_status not in ('refund', 'partial_refund', 'chargeback', 'partial_chargeback') then
    return payment;
  end if;
  update public.pembayaran_midtrans set midtrans_transaction_id = p_transaction_id,
    midtrans_status = p_status, updated_at = now() where id = payment.id;
  if p_status in ('refund', 'partial_refund', 'chargeback', 'partial_chargeback') then
    update public.pembayaran_midtrans set status = 'refunded',
      review_reason = 'Pengembalian dana: admin perlu meninjau akses dan masa aktif akun.'
      where id = payment.id returning * into payment;
    return payment;
  end if;
  if p_status = 'settlement' and p_status_code = '200'
     and (p_fraud_status is null or lower(p_fraud_status) = 'accept') then
    if payment.environment = 'production' then
      select * into account from public.profiles where id = payment.user_id for update;
      if not found then raise exception 'Profil akun tidak ditemukan.'; end if;
      if osngeo_private.access_rank(account.status) > 0 and
         (account.status_expired is null or account.status_expired > timezone('UTC', now())) and
         (account.status_expired is null
          or osngeo_private.access_rank(account.status) > osngeo_private.access_rank(payment.akses)) then
        update public.pembayaran_midtrans set status = 'review', paid_at = coalesce(paid_at, now()),
          review_reason = 'Pembayaran diterima; akses akun sudah lebih tinggi atau tanpa batas waktu. Hubungi admin.'
          where id = payment.id returning * into payment;
        return payment;
      end if;
      -- Perpanjang bila level sama masih aktif, selain itu mulai dari sekarang
      expiry := now() + make_interval(days => payment.durasi_hari);
      if account.status = payment.akses and account.status_expired > timezone('UTC', now()) then
        expiry := (account.status_expired at time zone 'UTC') + make_interval(days => payment.durasi_hari);
      end if;
      update public.profiles set status = payment.akses, status_expired = timezone('UTC', expiry)
        where id = account.id;
      update public.pembayaran_midtrans set fulfilled_at = now(), membership_ends_at = expiry
        where id = payment.id;
    end if;
    update public.pembayaran_midtrans set status = 'paid', paid_at = coalesce(paid_at, now())
      where id = payment.id;
  elsif p_status = 'pending' then
    update public.pembayaran_midtrans set status = 'pending' where id = payment.id;
  elsif p_status = 'expire' then
    update public.pembayaran_midtrans set status = 'expired' where id = payment.id;
  elsif p_status in ('deny', 'cancel', 'failure') then
    update public.pembayaran_midtrans set status = 'failed' where id = payment.id;
  else
    update public.pembayaran_midtrans set status = 'review',
      review_reason = 'Status pembayaran memerlukan verifikasi admin.' where id = payment.id;
  end if;
  select * into payment from public.pembayaran_midtrans where id = payment.id;
  return payment;
end;
$function$;

revoke all on function public.midtrans_create_order_for_method(uuid, integer, text, text) from public, anon, authenticated;
revoke all on function public.midtrans_create_order(uuid, integer, text) from public, anon, authenticated;
revoke all on function public.midtrans_create_guest_order(integer, text, text, text, text, text, text, text, text, text) from public, anon, authenticated;
revoke all on function public.midtrans_reconcile_order(text, text, numeric, text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.midtrans_create_order_for_method(uuid, integer, text, text) to service_role;
grant execute on function public.midtrans_create_order(uuid, integer, text) to service_role;
grant execute on function public.midtrans_create_guest_order(integer, text, text, text, text, text, text, text, text, text) to service_role;
grant execute on function public.midtrans_reconcile_order(text, text, numeric, text, text, text, text, text, text) to service_role;
