-- Landing page shows the 13 bab with their sub bab and how often each appears in OSN questions.
-- Only catalog columns are public; questions and answers stay behind membership RLS.
create policy "Publik baca katalog materi" on public.materi_pendalaman for select to anon using (true);
revoke select on public.materi_pendalaman from anon;
grant select (id, topik_id, urutan, nama, frekuensi, subbab) on public.materi_pendalaman to anon;
