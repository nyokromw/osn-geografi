-- Provider-issued payment references; legacy orders remain QRIS.
alter table public.pembayaran_midtrans
  add column payment_method text not null default 'qris'
    check (payment_method in ('qris','bca_va','bni_va','bri_va','permata_va','mandiri_va','cimb_va')),
  add column va_number text check (va_number is null or va_number ~ '^[0-9]{5,30}$'),
  add column biller_code text check (biller_code is null or biller_code ~ '^[0-9]{3,10}$');

CREATE OR REPLACE FUNCTION public.midtrans_create_order_for_method(p_user_id uuid, p_paket_id integer, p_environment text, p_payment_method text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  account public.profiles%rowtype;
  plan public.paket_membership%rowtype;
  payment public.pembayaran_midtrans%rowtype;
begin
  if p_payment_method is null or p_payment_method not in ('qris','bca_va','bni_va','bri_va','permata_va','mandiri_va','cimb_va') then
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
     or plan.jenis is distinct from 'perorangan'
     or plan.harga <= 0 or plan.durasi_hari is null or plan.durasi_hari <= 0 then
    raise exception 'Paket ini belum tersedia untuk pembayaran.';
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

-- Backward-compatible entry point for existing QRIS clients and test fixtures.
create or replace function public.midtrans_create_order(p_user_id uuid, p_paket_id integer, p_environment text)
returns jsonb language sql set search_path = '' as $$
  select public.midtrans_create_order_for_method(p_user_id, p_paket_id, p_environment, 'qris');
$$;

revoke all on function public.midtrans_create_order_for_method(uuid,integer,text,text) from public, anon, authenticated;
grant execute on function public.midtrans_create_order_for_method(uuid,integer,text,text) to service_role;
revoke all on function public.midtrans_create_order(uuid,integer,text) from public, anon, authenticated;
grant execute on function public.midtrans_create_order(uuid,integer,text) to service_role;

CREATE OR REPLACE FUNCTION public.midtrans_reconcile_order(p_order_id text, p_environment text, p_nominal numeric, p_transaction_id text, p_payment_type text, p_status text, p_status_code text, p_fraud_status text, p_currency text)
 RETURNS public.pembayaran_midtrans
 LANGUAGE plpgsql
 SET search_path TO ''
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
       when 'qris' then 'qris' when 'mandiri_va' then 'echannel' else 'bank_transfer' end) or p_currency is distinct from 'IDR'
     or nullif(p_transaction_id, '') is null then
    raise exception 'Data pembayaran tidak cocok dengan pesanan.';
  end if;
  if payment.midtrans_transaction_id is not null
     and payment.midtrans_transaction_id <> p_transaction_id then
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

revoke all on function public.midtrans_reconcile_order(text,text,numeric,text,text,text,text,text,text) from public, anon, authenticated;
grant execute on function public.midtrans_reconcile_order(text,text,numeric,text,text,text,text,text,text) to service_role;
