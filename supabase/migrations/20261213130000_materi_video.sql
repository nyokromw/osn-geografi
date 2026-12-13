-- Link each materi to the learning videos (video_pembelajaran) that explain it, so a student who gets
-- questions wrong can watch the concept right from the materi card. Video access still follows the
-- video_pembelajaran RLS policies; a linked video that is not yet published (no YouTube link) is hidden.
alter table public.materi_pendalaman add column video_ids integer[] not null default '{}';

update public.materi_pendalaman m set video_ids = v.ids
from (values
  -- Bab 1 Iklim
  (1, 1, array[8, 92]), (1, 2, array[9]), (1, 3, array[88, 89, 10, 91, 90]), (1, 4, array[97, 12]),
  (1, 5, array[86, 87]), (1, 6, array[93, 94, 95, 96]), (1, 7, array[11]), (1, 8, array[103, 104]),
  (1, 9, array[98, 99]), (1, 10, array[100]), (1, 11, array[101]), (1, 12, array[102]),
  -- Bab 2 Kebencanaan
  (2, 1, array[14]), (2, 2, array[108]), (2, 3, array[108]), (2, 4, array[15, 16]), (2, 5, array[18]),
  (2, 6, array[106]), (2, 7, array[107]), (2, 8, array[109]), (2, 9, array[17]), (2, 10, array[111]),
  (2, 11, array[110]), (2, 13, array[13]),
  -- Bab 3 Sumber daya
  (3, 1, array[19, 112]), (3, 2, array[20, 115]), (3, 3, array[21, 115]), (3, 4, array[22]), (3, 5, array[116]),
  (3, 6, array[116]), (3, 7, array[23]), (3, 8, array[113]), (3, 9, array[23]), (3, 10, array[117]),
  (3, 11, array[114]),
  -- Bab 4 Lingkungan (videos still in production; they appear once a YouTube link is set)
  (4, 1, array[26, 120, 121]), (4, 2, array[25, 27]), (4, 3, array[29]), (4, 4, array[28]), (4, 5, array[118]),
  (4, 6, array[122]), (4, 7, array[122]), (4, 8, array[123]), (4, 9, array[30]), (4, 10, array[123]),
  (4, 11, array[119, 29])
) as v(topik_id, urutan, ids)
where m.topik_id = v.topik_id and m.urutan = v.urutan;
