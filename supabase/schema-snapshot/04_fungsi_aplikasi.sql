-- Fungsi RPC yang dipanggil frontend lewat supabase.rpc('<nama>', {...}).

-- Simpan jawaban salah/benar untuk ulangan berjarak:
-- salah -> masuk daftar (jatuh tempo besok); benar 2x beruntun -> keluar dari daftar.
CREATE OR REPLACE FUNCTION public.catat_jawaban_soal(p_benar integer[], p_salah integer[])
 RETURNS void LANGUAGE plpgsql SET search_path TO ''
AS $function$
begin
  if (select auth.uid()) is null then raise exception 'Silakan masuk terlebih dahulu.'; end if;
  insert into public.soal_salah (soal_id)
    select distinct unnest(coalesce(p_salah, '{}'))
    on conflict (user_id, soal_id) do update
      set salah_kali = public.soal_salah.salah_kali + 1, benar_beruntun = 0,
          jatuh_tempo = current_date + 1, updated_at = now();
  update public.soal_salah set benar_beruntun = benar_beruntun + 1, jatuh_tempo = current_date + 3, updated_at = now()
    where user_id = (select auth.uid()) and soal_id = any (coalesce(p_benar, '{}'));
  delete from public.soal_salah where user_id = (select auth.uid()) and benar_beruntun >= 2;
end;
$function$;

CREATE OR REPLACE FUNCTION public.catat_jawaban_pendalaman(p_benar integer[], p_salah integer[])
 RETURNS void LANGUAGE plpgsql SET search_path TO ''
AS $function$
begin
  if (select auth.uid()) is null then raise exception 'Silakan masuk terlebih dahulu.'; end if;
  insert into public.soal_pendalaman_salah (soal_id)
    select distinct unnest(coalesce(p_salah, '{}'))
    on conflict (user_id, soal_id) do update
      set salah_kali = public.soal_pendalaman_salah.salah_kali + 1, benar_beruntun = 0,
          jatuh_tempo = current_date + 1, updated_at = now();
  update public.soal_pendalaman_salah set benar_beruntun = benar_beruntun + 1, jatuh_tempo = current_date + 3, updated_at = now()
    where user_id = (select auth.uid()) and soal_id = any (coalesce(p_benar, '{}'));
  delete from public.soal_pendalaman_salah where user_id = (select auth.uid()) and benar_beruntun >= 2;
end;
$function$;

-- Drill harian: soal acak dari tryout aktif (bukan prediksi) + pendalaman, maks 20
CREATE OR REPLACE FUNCTION public.drill_soal_campur(p_n integer, p_kecuali_to integer[] DEFAULT '{}'::integer[], p_kecuali_pendalaman integer[] DEFAULT '{}'::integer[])
 RETURNS TABLE(sumber text, id integer, pertanyaan text, gambar_url text, pilihan_a text, pilihan_b text, pilihan_c text, pilihan_d text, pilihan_e text, jawaban_benar text, pembahasan text)
 LANGUAGE sql SET search_path TO ''
AS $function$
  with n as (select least(greatest(coalesce(p_n, 10), 1), 20) as v),
  t as (
    select 'to'::text as sumber, s.id, s.pertanyaan, s.gambar_url, s.pilihan_a, s.pilihan_b, s.pilihan_c, s.pilihan_d, s.pilihan_e,
           s.jawaban_benar, s.pembahasan
    from public.soal s join public.paket_to p on p.id = s.paket_id
    where p.status = 'aktif' and coalesce(p.kategori, 'latihan') <> 'prediksi'
      and not (s.id = any (coalesce(p_kecuali_to, '{}')))
    order by random() limit (select v from n)
  ),
  d as (
    select 'pendalaman'::text, s.id, s.pertanyaan, s.gambar_url, s.pilihan_a, s.pilihan_b, s.pilihan_c, s.pilihan_d, s.pilihan_e,
           s.jawaban_benar, s.pembahasan
    from public.soal_pendalaman s join public.paket_pendalaman p on p.id = s.paket_id
    where p.status = 'aktif' and not (s.id = any (coalesce(p_kecuali_pendalaman, '{}')))
    order by random() limit (select v from n)
  ),
  semua as (select x.*, row_number() over (partition by x.sumber order by random()) as urut from (select * from t union all select * from d) x)
  select sumber, id, pertanyaan, gambar_url, pilihan_a, pilihan_b, pilihan_c, pilihan_d, pilihan_e, jawaban_benar, pembahasan
  from semua
  where (select osngeo_private.drill_terbuka((timezone('Asia/Jakarta', now()))::date))
  order by urut, random() limit (select v from n);
