-- Pemula: Rp10.000 -> Rp19.000 per tahun (isi paket tidak berubah). Pesanan lama tetap memakai nominalnya sendiri.
update public.paket_membership set harga = 19000 where id = 13 and akses = 'pemula';
