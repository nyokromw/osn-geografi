-- Public, aggregate-only numbers for the landing page (social proof). No row-level data leaves the database.
create function public.statistik_beranda()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'siswa', (select count(*) from public.profiles),
    'tryout_selesai', (select count(*) from public.hasil_to),
    'jawaban', (select coalesce(sum(total_soal), 0) from public.hasil_to)
      + (select coalesce(sum(total_soal), 0) from public.hasil_pendalaman),
    'soal', (select count(*) from public.soal) + (select count(*) from public.soal_pendalaman)
  );
$$;
revoke execute on function public.statistik_beranda() from public;
grant execute on function public.statistik_beranda() to anon, authenticated;
