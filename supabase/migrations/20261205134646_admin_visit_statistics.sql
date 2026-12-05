create schema osngeo_analytics;
revoke all on schema osngeo_analytics from public;
grant usage on schema osngeo_analytics to anon, authenticated;

create table osngeo_analytics.visits (
  id uuid primary key,
  visitor_id uuid not null,
  session_id uuid not null,
  user_id uuid references auth.users(id) on delete cascade,
  path text not null check (char_length(path) <= 100),
  source text check (char_length(source) <= 120),
  device text not null check (device in ('mobile','desktop')),
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now()
);
create index visits_created_idx on osngeo_analytics.visits(created_at);
create index visits_last_seen_idx on osngeo_analytics.visits(last_seen);
create index visits_visitor_created_idx on osngeo_analytics.visits(visitor_id,created_at);
alter table osngeo_analytics.visits enable row level security;

create table osngeo_analytics.settings (
  id boolean primary key default true check (id),
  started_at timestamptz not null default now()
);
insert into osngeo_analytics.settings(id) values (true);
alter table osngeo_analytics.settings enable row level security;
revoke all on all tables in schema osngeo_analytics from public, anon, authenticated;

create function osngeo_analytics.record_visit(
  p_event_id uuid, p_visitor_id uuid, p_session_id uuid,
  p_path text, p_source text, p_device text
) returns void language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid();
begin
  if p_event_id is null or p_visitor_id is null or p_session_id is null or
    p_path is null or p_path !~ '^/(login|register|dashboard|akun|pembayaran|drill|tryout/[0-9]+|pendalaman/[0-9]+|modul/[0-9]+)?$' or
    char_length(p_path)>100 or p_device is null or p_device not in ('mobile','desktop') or
    (p_source is not null and (char_length(p_source)>120 or p_source !~ '^[a-zA-Z0-9.-]+$')) then
    return;
  end if;
  if exists (select 1 from public.profiles where id=actor and role='admin') then return; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_session_id::text, 0));
  if not exists (select 1 from osngeo_analytics.visits where id=p_event_id) and
    (select count(*) from osngeo_analytics.visits where visitor_id=p_visitor_id and created_at>now()-interval '1 hour') >= 300 then
    return;
  end if;
  insert into osngeo_analytics.visits as existing
    (id,visitor_id,session_id,user_id,path,source,device)
  values (p_event_id,p_visitor_id,p_session_id,actor,p_path,p_source,p_device)
  on conflict (id) do update
    set last_seen=now(), user_id=coalesce(existing.user_id, excluded.user_id)
    where existing.visitor_id=excluded.visitor_id and existing.session_id=excluded.session_id
      and existing.path=excluded.path and (existing.user_id is null or existing.user_id=actor)
      and existing.last_seen<now()-interval '30 seconds';
end;
$$;
revoke all on function osngeo_analytics.record_visit(uuid,uuid,uuid,text,text,text) from public;
grant execute on function osngeo_analytics.record_visit(uuid,uuid,uuid,text,text,text) to anon,authenticated;

create function public.record_site_visit(
  p_event_id uuid, p_visitor_id uuid, p_session_id uuid, p_path text, p_source text, p_device text
) returns void language sql security invoker set search_path = '' as $$
  select osngeo_analytics.record_visit(p_event_id,p_visitor_id,p_session_id,p_path,p_source,p_device);
$$;
revoke all on function public.record_site_visit(uuid,uuid,uuid,text,text,text) from public;
grant execute on function public.record_site_visit(uuid,uuid,uuid,text,text,text) to anon,authenticated;

create function osngeo_analytics.statistics(p_days integer)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'Asia/Jakarta')::date;
  since timestamptz;
  report jsonb;
