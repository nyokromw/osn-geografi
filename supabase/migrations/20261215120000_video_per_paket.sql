-- Video access per membership plan.
--   gratis   (0): the 10 sample videos shown on the home page (video_beranda)
--   pemula   (1): + one "Konsep Dasar" video per bab
--   premium  (2): + videos linked to sub bab that appear often in OSN (frekuensi sangat_sering / sering)
--   platinum (3): every video
-- The tier is computed from the data, so it follows the home page and the sub bab links automatically.

create or replace function osngeo_private.video_rank(p_id integer, p_youtube_id text, p_kode text, p_judul text)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when exists (select 1 from public.video_beranda b where b.youtube_id = p_youtube_id) then 0
    when coalesce(p_kode, '') ~ '-V00$' or coalesce(p_judul, '') ~* '^konsep dasar' then 1
    when exists (
      select 1 from public.materi_pendalaman m
      where p_id = any(m.video_ids) and m.frekuensi in ('sangat_sering', 'sering')
    ) then 2
    else 3
  end;
$$;

revoke all on function osngeo_private.video_rank(integer, text, text, text) from public;
grant execute on function osngeo_private.video_rank(integer, text, text, text) to anon, authenticated;

drop policy if exists "Semua baca video" on public.video_pembelajaran;
drop policy if exists "Platinum baca video" on public.video_pembelajaran;

create policy "Baca video sesuai paket" on public.video_pembelajaran
  for select to authenticated
  using (
    aktif is not false
    and osngeo_private.video_rank(id, youtube_id, kode, judul) <= (select osngeo_private.membership_level())
  );

create policy "Tamu baca video contoh" on public.video_pembelajaran
  for select to anon
  using (aktif is not false and osngeo_private.video_rank(id, youtube_id, kode, judul) = 0);

-- Catalogue for the student video library: every active video with its tier.
-- Locked videos come without their link, so the page can show them as "terkunci" without exposing them.
create or replace function public.katalog_video()
returns table (
  id integer, topik_id integer, judul text, kode text, deskripsi text, urutan integer,
  tahap text, level text, prasyarat text, youtube_id text, akses_video text, terkunci boolean
)
language sql
stable
security definer
set search_path = ''
as $$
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
$$;

revoke all on function public.katalog_video() from public, anon;
grant execute on function public.katalog_video() to authenticated;

update public.paket_membership set fitur = to_jsonb(replace(fitur #>> '{}', 'Semua video pembelajaran', '10 video pembelajaran pilihan')) where id = 7;
update public.paket_membership set fitur = to_jsonb(replace(fitur #>> '{}', E'\nBerlaku 1 tahun', E'\nVideo konsep dasar di setiap bab\nBerlaku 1 tahun')) where id = 13 and fitur #>> '{}' not like '%video%';
update public.paket_membership set fitur = to_jsonb(replace(fitur #>> '{}', E'\nBerlaku 1 tahun', E'\nVideo pembelajaran untuk semua sub bab yang sering keluar di OSN\nBerlaku 1 tahun')) where id = 9 and fitur #>> '{}' not like '%video%';
update public.paket_membership set fitur = to_jsonb(replace(fitur #>> '{}', E'\n13 modul belajar lengkap', E'\nSemua video pembelajaran (ratusan video)\n13 modul belajar lengkap')) where id = 11 and fitur #>> '{}' not like '%video%';
update public.paket_membership set fitur = to_jsonb(replace(fitur #>> '{}', 'dan 13 modul', '13 modul, dan semua video pembelajaran')) where id = 12 and fitur #>> '{}' not like '%video%';
