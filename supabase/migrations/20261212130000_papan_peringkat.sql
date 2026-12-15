-- Leaderboard per tryout package with censored names ("Nyokro Mukti Wijaya" -> "N**K*O M**T* W**A*A").
-- Names are censored in the database so full names never reach other students' browsers.

-- Per word: upper case; keep letters 1, 4, 7, … and, for words of 6+ letters, the last one; the rest become *.
create function osngeo_private.sensor_nama(p_nama text)
returns text
language sql
immutable
set search_path = ''
as $$
  select coalesce(nullif(string_agg(
    (select string_agg(case when i % 3 = 1 or (length(w) >= 6 and i = length(w)) or substr(w, i, 1) !~ '[[:alpha:]]'
                            then substr(w, i, 1) else '*' end, '' order by i)
     from generate_series(1, length(w)) as i),
    ' ' order by n), ''), 'PESERTA')
  from unnest(regexp_split_to_array(upper(btrim(coalesce(p_nama, ''))), '\s+')) with ordinality as k(w, n)
  where w <> '';
$$;

-- Ranked on each account's FIRST attempt (retakes are practice: repeating a package until the key is
-- memorised must not top the board). Ties share a rank, the earlier attempt listed first.
-- Returns the top p_limit plus the caller's own row when it is outside the top.
create function public.papan_peringkat(p_paket integer, p_limit integer default 10)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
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
$$;
revoke execute on function public.papan_peringkat(integer, integer) from public, anon;
grant execute on function public.papan_peringkat(integer, integer) to authenticated;

-- The rank card after a tryout uses the same rule (first attempt), so it matches the board.
create or replace function public.peringkat_tryout(p_paket integer)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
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
$$;
