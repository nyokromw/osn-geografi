-- Free accounts get a 3-day daily-drill trial; paid plans (and admins) drill every day.
-- Enforced in the database as well as the app: the drill question RPCs return nothing and
-- drill_harian refuses a 4th day once a free account has drilled on 3 days.

-- How many days the caller has drilled, not counting p_kecuali (the day being saved).
-- Security definer so the drill_harian policy can count rows without querying itself.
create function osngeo_private.drill_hari_lain(p_kecuali date default null)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer from public.drill_harian
  where user_id = (select auth.uid()) and tanggal is distinct from p_kecuali;
$$;
revoke execute on function osngeo_private.drill_hari_lain(date) from public, anon;
grant execute on function osngeo_private.drill_hari_lain(date) to authenticated;

-- May the caller drill (on p_tanggal)? Paid or admin: always. Free: fewer than 3 other drill days.
create function osngeo_private.drill_terbuka(p_tanggal date default null)
returns boolean
language sql
stable
set search_path = ''
as $$
  select (select osngeo_private.is_admin())
      or (select osngeo_private.membership_level()) > 0
      or osngeo_private.drill_hari_lain(p_tanggal) < 3;
$$;
revoke execute on function osngeo_private.drill_terbuka(date) from public, anon;
grant execute on function osngeo_private.drill_terbuka(date) to authenticated;

-- drill_harian: reading stays open to the owner; writing a day needs the drill to be open for that day.
drop policy "Siswa kelola drill sendiri" on public.drill_harian;
create policy "Siswa baca drill sendiri" on public.drill_harian for select to authenticated
  using (user_id = (select auth.uid()));
create policy "Siswa simpan drill sendiri" on public.drill_harian for insert to authenticated
  with check (user_id = (select auth.uid()) and osngeo_private.drill_terbuka(tanggal));
create policy "Siswa perbarui drill sendiri" on public.drill_harian for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and osngeo_private.drill_terbuka(tanggal));

-- Question RPCs: no questions once a free trial is used up.
create or replace function public.drill_soal_campur(p_n integer, p_kecuali_to integer[] default '{}', p_kecuali_pendalaman integer[] default '{}')
returns table (sumber text, id integer, pertanyaan text, gambar_url text,
  pilihan_a text, pilihan_b text, pilihan_c text, pilihan_d text, pilihan_e text, jawaban_benar text, pembahasan text)
language sql
volatile
security invoker
set search_path = ''
as $$
  with n as (select least(greatest(coalesce(p_n, 10), 1), 20) as v),
  t as (
    select 'to'::text as sumber, s.id, s.pertanyaan, s.gambar_url, s.pilihan_a, s.pilihan_b, s.pilihan_c, s.pilihan_d, s.pilihan_e,
           s.jawaban_benar, s.pembahasan
    from public.soal s join public.paket_to p on p.id = s.paket_id
    where p.status = 'aktif' and coalesce(p.kategori, 'latihan') <> 'prediksi'
      and not (s.id = any (coalesce(p_kecuali_to, '{}')))
    order by random() limit (select v from n)
  ),
  d as (
    select 'pendalaman'::text, s.id, s.pertanyaan, s.gambar_url, s.pilihan_a, s.pilihan_b, s.pilihan_c, s.pilihan_d, s.pilihan_e,
           s.jawaban_benar, s.pembahasan
    from public.soal_pendalaman s join public.paket_pendalaman p on p.id = s.paket_id
    where p.status = 'aktif' and not (s.id = any (coalesce(p_kecuali_pendalaman, '{}')))
    order by random() limit (select v from n)
  ),
  semua as (select x.*, row_number() over (partition by x.sumber order by random()) as urut from (select * from t union all select * from d) x)
  select sumber, id, pertanyaan, gambar_url, pilihan_a, pilihan_b, pilihan_c, pilihan_d, pilihan_e, jawaban_benar, pembahasan
  from semua
  where (select osngeo_private.drill_terbuka((timezone('Asia/Jakarta', now()))::date))
  order by urut, random() limit (select v from n);
$$;

create or replace function public.drill_soal_acak(p_n integer, p_kecuali integer[] default '{}')
returns setof public.soal
language sql
volatile
security invoker
set search_path = ''
as $$
  select s.* from public.soal s
  join public.paket_to p on p.id = s.paket_id
  where p.status = 'aktif' and not (s.id = any (coalesce(p_kecuali, '{}')))
    and (select osngeo_private.drill_terbuka((timezone('Asia/Jakarta', now()))::date))
  order by random()
  limit least(greatest(coalesce(p_n, 10), 1), 20);
$$;