$function$;

CREATE OR REPLACE FUNCTION public.drill_soal_acak(p_n integer, p_kecuali integer[] DEFAULT '{}'::integer[])
 RETURNS SETOF soal LANGUAGE sql SET search_path TO ''
AS $function$
  select s.* from public.soal s
  join public.paket_to p on p.id = s.paket_id
  where p.status = 'aktif' and not (s.id = any (coalesce(p_kecuali, '{}')))
    and (select osngeo_private.drill_terbuka((timezone('Asia/Jakarta', now()))::date))
  order by random()
  limit least(greatest(coalesce(p_n, 10), 1), 20);
$function$;

-- Peringkat pribadi setelah tryout (pakai skor percobaan pertama)
CREATE OR REPLACE FUNCTION public.peringkat_tryout(p_paket integer)
 RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
  with best as (
    select distinct on (h.user_id) h.user_id, h.total_poin as skor
    from public.hasil_to h
    join public.profiles pr on pr.id = h.user_id
    where h.paket_id = p_paket and h.total_poin is not null and pr.role is distinct from 'admin'
    order by h.user_id, h.created_at
  ), me as (select skor from best where user_id = (select auth.uid()))
  select case when (select skor from me) is null then null else jsonb_build_object(
    'peringkat', (select count(*) + 1 from best where skor > (select skor from me)),
    'peserta', (select count(*) from best),
    'skor', (select skor from me),
    'rata_rata', (select round(avg(skor)) from best),
    'tertinggi', (select max(skor) from best)
  ) end;
$function$;

-- Papan peringkat (nama disensor)
CREATE OR REPLACE FUNCTION public.papan_peringkat(p_paket integer, p_limit integer DEFAULT 10)
 RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
  with best as (
    select distinct on (h.user_id) h.user_id, h.total_poin as skor, h.created_at
    from public.hasil_to h
    join public.profiles pr on pr.id = h.user_id
    where h.paket_id = p_paket and h.total_poin is not null and pr.role is distinct from 'admin'
    order by h.user_id, h.created_at
  ), ranked as (
    select b.*, rank() over (order by b.skor desc) as peringkat,
           row_number() over (order by b.skor desc, b.created_at) as urut
    from best b
  ), rows as (
    select r.urut, jsonb_build_object(
      'peringkat', r.peringkat,
      'nama', osngeo_private.sensor_nama(pr.nama),
      'provinsi', nullif(btrim(pr.provinsi), ''),
      'skor', r.skor,
      'saya', r.user_id = (select auth.uid())
    ) as baris, r.user_id
    from ranked r join public.profiles pr on pr.id = r.user_id
  )
  select case when (select auth.uid()) is null then null else jsonb_build_object(
    'peserta', (select count(*) from best),
    'teratas', coalesce((select jsonb_agg(baris order by urut) from rows
                         where urut <= least(greatest(coalesce(p_limit, 10), 1), 50)), '[]'::jsonb),
    'saya', (select baris from rows where user_id = (select auth.uid())
               and urut > least(greatest(coalesce(p_limit, 10), 1), 50))
  ) end;
$function$;

