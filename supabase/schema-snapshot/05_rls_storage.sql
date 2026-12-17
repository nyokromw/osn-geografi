-- Row Level Security: siapa boleh baca/tulis apa.
-- Pola umum: admin = osngeo_private.is_admin(); konten berbayar dibuka bila
-- membership_level() >= content_rank(akses, is_premium) dari paketnya.

-- Konten publik (katalog)
create policy "Semua baca topik" on public.topik_materi for select to public using (true);
create policy "Semua baca jenis soal" on public.jenis_soal for select to public using (true);
create policy "Semua baca banner" on public.banner for select to public using (true);
create policy "Semua baca pengumuman" on public.pengumuman for select to public using (true);
create policy "Semua baca paket" on public.paket_membership for select to anon, authenticated using (true);
create policy "Paket bisa dibaca semua" on public.paket_to for select to anon, authenticated using (true);
create policy "Semua baca paket pendalaman" on public.paket_pendalaman for select to anon, authenticated using (true);
create policy "Publik baca katalog materi" on public.materi_pendalaman for select to anon using (true);
create policy "Siswa baca materi" on public.materi_pendalaman for select to authenticated using (true);
create policy "Video beranda bisa dibaca semua" on public.video_beranda for select to anon, authenticated using (true);
create policy "Semua baca latihan soal" on public.latihan_soal for select to public using (true);

-- Soal: hanya user login dengan level cukup, paket harus aktif
create policy "Soal bisa dibaca semua" on public.soal for select to authenticated
  using (exists (select 1 from public.paket_to p where p.id = soal.paket_id and p.status = 'aktif'
    and (select osngeo_private.membership_level()) >= osngeo_private.content_rank(p.akses, p.is_premium)));
create policy "Semua baca soal pendalaman" on public.soal_pendalaman for select to authenticated
  using (exists (select 1 from public.paket_pendalaman p where p.id = soal_pendalaman.paket_id and p.status = 'aktif'
    and (select osngeo_private.membership_level()) >= osngeo_private.content_rank(p.akses, p.is_premium)));

-- Modul & video
create policy "Semua baca modul" on public.modul_materi for select to anon, authenticated
  using (aktif is not false and coalesce(akses, 'gratis') = 'gratis' and is_premium is not true);
create policy "Platinum baca modul" on public.modul_materi for select to authenticated
  using (aktif is not false and (select osngeo_private.membership_level()) = 3);
create policy "Baca video sesuai paket" on public.video_pembelajaran for select to authenticated
  using (aktif is not false and osngeo_private.video_rank(id, youtube_id, kode, judul) <= (select osngeo_private.membership_level()));
create policy "Semua lihat video segera tayang" on public.video_pembelajaran for select to anon, authenticated
  using (youtube_id is null);
create policy "Tamu baca video contoh" on public.video_pembelajaran for select to anon
  using (aktif is not false and osngeo_private.video_rank(id, youtube_id, kode, judul) = 0);
create policy "Anggota baca grup sesuai akses" on public.grup_whatsapp for select to authenticated
  using ((aktif and link is not null and osngeo_private.access_rank(akses_min) <= (select osngeo_private.membership_level()))
    or (select osngeo_private.is_admin()));

-- Data milik siswa sendiri
create policy "Pengguna baca profil sendiri" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "User lihat hasil sendiri" on public.hasil_to for select to public using (auth.uid() = user_id);
create policy "User simpan hasil sendiri" on public.hasil_to for insert to public with check (auth.uid() = user_id);
create policy "User lihat hasil pendalaman sendiri" on public.hasil_pendalaman for select to public using (auth.uid() = user_id);
create policy "User simpan hasil pendalaman" on public.hasil_pendalaman for insert to public with check (auth.uid() = user_id);
create policy "User lihat hasil sendiri" on public.hasil_latihan for select to public using (auth.uid() = user_id);
create policy "User simpan hasil" on public.hasil_latihan for insert to public with check (auth.uid() = user_id);
create policy "Siswa kelola progres tryout sendiri" on public.progres_tryout for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Siswa kelola soal salah sendiri" on public.soal_salah for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Siswa kelola soal pendalaman salah sendiri" on public.soal_pendalaman_salah for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Siswa baca drill sendiri" on public.drill_harian for select to authenticated using (user_id = (select auth.uid()));
create policy "Siswa simpan drill sendiri" on public.drill_harian for insert to authenticated
  with check (user_id = (select auth.uid()) and osngeo_private.drill_terbuka(tanggal));
create policy "Siswa perbarui drill sendiri" on public.drill_harian for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()) and osngeo_private.drill_terbuka(tanggal));
create policy "Pengguna baca pembayaran sendiri" on public.pembayaran_midtrans for select to authenticated using (user_id = (select auth.uid()));
create policy "User lihat transaksi sendiri" on public.transaksi for select to authenticated using (user_id = (select auth.uid()));
create policy "User lihat akses sendiri" on public.user_akses for select to public using (auth.uid() = user_id);
-- Catatan: pembayaran_tamu sengaja TANPA policy -> hanya service_role (edge function).
-- Pembayaran tidak bisa ditulis dari browser; semua lewat edge function midtrans-payment.

