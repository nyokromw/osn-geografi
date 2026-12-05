-- Daily drill draws from tryout (latihan) AND pendalaman packages the caller can open.
-- Both tables' RLS already ranks packages by membership, so a security-invoker function only ever sees
-- the caller's class: gratis -> free tryouts + free pendalaman, pemula -> up to pemula, and so on.
-- Prediksi tryouts are left out so their questions stay fresh for the real attempt.

create table public.soal_pendalaman_salah (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  soal_id integer not null references public.soal_pendalaman (id) on delete cascade,
  salah_kali integer not null default 1,
  benar_beruntun integer not null default 0,
  jatuh_tempo date not null default (current_date + 1),
  updated_at timestamptz not null default now(),
  primary key (user_id, soal_id)
);
create index soal_pendalaman_salah_due_idx on public.soal_pendalaman_salah (user_id, jatuh_tempo);
alter table public.soal_pendalaman_salah enable row level security;
revoke all on table public.soal_pendalaman_salah from public, anon, authenticated;
grant select, insert, update, delete on table public.soal_pendalaman_salah to authenticated;
create policy "Siswa kelola soal pendalaman salah sendiri" on public.soal_pendalaman_salah for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Random mix: sources alternate (row_number per source), so each contributes about half;
-- when one runs short the other fills the rest.
create function public.drill_soal_campur(p_n integer, p_kecuali_to integer[] default '{}', p_kecuali_pendalaman integer[] default '{}')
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
  from semua order by urut, random() limit (select v from n);
$$;
revoke execute on function public.drill_soal_campur(integer, integer[], integer[]) from public, anon;
grant execute on function public.drill_soal_campur(integer, integer[], integer[]) to authenticated;

-- Same spaced repetition as catat_jawaban_soal, for pendalaman questions.
create function public.catat_jawaban_pendalaman(p_benar integer[], p_salah integer[])
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if (select auth.uid()) is null then raise exception 'Silakan masuk terlebih dahulu.'; end if;
  insert into public.soal_pendalaman_salah (soal_id)
    select distinct unnest(coalesce(p_salah, '{}'))
    on conflict (user_id, soal_id) do update
      set salah_kali = public.soal_pendalaman_salah.salah_kali + 1, benar_beruntun = 0,
          jatuh_tempo = current_date + 1, updated_at = now();
  update public.soal_pendalaman_salah set benar_beruntun = benar_beruntun + 1, jatuh_tempo = current_date + 3, updated_at = now()
    where user_id = (select auth.uid()) and soal_id = any (coalesce(p_benar, '{}'));
  delete from public.soal_pendalaman_salah where user_id = (select auth.uid()) and benar_beruntun >= 2;
end;
$$;
revoke execute on function public.catat_jawaban_pendalaman(integer[], integer[]) from public, anon;
grant execute on function public.catat_jawaban_pendalaman(integer[], integer[]) to authenticated;