-- Daftar materi per bab + jumlah soal terbuka/terkunci untuk level user
CREATE OR REPLACE FUNCTION public.ringkasan_materi(p_topik integer)
 RETURNS TABLE(id integer, urutan integer, nama text, frekuensi text, bentuk text, subbab text, halaman_modul integer, total integer, terbuka integer, akses_berikut text, tambahan jsonb)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
  with lvl as (
    select case when (select osngeo_private.is_admin()) then 3 else (select osngeo_private.membership_level()) end as v
  ), q as (
    select s.materi_id, osngeo_private.content_rank(p.akses, p.is_premium) as r
    from public.soal_pendalaman s join public.paket_pendalaman p on p.id = s.paket_id
    where p.status = 'aktif' and p.topik_id = p_topik and s.materi_id is not null
  )
  select m.id, m.urutan, m.nama, m.frekuensi, m.bentuk, m.subbab, m.halaman_modul,
    (select count(*)::integer from q where q.materi_id = m.id),
    (select count(*)::integer from q where q.materi_id = m.id and q.r <= (select v from lvl)),
    (select case min(q.r) when 1 then 'pemula' when 2 then 'premium' when 3 then 'platinum' end
       from q where q.materi_id = m.id and q.r > (select v from lvl)),
    (select jsonb_object_agg(l.nama, l.n) from (
       select lv.nama, (select count(*) from q where q.materi_id = m.id and q.r > (select v from lvl) and q.r <= lv.r) as n
       from (values ('pemula', 1), ('premium', 2), ('platinum', 3)) as lv(nama, r)
       where lv.r > (select v from lvl)) l where l.n > 0)
  from public.materi_pendalaman m
  where m.topik_id = p_topik and (select auth.uid()) is not null
  order by m.urutan;
$function$;

-- Katalog video: link YouTube hanya dikirim bila level user cukup
CREATE OR REPLACE FUNCTION public.katalog_video()
 RETURNS TABLE(id integer, topik_id integer, judul text, kode text, deskripsi text, urutan integer, tahap text, level text, prasyarat text, youtube_id text, akses_video text, terkunci boolean)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
  with lvl as (
    select case when osngeo_private.is_admin() then 3 else osngeo_private.membership_level() end as n
  ), v as (
    select p.*, osngeo_private.video_rank(p.id, p.youtube_id, p.kode, p.judul) as rnk,
           nullif(btrim(coalesce(p.youtube_id, '')), '') is not null as tayang
    from public.video_pembelajaran p
    where p.aktif is not false
  )
  select v.id, v.topik_id, v.judul, v.kode, v.deskripsi, v.urutan, v.tahap, v.level, v.prasyarat,
         case when v.rnk <= lvl.n then v.youtube_id end,
         (array['gratis', 'pemula', 'premium', 'platinum'])[v.rnk + 1],
         v.tayang and v.rnk > lvl.n
  from v, lvl
  order by v.urutan, v.id;
$function$;

-- Angka di landing page
CREATE OR REPLACE FUNCTION public.statistik_beranda()
 RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
  select jsonb_build_object(
    'siswa', (select count(*) from public.profiles),
    'tryout_selesai', (select count(*) from public.hasil_to),
    'jawaban', (select coalesce(sum(total_soal), 0) from public.hasil_to)
      + (select coalesce(sum(total_soal), 0) from public.hasil_pendalaman),
    'soal', (select count(*) from public.soal) + (select count(*) from public.soal_pendalaman)
  );
$function$;

CREATE OR REPLACE FUNCTION public.update_my_profile(p_nama text, p_sekolah text, p_kelas text, p_provinsi text, p_nomor_hp text)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
declare
  uid uuid := (select auth.uid());
  clean_nama text := pg_catalog.btrim(coalesce(p_nama, ''));
  clean_hp text := nullif(pg_catalog.regexp_replace(coalesce(p_nomor_hp, ''), '[[:space:]().-]', '', 'g'), '');
begin
  if uid is null then raise exception 'Silakan masuk terlebih dahulu.'; end if;
  if char_length(clean_nama) < 2 or char_length(clean_nama) > 80 then
    raise exception 'Nama harus 2 sampai 80 karakter.';
  end if;
  update public.profiles
  set nama = clean_nama,
      sekolah = nullif(pg_catalog.btrim(coalesce(p_sekolah, '')), ''),
      kelas = nullif(pg_catalog.btrim(coalesce(p_kelas, '')), ''),
      provinsi = nullif(pg_catalog.btrim(coalesce(p_provinsi, '')), ''),
      nomor_hp = clean_hp
  where id = uid;
end;
$function$;

-- ===== Paket Kelas (guru) =====
CREATE OR REPLACE FUNCTION public.clear_my_initial_password()
 RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path TO ''
AS $function$
  update public.kelas_anggota set password_awal = null where user_id = (select auth.uid());
$function$;

