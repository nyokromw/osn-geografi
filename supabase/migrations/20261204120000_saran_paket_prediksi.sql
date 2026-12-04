-- Saran paket (Des 2026):
--  * Prediksi 2027: Pemula 1, Premium 3, Platinum 5 (kumulatif). Sebelumnya paket 37 = pemula, 38 = platinum.
--  * Aktifkan 4 paket OSN-K latihan Platinum yang sudah lengkap soalnya (id 22-25): Platinum 24 OSN-K.
--  * Rapikan teks fitur paket (video tetap terbuka untuk semua akun, jadi tidak ditulis di paket berbayar).
update public.paket_to set akses = 'premium', level = 'premium', is_premium = true where id in (37, 38) and kategori = 'prediksi';
update public.paket_to set status = 'aktif', aktif = true where id in (22, 23, 24, 25) and akses = 'platinum';

update public.paket_membership set fitur = to_jsonb(E'9 paket tryout dengan pembahasan (5 OSN-K, 3 OSN-P, 1 Prediksi 2027)\n13 paket pendalaman materi (1 per bab)\nBerlaku 1 tahun, sekali bayar'::text) where id = 13;
update public.paket_membership set fitur = to_jsonb(E'25 paket tryout dengan pembahasan (12 OSN-K, 10 OSN-P, 3 Prediksi 2027)\n26 paket pendalaman materi (2 per bab)\nBerlaku 1 tahun, sekali bayar'::text) where id in (8, 9);
update public.paket_membership set fitur = to_jsonb(E'Semua 39 paket tryout dengan pembahasan (24 OSN-K, 10 OSN-P, 5 Prediksi 2027)\nSemua 78 paket pendalaman materi\n13 modul belajar lengkap\nBerlaku 1 tahun, sekali bayar'::text) where id in (10, 11);
update public.paket_membership set fitur = to_jsonb(E'1 akun guru + 10 akun siswa, langsung jadi setelah pembayaran\nAkses Platinum untuk semua akun selama 1 tahun\nSemua 39 tryout & prediksi, 78 pendalaman materi, dan 13 modul\nDashboard guru: kartu login siswa & pantau nilai tiap siswa'::text) where id = 12;
