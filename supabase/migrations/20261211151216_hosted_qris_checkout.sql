-- Permit verified retries for hosted QRIS as well as bank orders. Direct legacy QRIS keeps strict identity checks.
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
