-- Allow Google Drive videos next to YouTube. Both live in the existing `youtube_id` column:
--   YouTube: the 11-character video ID       e.g. UAPce7ywdeI
--   Drive:   'drive:' + the Drive file ID    e.g. drive:1AbCdEfGhIjKlMnOpQrStUvWxYz012345
-- Keeping one column means the video_pembelajaran RLS rules stay correct as they are:
-- a row without a link (youtube_id is null) is still the only kind listed as "segera tayang".
alter table public.video_beranda drop constraint video_beranda_youtube_id_check;
alter table public.video_beranda add constraint video_beranda_youtube_id_check
  check (youtube_id ~ '^([A-Za-z0-9_-]{11}|drive:[A-Za-z0-9_-]{25,80})$');

alter table public.video_pembelajaran add constraint video_pembelajaran_video_link_check
  check (youtube_id is null or youtube_id ~ '^([A-Za-z0-9_-]{11}|drive:[A-Za-z0-9_-]{25,80})$') not valid;

comment on column public.video_beranda.youtube_id is 'YouTube video ID, or drive:<Google Drive file ID>';
comment on column public.video_pembelajaran.youtube_id is 'YouTube video ID, or drive:<Google Drive file ID>; null = segera tayang';

notify pgrst, 'reload schema';
