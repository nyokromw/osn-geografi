-- Karusel beranda: 10 contoh video dari video pembelajaran (1 Iklim, sisanya acak dari bab lain).
alter table public.video_beranda drop constraint video_beranda_posisi_check;
alter table public.video_beranda add constraint video_beranda_posisi_check check (posisi between 1 and 10);
delete from public.video_beranda;
insert into public.video_beranda (posisi, judul, youtube_id, thumbnail_url)
select x.posisi, v.judul, v.youtube_id, null
from (values (1, 8), (2, 15), (3, 22), (4, 29), (5, 16), (6, 115), (7, 106), (8, 26), (9, 17), (10, 110)) as x(posisi, video_id)
join public.video_pembelajaran v on v.id = x.video_id;
