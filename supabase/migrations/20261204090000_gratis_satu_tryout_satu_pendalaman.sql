-- Akun Gratis: hanya 1 paket tryout latihan + 1 paket pendalaman materi.
-- Paket gratis lain dipindah ke level Pemula, jadi isi Pemula/Premium/Platinum tidak berubah.
-- Sebelum migrasi (untuk revert): paket_to 3, 26, 27, 36 dan paket_pendalaman 4-15
-- berakses 'gratis' (level 'gratis', is_premium false; nama pendalaman "Soal Pendalaman Materi Gratis · …").

update public.paket_to
set akses = 'pemula', level = 'premium', is_premium = false
where id in (3, 26, 27, 36) and akses = 'gratis';

update public.paket_pendalaman
set akses = 'pemula', is_premium = false,
    nama = replace(nama, 'Soal Pendalaman Materi Gratis', 'Soal Pendalaman Materi Pemula')
where id between 4 and 15 and akses = 'gratis';

update public.paket_membership
set fitur = to_jsonb(E'1 paket tryout latihan OSN-K dengan pembahasan\n1 paket pendalaman materi (10 soal dengan pembahasan)\nSemua video pembelajaran\nGrafik kemajuan belajar'::text)
where id = 7 and akses = 'gratis';
