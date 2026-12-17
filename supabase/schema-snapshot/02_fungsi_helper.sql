-- Fungsi helper di schema osngeo_private (dipakai RLS policy dan fungsi publik).
-- Level akses: gratis=0, pemula=1, premium=2, platinum=3.

CREATE OR REPLACE FUNCTION osngeo_private.access_rank(p_level text)
 RETURNS integer LANGUAGE sql IMMUTABLE SET search_path TO ''
AS $function$
  select case p_level when 'platinum' then 3 when 'premium' then 2 when 'pemula' then 1 else 0 end;
$function$;

-- Level minimum konten: kolom akses, atau premium bila is_premium lama = true
CREATE OR REPLACE FUNCTION osngeo_private.content_rank(p_akses text, p_is_premium boolean)
 RETURNS integer LANGUAGE sql IMMUTABLE SET search_path TO ''
AS $function$
  select greatest(osngeo_private.access_rank(p_akses), case when p_is_premium then 2 else 0 end);
$function$;

CREATE OR REPLACE FUNCTION osngeo_private.is_admin()
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin');
$function$;

-- Level membership aktif user yang login (0 bila kedaluwarsa)
CREATE OR REPLACE FUNCTION osngeo_private.membership_level()
 RETURNS integer LANGUAGE sql STABLE SET search_path TO ''
AS $function$
  select coalesce((
    select osngeo_private.access_rank(status) from public.profiles
    where id = (select auth.uid())
      and (status_expired is null or status_expired > timezone('UTC', now()))
  ), 0);
$function$;

CREATE OR REPLACE FUNCTION osngeo_private.is_guru_of(p_user uuid)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
  select exists (
    select 1 from public.kelas_anggota as anggota
    join public.kelas as kelas on kelas.id = anggota.kelas_id
    where anggota.user_id = p_user and kelas.guru_id = (select auth.uid())
  );
$function$;

-- Drill: gratis untuk 3 hari berbeda, setelah itu perlu membership
CREATE OR REPLACE FUNCTION osngeo_private.drill_hari_lain(p_kecuali date DEFAULT NULL::date)
 RETURNS integer LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
  select count(*)::integer from public.drill_harian
  where user_id = (select auth.uid()) and tanggal is distinct from p_kecuali;
$function$;

CREATE OR REPLACE FUNCTION osngeo_private.drill_terbuka(p_tanggal date DEFAULT NULL::date)
 RETURNS boolean LANGUAGE sql STABLE SET search_path TO ''
AS $function$
  select (select osngeo_private.is_admin())
      or (select osngeo_private.membership_level()) > 0
      or osngeo_private.drill_hari_lain(p_tanggal) < 3;
$function$;

-- Level video: 0 = video beranda (tamu), 1 = konsep dasar, 2 = materi sering keluar, 3 = sisanya
CREATE OR REPLACE FUNCTION osngeo_private.video_rank(p_id integer, p_youtube_id text, p_kode text, p_judul text)
 RETURNS integer LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
  select case
    when exists (select 1 from public.video_beranda b where b.youtube_id = p_youtube_id) then 0
    when coalesce(p_kode, '') ~ '-V00$' or coalesce(p_judul, '') ~* '^konsep dasar' then 1
    when exists (
      select 1 from public.materi_pendalaman m
      where p_id = any(m.video_ids) and m.frekuensi in ('sangat_sering', 'sering')
    ) then 2
    else 3
  end;
$function$;

-- Sensor nama untuk papan peringkat: "BUDI SANTOSO" -> "B**I S**T**O"
CREATE OR REPLACE FUNCTION osngeo_private.sensor_nama(p_nama text)
 RETURNS text LANGUAGE sql IMMUTABLE SET search_path TO ''
AS $function$
  select coalesce(nullif(string_agg(
    (select string_agg(case when i % 3 = 1 or (length(w) >= 6 and i = length(w)) or substr(w, i, 1) !~ '[[:alpha:]]'
                            then substr(w, i, 1) else '*' end, '' order by i)
     from generate_series(1, length(w)) as i),
    ' ' order by n), ''), 'PESERTA')
  from unnest(regexp_split_to_array(upper(btrim(coalesce(p_nama, ''))), '\s+')) with ordinality as k(w, n)
  where w <> '';
$function$;

-- Trigger: setiap user baru di auth.users otomatis dapat baris profiles (status 'gratis')
CREATE OR REPLACE FUNCTION osngeo_private.handle_new_user()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
begin
  insert into public.profiles (id, nama, email, provinsi, nomor_hp, role, status, created_at)
  values (
    new.id,
    coalesce(nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'nama'), ''), new.email),
    new.email,
    nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'provinsi'), ''),
    nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'nomor_hp'), ''),
    'siswa', 'gratis', pg_catalog.now()
  );
  return new;
