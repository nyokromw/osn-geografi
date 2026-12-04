-- "Simpan & lanjutkan nanti" for tryouts (latihan & prediksi): answers, position and remaining time
-- are stored per user + package, so a student can stop and resume on any device. The timer only
-- runs while the tryout is open. The row is deleted when the tryout is submitted.
create table public.progres_tryout (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  paket_id integer not null references public.paket_to (id) on delete cascade,
  jawaban jsonb not null default '{}'::jsonb check (jsonb_typeof(jawaban) = 'object'),
  nomor integer not null default 0 check (nomor between 0 and 1000),
  sisa_detik integer not null check (sisa_detik between 0 and 86400),
  updated_at timestamptz not null default now(),
  primary key (user_id, paket_id)
);

alter table public.progres_tryout enable row level security;
revoke all on table public.progres_tryout from public, anon, authenticated;
grant select, insert, update, delete on table public.progres_tryout to authenticated;

create policy "Siswa kelola progres tryout sendiri" on public.progres_tryout
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
