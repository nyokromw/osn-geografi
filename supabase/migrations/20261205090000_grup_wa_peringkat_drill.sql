-- ------------------------------------------------------------------ WhatsApp groups per access level
create table public.grup_whatsapp (
  id serial primary key,
  nama text not null check (char_length(btrim(nama)) between 2 and 80),
  deskripsi text check (char_length(deskripsi) <= 200),
  link text check (link is null or link ~ '^https://(chat\.whatsapp\.com/[A-Za-z0-9]{10,40}|whatsapp\.com/channel/[A-Za-z0-9]{10,40})$'),
  akses_min text not null default 'gratis' check (akses_min in ('gratis', 'pemula', 'premium', 'platinum')),
  aktif boolean not null default true,
  urutan integer not null default 0
);
alter table public.grup_whatsapp enable row level security;
revoke all on table public.grup_whatsapp from public, anon, authenticated;
grant select, insert, update, delete on table public.grup_whatsapp to authenticated;
grant usage on sequence public.grup_whatsapp_id_seq to authenticated;
-- Links are shown only to accounts whose (unexpired) access reaches the group's level.
create policy "Anggota baca grup sesuai akses" on public.grup_whatsapp for select to authenticated
  using ((aktif and link is not null and osngeo_private.access_rank(akses_min) <= (select osngeo_private.membership_level()))
         or (select osngeo_private.is_admin()));
create policy "Admin kelola grup" on public.grup_whatsapp for all to authenticated
  using ((select osngeo_private.is_admin())) with check ((select osngeo_private.is_admin()));

insert into public.grup_whatsapp (nama, deskripsi, link, akses_min, aktif, urutan) values
  ('Grup Belajar OSNGEO.id', 'Info tryout & Prediksi terbaru, tips belajar, dan diskusi bersama peserta lain.',
   'https://chat.whatsapp.com/DIhKk2jnYFF60NeZPRupEL', 'gratis', true, 1),
  ('Grup Diskusi Premium & Platinum', 'Tanya jawab soal dan pembahasan mingguan bersama tim OSNGEO.id.', null, 'premium', false, 2);

-- ------------------------------------------------------------------ ranking after a tryout
-- Aggregate only: the caller's rank among everyone's best score on one package. No names leak.
create function public.peringkat_tryout(p_paket integer)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with best as (
    select user_id, max(total_poin) as skor
    from public.hasil_to
    where paket_id = p_paket and total_poin is not null
    group by user_id
  ), me as (select skor from best where user_id = (select auth.uid()))
  select case when (select skor from me) is null then null else jsonb_build_object(
    'peringkat', (select count(*) + 1 from best where skor > (select skor from me)),
    'peserta', (select count(*) from best),
    'skor', (select skor from me),
    'rata_rata', (select round(avg(skor)) from best),
    'tertinggi', (select max(skor) from best)
  ) end;
$$;
revoke execute on function public.peringkat_tryout(integer) from public, anon;
grant execute on function public.peringkat_tryout(integer) to authenticated;

-- ------------------------------------------------------------------ mistake bank + daily drill
create table public.soal_salah (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  soal_id integer not null references public.soal (id) on delete cascade,
  salah_kali integer not null default 1,
  benar_beruntun integer not null default 0,
  jatuh_tempo date not null default (current_date + 1),
  updated_at timestamptz not null default now(),
  primary key (user_id, soal_id)
);
create index soal_salah_due_idx on public.soal_salah (user_id, jatuh_tempo);
alter table public.soal_salah enable row level security;
revoke all on table public.soal_salah from public, anon, authenticated;
grant select, insert, update, delete on table public.soal_salah to authenticated;
create policy "Siswa kelola soal salah sendiri" on public.soal_salah for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create table public.drill_harian (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  tanggal date not null default current_date,
  benar integer not null check (benar >= 0),
  total integer not null check (total > 0 and total <= 50),
  created_at timestamptz not null default now(),
  primary key (user_id, tanggal)
);
alter table public.drill_harian enable row level security;
revoke all on table public.drill_harian from public, anon, authenticated;
grant select, insert, update on table public.drill_harian to authenticated;
create policy "Siswa kelola drill sendiri" on public.drill_harian for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Random tryout questions the caller may open (soal RLS applies: security invoker).
create function public.drill_soal_acak(p_n integer, p_kecuali integer[] default '{}')
returns setof public.soal
language sql
volatile
security invoker
set search_path = ''
as $$
  select s.* from public.soal s
  join public.paket_to p on p.id = s.paket_id
  where p.status = 'aktif' and not (s.id = any (coalesce(p_kecuali, '{}')))
  order by random()
  limit least(greatest(coalesce(p_n, 10), 1), 20);
