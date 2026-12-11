-- Temporary fixtures only; no payment-provider calls or persistent membership changes.
begin;
do $$
declare
  buyer uuid;
  plan_id integer;
  method text;
  expected_type text;
  created jsonb;
  payment public.pembayaran_midtrans%rowtype;
  tx_id text;
  retry_id text;
  expiry timestamp;
  new_expiry timestamp;
  account_access text;
begin
  select id into plan_id from public.paket_membership where akses='premium' and jenis='perorangan' and aktif and harga>0 limit 1;
  foreach method in array array['qris','shopeepay','dana','seabank_va','bca_va','bni_va','bri_va','permata_va','mandiri_va','cimb_va'] loop
    buyer := gen_random_uuid();
    insert into auth.users(id,email,raw_user_meta_data) values(buyer,'snap-test-'||buyer||'@example.invalid','{}');
    created := public.midtrans_create_order_for_method(buyer,plan_id,'production',method);
    if created->'order'->>'payment_method' <> method then raise exception 'Snap method was not saved'; end if;
    update public.pembayaran_midtrans set checkout_url='https://app.midtrans.com/snap/v4/redirection/01234567-89ab-cdef-0123-456789abcdef'
      where order_id=created->'order'->>'order_id';
    expected_type := case when method='qris' then 'qris' when method='mandiri_va' then 'echannel'
      when method in ('dana','shopeepay') then method else 'bank_transfer' end;
    tx_id := gen_random_uuid()::text;
    payment := public.midtrans_reconcile_order(created->'order'->>'order_id','production',
      (created->'order'->>'nominal')::numeric,tx_id,expected_type,'pending','201',null,'IDR');
    select status into account_access from public.profiles where id=buyer;
    if account_access <> 'gratis' then raise exception 'Pending Snap granted access'; end if;
    begin
      perform public.midtrans_reconcile_order(payment.order_id,'production',payment.nominal,tx_id,
        case when method='qris' then 'gopay' else 'qris' end,'settlement','200',null,'IDR');
      raise exception 'Different payment method accepted';
    exception when others then
      if sqlerrm not like 'Data pembayaran tidak cocok%' then raise; end if;
    end;
    retry_id := gen_random_uuid()::text;
    begin
      perform public.midtrans_reconcile_order(payment.order_id,'production',payment.nominal,retry_id,expected_type,'settlement','200',null,'IDR');
      raise exception 'Pending transaction identity replaced';
    exception when others then
      if sqlerrm not like 'Identitas transaksi tidak cocok%' then raise; end if;
    end;
    payment := public.midtrans_reconcile_order(payment.order_id,'production',payment.nominal,tx_id,expected_type,'deny','202',null,'IDR');
    payment := public.midtrans_reconcile_order(payment.order_id,'production',payment.nominal,retry_id,expected_type,'pending','201',null,'IDR');
    if payment.midtrans_transaction_id <> retry_id then raise exception 'Verified Snap retry was not recorded'; end if;
    payment := public.midtrans_reconcile_order(payment.order_id,'production',payment.nominal,retry_id,expected_type,'settlement','200','accept','IDR');
    select status,status_expired into account_access,expiry from public.profiles where id=buyer;
    if account_access <> 'premium' or payment.status <> 'paid' or payment.fulfilled_at is null then raise exception 'Snap did not fulfill plan'; end if;
    perform public.midtrans_reconcile_order(payment.order_id,'production',payment.nominal,retry_id,expected_type,'settlement','200','accept','IDR');
    select status_expired into new_expiry from public.profiles where id=buyer;
    if expiry <> new_expiry then raise exception 'Duplicate Snap settlement extended membership'; end if;
  end loop;
  -- Legacy direct Core API orders must retain their original transaction identity after failure.
  buyer := gen_random_uuid();
  insert into auth.users(id,email,raw_user_meta_data) values(buyer,'snap-test-'||buyer||'@example.invalid','{}');
  foreach method in array array['qris','bni_va'] loop
    created := public.midtrans_create_order_for_method(buyer,plan_id,'production',method);
    expected_type := case when method='qris' then 'qris' else 'bank_transfer' end;
    tx_id := gen_random_uuid()::text;
    payment := public.midtrans_reconcile_order(created->'order'->>'order_id','production',
      (created->'order'->>'nominal')::numeric,tx_id,expected_type,'deny','202',null,'IDR');
    begin
      perform public.midtrans_reconcile_order(payment.order_id,'production',payment.nominal,gen_random_uuid()::text,expected_type,'settlement','200',null,'IDR');
      raise exception 'Legacy Core order identity replaced';
    exception when others then
      if sqlerrm not like 'Identitas transaksi tidak cocok%' then raise; end if;
    end;
  end loop;
end;
$$;
rollback;
select 'PASS: Snap methods, pending isolation, exact method/transaction matching, verified retry after failure, automatic fulfillment and idempotency; fixtures rolled back.' as result;