begin
  if auth.uid() is null or not exists (select 1 from public.profiles where id=auth.uid() and role='admin') then
    raise exception 'Admin access required' using errcode='42501';
  end if;
  if p_days is null or p_days not in (1,7,30,90) then
    raise exception 'Unsupported period' using errcode='22023';
  end if;
  since := (today-(p_days-1))::timestamp at time zone 'Asia/Jakarta';

  with students as materialized (
    select id,nama,created_at at time zone 'UTC' as registered_at
    from public.profiles where role is distinct from 'admin'
  ), visits as materialized (
    select v.* from osngeo_analytics.visits v
    where v.created_at>=since and not exists (
      select 1 from public.profiles p where p.id=v.user_id and p.role='admin'
    )
  ), study as materialized (
    select h.user_id,h.created_at at time zone 'UTC' as at,'tryout'::text as kind,coalesce(p.nama,'Tryout') as detail
      from public.hasil_to h left join public.paket_to p on p.id=h.paket_id
      where h.created_at>=(since at time zone 'UTC')
    union all
    select h.user_id,h.created_at at time zone 'UTC','pendalaman',coalesce(p.nama,'Latihan pendalaman')
      from public.hasil_pendalaman h left join public.paket_pendalaman p on p.id=h.paket_id
      where h.created_at>=(since at time zone 'UTC')
    union all
    select user_id,created_at,'drill','Drill harian'
      from public.drill_harian where created_at>=since
  ), learning as materialized (
    select st.* from study st join students s on s.id=st.user_id
  ), progress as materialized (
    select pr.user_id,pr.updated_at as at,coalesce(p.nama,'Tryout') as detail
    from public.progres_tryout pr join students s on s.id=pr.user_id
    left join public.paket_to p on p.id=pr.paket_id where pr.updated_at>=since
  ), active_users as (
    select user_id from visits where user_id is not null
    union select user_id from learning
    union select user_id from progress
  ), learning_users as (
    select user_id from learning union select user_id from progress
  ), online as materialized (
    select v.* from osngeo_analytics.visits v
    where v.last_seen>=now()-interval '5 minutes'
      and not exists (select 1 from public.profiles p where p.id=v.user_id and p.role='admin')
  ), daily_visits as (
    select (created_at at time zone 'Asia/Jakarta')::date as day,count(*) as views,count(distinct visitor_id) as visitors
      from visits group by 1
  ), daily_study as (
    select (at at time zone 'Asia/Jakarta')::date as day,
      count(*) filter (where kind='tryout') as tryouts,
      count(*) filter (where kind='pendalaman') as practices,
      count(*) filter (where kind='drill') as drills
    from learning group by 1
  ), days as (
    select today-step as day from generate_series(0,p_days-1) step
  ), activities as (
    select user_id,created_at as at,'pageview' as kind,path as detail from visits
    union all select user_id,at,kind,detail from learning
    union all select user_id,at,'tersimpan',detail from progress
    union all select id,registered_at,'daftar','Akun baru' from students where registered_at>=since
  )
  select jsonb_build_object(
    'generated_at',now(),
    'tracking_started_at',(select started_at from osngeo_analytics.settings where id),
    'since',since,
    'metrics',jsonb_build_object(
      'pageviews',(select count(*) from visits),
      'visitors',(select count(distinct visitor_id) from visits),
      'sessions',(select count(distinct session_id) from visits),
      'online',(select count(distinct session_id) from online),
      'active_users',(select count(*) from active_users),
      'learning_users',(select count(*) from learning_users),
      'registered',(select count(*) from students),
      'new_accounts',(select count(*) from students where registered_at>=since),
      'tryouts',(select count(*) from learning where kind='tryout'),
      'practices',(select count(*) from learning where kind='pendalaman'),
      'drills',(select count(*) from learning where kind='drill')
    ),
    'daily',(select coalesce(jsonb_agg(jsonb_build_object(
      'day',d.day,'pageviews',coalesce(v.views,0),'visitors',coalesce(v.visitors,0),
      'tryouts',coalesce(s.tryouts,0),'practices',coalesce(s.practices,0),'drills',coalesce(s.drills,0)
    ) order by d.day),'[]'::jsonb) from days d left join daily_visits v using(day) left join daily_study s using(day)),
    'pages',(select coalesce(jsonb_agg(to_jsonb(p)),'[]'::jsonb) from (
      select path,count(*) as views,count(distinct visitor_id) as visitors from visits
      group by path order by count(*) desc,path limit 10
    ) p),
    'sources',(select coalesce(jsonb_agg(to_jsonb(s)),'[]'::jsonb) from (
      select coalesce(source,'Langsung / tidak diketahui') as source,count(distinct session_id) as sessions
      from visits group by source order by count(distinct session_id) desc limit 8
    ) s),
    'devices',(select coalesce(jsonb_agg(to_jsonb(d)),'[]'::jsonb) from (
      select device,count(distinct visitor_id) as visitors from visits group by device
    ) d),
    'recent',(select coalesce(jsonb_agg(to_jsonb(a)),'[]'::jsonb) from (
      select a.at,a.kind,a.detail,coalesce(nullif(s.nama,''),'Pengunjung') as name
      from activities a left join students s on s.id=a.user_id
      order by a.at desc limit 30
    ) a),
    'online_users',(select coalesce(jsonb_agg(to_jsonb(o)),'[]'::jsonb) from (
      select distinct on (v.session_id) v.session_id,coalesce(nullif(s.nama,''),'Pengunjung') as name,v.path,v.last_seen
      from online v left join students s on s.id=v.user_id
      order by v.session_id,v.last_seen desc limit 20
    ) o)
  ) into report;
  return report;
end;
$$;
revoke all on function osngeo_analytics.statistics(integer) from public,anon;
grant execute on function osngeo_analytics.statistics(integer) to authenticated;

create function public.admin_web_statistics(p_days integer default 7)
returns jsonb language sql security invoker set search_path = '' as $$
  select osngeo_analytics.statistics(p_days);
$$;
revoke all on function public.admin_web_statistics(integer) from public,anon;
grant execute on function public.admin_web_statistics(integer) to authenticated;
notify pgrst, 'reload schema';