$$;
revoke execute on function public.drill_soal_acak(integer, integer[]) from public, anon;
grant execute on function public.drill_soal_acak(integer, integer[]) to authenticated;

-- Spaced repetition: wrong -> due tomorrow; right -> due in 3 days, then mastered (removed) after 2 in a row.
create function public.catat_jawaban_soal(p_benar integer[], p_salah integer[])
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if (select auth.uid()) is null then raise exception 'Silakan masuk terlebih dahulu.'; end if;
  insert into public.soal_salah (soal_id)
    select distinct unnest(coalesce(p_salah, '{}'))
    on conflict (user_id, soal_id) do update
      set salah_kali = public.soal_salah.salah_kali + 1, benar_beruntun = 0,
          jatuh_tempo = current_date + 1, updated_at = now();
  update public.soal_salah set benar_beruntun = benar_beruntun + 1, jatuh_tempo = current_date + 3, updated_at = now()
    where user_id = (select auth.uid()) and soal_id = any (coalesce(p_benar, '{}'));
  delete from public.soal_salah where user_id = (select auth.uid()) and benar_beruntun >= 2;
end;
$$;
revoke execute on function public.catat_jawaban_soal(integer[], integer[]) from public, anon;
grant execute on function public.catat_jawaban_soal(integer[], integer[]) to authenticated;

-- ------------------------------------------------------------------ admin follow-up list (reminders)
create function public.admin_follow_up()
returns table (segmen text, user_id uuid, nama text, email text, nomor_hp text, detail text, waktu timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (select osngeo_private.is_admin()) then raise exception 'Hanya admin.'; end if;
  return query
  (select 'pembayaran'::text, p.id, p.nama, p.email, p.nomor_hp,
          o.nama_paket || ' · Rp' || o.nominal::text || ' · ' || o.status, o.created_at
   from public.pembayaran_midtrans o join public.profiles p on p.id = o.user_id
   where o.environment = 'production' and o.status in ('created', 'pending', 'expired', 'failed')
     and o.created_at > now() - interval '30 days'
     and not exists (select 1 from public.pembayaran_midtrans x where x.user_id = o.user_id and x.status = 'paid' and x.created_at >= o.created_at)
     and o.created_at = (select max(y.created_at) from public.pembayaran_midtrans y where y.user_id = o.user_id and y.environment = 'production')
   order by o.created_at desc limit 200)
  union all
  (select 'tersimpan'::text, p.id, p.nama, p.email, p.nomor_hp,
          t.nama || ' · ' || (select count(*) from jsonb_object_keys(g.jawaban))::text || ' soal dijawab', g.updated_at
   from public.progres_tryout g join public.profiles p on p.id = g.user_id join public.paket_to t on t.id = g.paket_id
   where g.updated_at < now() - interval '2 days'
   order by g.updated_at desc limit 200)
  union all
  (select 'belum_mulai'::text, p.id, p.nama, p.email, p.nomor_hp, 'Daftar, belum mengerjakan soal', (p.created_at at time zone 'UTC')
   from public.profiles p
   where p.username is null and p.role is distinct from 'admin' and p.created_at > timezone('UTC', now()) - interval '90 days'
     and not exists (select 1 from public.hasil_to h where h.user_id = p.id)
     and not exists (select 1 from public.hasil_pendalaman h where h.user_id = p.id)
   order by p.created_at desc limit 200);
end;
$$;
revoke execute on function public.admin_follow_up() from public, anon;
grant execute on function public.admin_follow_up() to authenticated;
