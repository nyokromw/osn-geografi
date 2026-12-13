-- Practice by "materi" (sub-topic) inside a chapter, ordered by how often it appears in OSN papers.
-- Source: table "A.1 Materi yang Sering Muncul" in each module (OSN-K/P 2024–2025, OSN Nasional 2026).
-- Questions keep their package (access tiers and score history stay as they are); materi is a second label.

create table public.materi_pendalaman (
  id serial primary key,
  topik_id integer not null references public.topik_materi (id) on delete cascade,
  urutan integer not null,
  nama text not null,
  -- sangat_sering / sering / kadang come from the module table; pendukung = taught in the module, not in that table.
  frekuensi text not null check (frekuensi in ('sangat_sering', 'sering', 'kadang', 'pendukung')),
  bentuk text,
  subbab text,
  halaman_modul integer,
  created_at timestamptz not null default now(),
  unique (topik_id, urutan)
);
alter table public.materi_pendalaman enable row level security;
revoke all on table public.materi_pendalaman from public, anon, authenticated;
grant select on table public.materi_pendalaman to authenticated;
grant insert, update, delete on table public.materi_pendalaman to authenticated;
create policy "Siswa baca materi" on public.materi_pendalaman for select to authenticated using (true);
create policy "Admin kelola materi" on public.materi_pendalaman for all to authenticated
  using ((select osngeo_private.is_admin())) with check ((select osngeo_private.is_admin()));

alter table public.soal_pendalaman add column materi_id integer references public.materi_pendalaman (id) on delete set null;
create index soal_pendalaman_materi_idx on public.soal_pendalaman (materi_id);

-- Per chapter: each materi with how many questions exist, how many the caller can open, the lowest plan
-- that unlocks more, and per higher plan how many extra questions it opens (cumulative), e.g.
-- {"premium": 2, "platinum": 6} so the page can say exactly what each upgrade adds.
create function public.ringkasan_materi(p_topik integer)
returns table (id integer, urutan integer, nama text, frekuensi text, bentuk text, subbab text, halaman_modul integer,
  total integer, terbuka integer, akses_berikut text, tambahan jsonb)
language sql
stable
security definer
set search_path = ''
as $$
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
$$;
revoke execute on function public.ringkasan_materi(integer) from public, anon;
grant execute on function public.ringkasan_materi(integer) to authenticated;

-- ------------------------------------------------------------------ Bab 1: Iklim dan Perubahan Iklim
insert into public.materi_pendalaman (topik_id, urutan, nama, frekuensi, bentuk, subbab, halaman_modul) values
  (1, 1, 'El Niño, La Niña, IOD, dan MJO', 'sangat_sering', 'Dampak terhadap curah hujan, kebakaran hutan, dan pangan Indonesia; membaca grafik indeks', 'B8', 27),
  (1, 2, 'Gas rumah kaca dan pemanasan global', 'sangat_sering', 'Mekanisme efek rumah kaca, metana, pemutihan karang, kenaikan muka laut, GWP', 'B11', 35),
  (1, 3, 'Sirkulasi atmosfer global dan angin', 'sering', 'Sel Hadley–Ferrel–Polar, angin pasat, monsun, sirkulasi Walker, gaya Coriolis', 'B4, B5', 15),
  (1, 4, 'Pola curah hujan dan klasifikasi iklim', 'sering', 'Pola monsunal–ekuatorial–lokal, Köppen, Schmidt-Ferguson, Oldeman, klimograf', 'B7', 24),
  (1, 5, 'Radiasi dan neraca energi', 'sering', 'Albedo, gelombang pendek–panjang, pulau bahang kota', 'B2', 9),
  (1, 6, 'Awan, hujan, dan kelembapan', 'sering', 'Empat mekanisme hujan, efek fohn, titik embun, hujan es', 'B6', 20),
  (1, 7, 'Suhu udara', 'sering', 'Rumus Braak, lapse rate, inversi, amplitudo suhu', 'B1, B3', 7),
  (1, 8, 'Iklim dan nexus pangan–air–energi', 'sering', 'Evapotranspirasi, kebutuhan irigasi, PLTA saat kemarau (terutama OSN-P/N)', 'B12', 38),
  (1, 9, 'Arus laut dan sirkulasi termohalin', 'kadang', 'Gyre, upwelling, ARLINDO, perlambatan AMOC', 'B9', 31),
  (1, 10, 'Siklon tropis dan cuaca ekstrem', 'kadang', 'Syarat pembentukan, Seroja, Cempaka, ekor siklon', 'B10', 33),
  (1, 11, 'Kebijakan iklim', 'kadang', 'Protokol Kyoto, Persetujuan Paris, NDC, nilai ekonomi karbon', 'B11', 35),
  (1, 12, 'Iklim masa lampau', 'pendukung', 'Siklus Milankovitch, zaman es, perubahan muka laut', 'B14', 42);

update public.soal_pendalaman s set materi_id = m.id
from public.materi_pendalaman m, (values
  (1, array[13, 151, 162, 163, 164, 165, 166]),
  (2, array[15, 172, 173, 174]),
  (3, array[11, 139, 140, 141, 142, 143, 144]),
  (4, array[12, 16, 17, 149, 152, 153, 154, 155, 156, 157, 158, 160, 161]),
  (5, array[3, 132, 133, 136]),
  (6, array[14, 145, 146, 147, 148]),
  (7, array[2, 4, 134, 135, 137, 138, 150, 159]),
  (8, array[175, 176, 180]),
  (9, array[167, 168]),
  (10, array[169, 170, 171]),
  (11, array[177, 181]),
  (12, array[178, 179])
) as v(urutan, ids)
where m.topik_id = 1 and m.urutan = v.urutan and s.id = any (v.ids);