CREATE OR REPLACE FUNCTION public.guru_ubah_nama_kelas(p_kelas uuid, p_nama text)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
declare clean text := pg_catalog.btrim(coalesce(p_nama, ''));
begin
  if char_length(clean) < 2 or char_length(clean) > 120 then raise exception 'Nama kelas 2 sampai 120 karakter.'; end if;
  update public.kelas set nama = clean where id = p_kelas and guru_id = (select auth.uid());
  if not found then raise exception 'Kelas tidak ditemukan.'; end if;
end;
$function$;

CREATE OR REPLACE FUNCTION public.guru_ubah_nama_siswa(p_user uuid, p_nama text)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
declare clean text := pg_catalog.btrim(coalesce(p_nama, ''));
begin
  if not (select osngeo_private.is_guru_of(p_user)) then raise exception 'Siswa tidak ditemukan di kelas Anda.'; end if;
  if char_length(clean) < 2 or char_length(clean) > 80 then raise exception 'Nama siswa 2 sampai 80 karakter.'; end if;
  update public.profiles set nama = clean where id = p_user;
end;
$function$;

-- ===== Admin =====
-- Daftar siswa untuk di-follow-up: pembayaran belum selesai, tryout tersimpan, belum mulai
CREATE OR REPLACE FUNCTION public.admin_follow_up()
 RETURNS TABLE(segmen text, user_id uuid, nama text, email text, nomor_hp text, detail text, waktu timestamp with time zone)
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
begin
  if not (select osngeo_private.is_admin()) then raise exception 'Hanya admin.'; end if;
  return query
  (select 'pembayaran'::text, p.id, p.nama, p.email, p.nomor_hp,
          o.nama_paket || ' · Rp' || o.nominal::text || ' · ' || o.status, o.created_at
   from public.pembayaran_midtrans o join public.profiles p on p.id = o.user_id
   where o.environment = 'production' and o.status in ('created', 'pending', 'expired', 'failed')
     and o.created_at > now() - interval '30 days'
     and not exists (select 1 from public.pembayaran_midtrans x where x.user_id = o.user_id and x.status = 'paid' and x.created_at >= o.created_at)
     and o.created_at = (select max(y.created_at) from public.pembayaran_midtrans y where y.user_id = o.user_id and y.environment = 'production')
   order by o.created_at desc limit 200)
  union all
  (select 'tersimpan'::text, p.id, p.nama, p.email, p.nomor_hp,
          t.nama || ' · ' || (select count(*) from jsonb_object_keys(g.jawaban))::text || ' soal dijawab', g.updated_at
   from public.progres_tryout g join public.profiles p on p.id = g.user_id join public.paket_to t on t.id = g.paket_id
   where g.updated_at < now() - interval '2 days'
   order by g.updated_at desc limit 200)
  union all
  (select 'belum_mulai'::text, p.id, p.nama, p.email, p.nomor_hp, 'Daftar, belum mengerjakan soal', (p.created_at at time zone 'UTC')
   from public.profiles p
   where p.username is null and p.role is distinct from 'admin' and p.created_at > timezone('UTC', now()) - interval '90 days'
     and not exists (select 1 from public.hasil_to h where h.user_id = p.id)
     and not exists (select 1 from public.hasil_pendalaman h where h.user_id = p.id)
   order by p.created_at desc limit 200);
end;
$function$;

-- ===== Analitik kunjungan =====
CREATE OR REPLACE FUNCTION osngeo_analytics.record_visit(p_event_id uuid, p_visitor_id uuid, p_session_id uuid, p_path text, p_source text, p_device text)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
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
$function$;

CREATE OR REPLACE FUNCTION public.record_site_visit(p_event_id uuid, p_visitor_id uuid, p_session_id uuid, p_path text, p_source text, p_device text)
 RETURNS void LANGUAGE sql SET search_path TO ''
AS $function$
  select osngeo_analytics.record_visit(p_event_id,p_visitor_id,p_session_id,p_path,p_source,p_device);
$function$;

-- Laporan dashboard admin (sama dengan migrations/20261205134646_admin_visit_statistics.sql)
create or replace function osngeo_analytics.statistics(p_days integer)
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

CREATE OR REPLACE FUNCTION public.admin_web_statistics(p_days integer DEFAULT 7)
 RETURNS jsonb LANGUAGE sql SET search_path TO ''
AS $function$
  select osngeo_analytics.statistics(p_days);
$function$;