end;
$function$;

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION osngeo_private.handle_new_user();

-- Alat admin: impor soal pendalaman dari JSON [{m, q, ok, x:[4 pengecoh], why, pg, img}],
-- mengacak posisi jawaban benar dan membagi ke paket berisi ~10 soal.
CREATE OR REPLACE FUNCTION osngeo_private.tambah_soal_pendalaman(p_topik integer, p_start integer, p_data jsonb)
 RETURNS text LANGUAGE plpgsql
AS $function$
declare
  v_nama text; v_n int; v_k int; v_pid int; i int; v_cnt int; v_img_base text;
begin
  select nama into v_nama from public.topik_materi where id = p_topik;
  if v_nama is null then raise exception 'topik % tidak ada', p_topik; end if;
  v_n := jsonb_array_length(p_data);
  v_k := ceil(v_n / 10.0);
  v_img_base := 'https://lhzlcaxlemlmjhfmichz.supabase.co/storage/v1/object/public/soal-images/pendalaman/v3/bab' || lpad(p_topik::text, 2, '0') || '/';

  create temp table _q on commit drop as
  select (e.ord - 1)::int as idx, (e.v->>'m')::int as m, e.v->>'q' as q, e.v->>'ok' as ok,
         array(select jsonb_array_elements_text(e.v->'x')) as x, e.v->>'why' as why, e.v->>'pg' as pg, e.v->>'img' as img,
         (select mp.id from public.materi_pendalaman mp where mp.topik_id = p_topik and mp.urutan = (e.v->>'m')::int) as materi_id
  from jsonb_array_elements(p_data) with ordinality e(v, ord);

  if exists (select 1 from _q where materi_id is null) then raise exception 'materi tidak ditemukan: %', (select array_agg(m) from _q where materi_id is null); end if;
  if exists (select 1 from _q where cardinality(x) <> 4 or coalesce(q, '') = '' or coalesce(ok, '') = '' or coalesce(why, '') = '') then
    raise exception 'data tidak lengkap: %', (select array_agg(idx) from _q where cardinality(x) <> 4 or coalesce(q, '') = '' or coalesce(ok, '') = '' or coalesce(why, '') = ''); end if;
  if exists (select 1 from _q where (select count(distinct lower(btrim(o))) from unnest(x || ok) o) <> 5) then
    raise exception 'pilihan kembar: %', (select array_agg(idx) from _q where (select count(distinct lower(btrim(o))) from unnest(x || ok) o) <> 5); end if;
  if exists (select 1 from public.paket_pendalaman where topik_id = p_topik and nama = 'Soal Pendalaman Materi ' || lpad(p_start::text, 2, '0') || ' · ' || v_nama) then
    raise exception 'paket % sudah ada', p_start; end if;

  alter table _q add column pos int, add column pack int;
  update _q set pos = r.rn % 5 from (select idx, (row_number() over (order by md5(q)) - 1)::int rn from _q) r where r.idx = _q.idx;
  update _q set pack = r.rn % v_k from (select idx, (row_number() over (order by m, idx) - 1)::int rn from _q) r where r.idx = _q.idx;

  for i in 0 .. v_k - 1 loop
    select count(*) into v_cnt from _q where pack = i;
    insert into public.paket_pendalaman (topik_id, nama, deskripsi, is_premium, status, durasi_menit, akses)
    values (p_topik, 'Soal Pendalaman Materi ' || lpad((p_start + i)::text, 2, '0') || ' · ' || v_nama,
            v_cnt || ' soal analisis setara OSN-K dan OSN-P per materi, dilengkapi pembahasan rinci. Saran waktu ' || round(v_cnt * 2.5) || ' menit.',
            true, 'aktif', v_cnt * 2, 'platinum')
    returning id into v_pid;
    insert into public.soal_pendalaman (paket_id, pertanyaan, pilihan_a, pilihan_b, pilihan_c, pilihan_d, pilihan_e, jawaban_benar, pembahasan, is_premium, akses, materi_id, gambar_url)
    select v_pid, btrim(q), o[1], o[2], o[3], o[4], o[5], substr('ABCDE', pos + 1, 1),
           'Jawaban: ' || substr('ABCDE', pos + 1, 1) || '. ' || ok || E'\n\n' || btrim(why) || coalesce(E'\n\nPengecoh: ' || nullif(btrim(pg), ''), ''),
           true, 'platinum', materi_id, case when img is not null then v_img_base || img end
    from (select *, x[1:pos] || ok || x[pos + 1:4] as o from _q where pack = i order by idx) s;
  end loop;
  return v_n || ' soal dalam ' || v_k || ' paket';
end $function$;