-- Guru (Paket Kelas)
create policy "Guru baca kelas sendiri" on public.kelas for select to authenticated
  using (guru_id = (select auth.uid()) or (select osngeo_private.is_admin()));
create policy "Guru dan siswa baca anggota kelas" on public.kelas_anggota for select to authenticated
  using (user_id = (select auth.uid()) or (select osngeo_private.is_admin()) or (select osngeo_private.is_guru_of(kelas_anggota.user_id)));
create policy "Guru baca profil siswa kelas" on public.profiles for select to authenticated using ((select osngeo_private.is_guru_of(profiles.id)));
create policy "Guru baca hasil tryout siswa kelas" on public.hasil_to for select to authenticated using ((select osngeo_private.is_guru_of(hasil_to.user_id)));
create policy "Guru baca hasil pendalaman siswa kelas" on public.hasil_pendalaman for select to authenticated using ((select osngeo_private.is_guru_of(hasil_pendalaman.user_id)));

-- Admin
create policy "Admin baca semua profil" on public.profiles for select to authenticated using ((select osngeo_private.is_admin()));
create policy "Admin edit profil siswa" on public.profiles for update to authenticated
  using ((select osngeo_private.is_admin())) with check ((select osngeo_private.is_admin()));
create policy "Admin baca semua hasil" on public.hasil_to for select to public
  using (exists (select 1 from public.profiles where profiles.id = auth.uid() and profiles.role = 'admin'));
create policy "Admin baca pembayaran Midtrans" on public.pembayaran_midtrans for select to authenticated using ((select osngeo_private.is_admin()));
create policy "Admin tambah video beranda" on public.video_beranda for insert to authenticated with check ((select osngeo_private.is_admin()));
create policy "Admin edit video beranda" on public.video_beranda for update to authenticated
  using ((select osngeo_private.is_admin())) with check ((select osngeo_private.is_admin()));
create policy "Admin kelola jenis soal" on public.jenis_soal for all to public
  using ((select role from public.profiles where id = auth.uid()) = 'admin');
create policy "Admin kelola latihan soal" on public.latihan_soal for all to public
  using ((select role from public.profiles where id = auth.uid()) = 'admin');
create policy "Admin kelola akses" on public.user_akses for all to public
  using ((select role from public.profiles where id = auth.uid()) = 'admin');
-- "Admin kelola ..." (for all to authenticated, using/with check is_admin()) pada tabel:
do $$ declare t text; begin
  foreach t in array array['banner','grup_whatsapp','materi_pendalaman','modul_materi','paket_membership',
    'paket_pendalaman','paket_to','pengumuman','soal','soal_pendalaman','topik_materi','transaksi','video_pembelajaran'] loop
    execute format('create policy %I on public.%I for all to authenticated using ((select osngeo_private.is_admin())) with check ((select osngeo_private.is_admin()))',
      'Admin kelola ' || t, t);
  end loop;
end $$;

-- ============ STORAGE ============
-- soal-images  : publik, gambar soal. Upload/ubah hanya admin.
-- modul-halaman: privat, halaman modul (webp, maks 2 MB). Hanya platinum/admin,
--                dan hanya untuk folder milik modul_materi yang aktif & berakses platinum.
insert into storage.buckets (id, name, public) values ('soal-images', 'soal-images', true) on conflict do nothing;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('modul-halaman', 'modul-halaman', false, 2097152, array['image/webp']) on conflict do nothing;

create policy "Allow public read soal images" on storage.objects for select to public using (bucket_id = 'soal-images');
create policy "Allow public upload soal images" on storage.objects for insert to authenticated
  with check (bucket_id = 'soal-images' and (select osngeo_private.is_admin()));
create policy "Allow public update soal images" on storage.objects for update to authenticated
  using (bucket_id = 'soal-images' and (select osngeo_private.is_admin()))
  with check (bucket_id = 'soal-images' and (select osngeo_private.is_admin()));
create policy "Platinum membaca halaman modul" on storage.objects for select to authenticated
  using (bucket_id = 'modul-halaman'
    and (storage.allow_only_operation('object.get_authenticated')
      or (storage.allow_only_operation('object.get_authenticated_info') and current_setting('request.method', true) = 'GET'
        and (split_part(current_setting('request.path', true), '?', 1) = '/object/info/modul-halaman/' || name
          or split_part(current_setting('request.path', true), '?', 1) = '/object/info/authenticated/modul-halaman/' || name)))
    and ((select osngeo_private.membership_level()) = 3 or (select osngeo_private.is_admin()))
    and exists (select 1 from public.modul_materi m
      where m.folder_halaman = (storage.foldername(objects.name))[1] and m.aktif is true and m.akses = 'platinum'));

-- ============ HAK EKSEKUSI FUNGSI ============
-- anon + authenticated : statistik_beranda, record_site_visit, video_rank, access_rank, content_rank
-- authenticated saja   : catat_jawaban_*, drill_*, peringkat_tryout, papan_peringkat, ringkasan_materi,
--                        katalog_video, update_my_profile, guru_*, clear_my_initial_password,
--                        admin_follow_up, admin_web_statistics (dicek is_admin di dalam)
-- service_role saja    : midtrans_* (lihat 03_fungsi_pembayaran.sql)
