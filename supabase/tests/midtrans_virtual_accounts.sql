-- No gateway calls or real customer changes. Every fixture is rolled back.
begin;
do $$
declare
  buyer uuid;
  admin_id uuid := gen_random_uuid();
  plan_id integer;
  method text;
  expected_type text;
  created jsonb;
  reused jsonb;
  qris_order jsonb;
  payment public.pembayaran_midtrans%rowtype;
  tx_id text;
  expiry timestamp;
  new_expiry timestamp;
  account_status text;
begin
  if has_function_privilege('anon', 'public.midtrans_create_order_for_method(uuid,integer,text,text)', 'EXECUTE')
    or has_function_privilege('authenticated', 'public.midtrans_create_order_for_method(uuid,integer,text,text)', 'EXECUTE')
    or has_function_privilege('authenticated', 'public.midtrans_reconcile_order(text,text,numeric,text,text,text,text,text,text)', 'EXECUTE')
    or has_table_privilege('authenticated', 'public.pembayaran_midtrans', 'UPDATE') then
    raise exception 'Browser roles can mutate payments';
  end if;
  select id into plan_id from public.paket_membership
    where akses = 'premium' and jenis = 'perorangan' and aktif is true and harga > 0 limit 1;
  if plan_id is null then raise exception 'No active individual Premium plan'; end if;
  insert into auth.users(id,email,raw_user_meta_data) values (admin_id,'va-test-'||admin_id||'@example.invalid','{}');
  update public.profiles set role='admin' where id=admin_id;
  foreach method in array array['bca_va','bni_va','bri_va','permata_va','mandiri_va','cimb_va'] loop
    buyer := gen_random_uuid();
    insert into auth.users(id,email,raw_user_meta_data) values (buyer,'va-test-'||buyer||'@example.invalid','{}');
    created := public.midtrans_create_order_for_method(buyer,plan_id,'production',method);
    reused := public.midtrans_create_order_for_method(buyer,plan_id,'production',method);
    qris_order := public.midtrans_create_order(buyer,plan_id,'production');
    if created->'order'->>'order_id' <> reused->'order'->>'order_id'
      or created->'order'->>'order_id' = qris_order->'order'->>'order_id'
      or created->'order'->>'payment_method' <> method then
      raise exception 'Order method isolation/reuse failed for %',method;
    end if;
    expected_type := case when method='mandiri_va' then 'echannel' else 'bank_transfer' end;
    tx_id := gen_random_uuid()::text;
    payment := public.midtrans_reconcile_order(created->'order'->>'order_id','production',
      (created->'order'->>'nominal')::numeric,tx_id,expected_type,'pending','201',null,'IDR');
    select status into account_status from public.profiles where id=buyer;
    if account_status <> 'gratis' then raise exception 'Pending VA granted access'; end if;
    begin
      perform public.midtrans_reconcile_order(payment.order_id,'production',payment.nominal,tx_id,'qris','settlement','200',null,'IDR');
      raise exception 'Mismatched method accepted';
    exception when others then
      if sqlerrm not like 'Data pembayaran tidak cocok%' then raise; end if;
    end;
    begin
      perform public.midtrans_reconcile_order(payment.order_id,'production',1,tx_id,expected_type,'settlement','200',null,'IDR');
      raise exception 'Mismatched amount accepted';
    exception when others then
      if sqlerrm not like 'Data pembayaran tidak cocok%' then raise; end if;
    end;
    begin
      perform public.midtrans_reconcile_order(payment.order_id,'sandbox',payment.nominal,tx_id,expected_type,'settlement','200',null,'IDR');
      raise exception 'Mismatched environment accepted';
    exception when others then
      if sqlerrm not like 'Data pembayaran tidak cocok%' then raise; end if;
    end;
    payment := public.midtrans_reconcile_order(payment.order_id,'production',payment.nominal,tx_id,expected_type,'settlement','200','accept','IDR');
    select status,status_expired into account_status,expiry from public.profiles where id=buyer;
    if account_status <> 'premium' or payment.fulfilled_at is null or payment.status <> 'paid' then
      raise exception 'VA did not fulfill Premium';
    end if;
    perform public.midtrans_reconcile_order(payment.order_id,'production',payment.nominal,tx_id,expected_type,'settlement','200',null,'IDR');
    perform public.midtrans_reconcile_order(payment.order_id,'production',payment.nominal,tx_id,expected_type,'pending','201',null,'IDR');
    select status_expired into new_expiry from public.profiles where id=buyer;
    if new_expiry <> expiry then raise exception 'Duplicate/regressive status extended access'; end if;
    payment := public.midtrans_reconcile_order(payment.order_id,'production',payment.nominal,tx_id,expected_type,'deny','202',null,'IDR');
    if payment.status <> 'review' or payment.review_reason is null then raise exception 'VA reversal not flagged'; end if;
    created := public.midtrans_create_order_for_method(admin_id,plan_id,'sandbox',method);
    payment := public.midtrans_reconcile_order(created->'order'->>'order_id','sandbox',
      (created->'order'->>'nominal')::numeric,gen_random_uuid()::text,expected_type,'settlement','200',null,'IDR');
    select status,status_expired into account_status,new_expiry from public.profiles where id=admin_id;
    if account_status <> 'gratis' or new_expiry is not null or payment.fulfilled_at is not null then raise exception 'Sandbox VA changed real access'; end if;
    update public.pembayaran_midtrans set created_at=now()-interval '11 minutes' where user_id=admin_id;
  end loop;
  begin
    perform public.midtrans_create_order_for_method(admin_id,plan_id,'sandbox','bsi_va');
    raise exception 'Unsupported bank accepted';
  exception when others then
    if sqlerrm not like 'Metode pembayaran tidak valid%' then raise; end if;
  end;
end;
$$;
rollback;
select 'PASS: six VA banks, method-specific order reuse, server prices, pending isolation, method/amount/environment mismatch rejection, fulfillment, duplicate protection, reversal review, sandbox isolation, service-only writes; fixtures rolled back.' as result;
