-- Kumpulan Dokumen Laporan BLK Meulaboh by Mujahidin
-- Jalankan seluruh file ini sekali di Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'staff' check (role in ('admin','staff')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name','Pengguna BLK'), 'staff')
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create table if not exists public.annual_settings (
  year integer primary key,
  dipa_number text,
  dipa_date date,
  institution_name text not null default 'BLK Meulaboh Kabupaten Aceh Barat',
  notes text,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

create table if not exists public.training_programs (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  vocational_field text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.monthly_reports (
  id uuid primary key default gen_random_uuid(),
  year integer not null,
  month integer not null check (month between 1 and 12),
  title text not null,
  notes text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (year, month)
);

create table if not exists public.report_trainings (
  id uuid primary key default gen_random_uuid(),
  monthly_report_id uuid not null references public.monthly_reports(id) on delete cascade,
  program_id uuid references public.training_programs(id),
  program_name text not null,
  vocational_field text,
  training_start_date date,
  training_end_date date,
  training_hours integer,
  training_days integer,
  participant_count integer not null default 0,
  instructor_name text,
  dudi_name text,
  dudi_company text,
  soft_skill_name text,
  sk_instructor_number text,
  sk_dudi_number text,
  sk_soft_skill_number text,
  sk_organizer_number text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.document_catalog (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  group_name text not null,
  sort_order integer not null,
  created_at timestamptz not null default now()
);

create table if not exists public.report_documents (
  id uuid primary key default gen_random_uuid(),
  report_training_id uuid not null references public.report_trainings(id) on delete cascade,
  catalog_id uuid not null references public.document_catalog(id),
  status text not null default 'belum_ditentukan' check (status in ('belum_ditentukan','dibuat_di_website','file_digital','fisik_tersedia','tidak_ada')),
  page_number text,
  document_number text,
  note text,
  storage_path text,
  updated_at timestamptz not null default now(),
  unique (report_training_id, catalog_id)
);

create table if not exists public.participants (
  id uuid primary key default gen_random_uuid(),
  report_training_id uuid not null references public.report_trainings(id) on delete cascade,
  sequence_number integer,
  full_name text not null,
  gender text,
  identity_number text,
  address text,
  phone text,
  notes text,
  created_at timestamptz not null default now()
);

insert into public.training_programs (name) values
  ('Digital Marketing'),
  ('Menjahit Pakaian Sesuai Style'),
  ('Menjahit Pakaian Wanita Dewasa'),
  ('Pembuatan Roti dan Kue I'),
  ('Pembuatan Roti dan Kue II'),
  ('Peracikan Minuman Kopi I'),
  ('Peracikan Minuman Kopi II'),
  ('Teknisi AC Residensial'),
  ('Penata Rambut Junior')
on conflict (name) do nothing;

insert into public.document_catalog (slug,title,group_name,sort_order) values
  ('daftar-isi','Daftar Isi','LAPORAN UTAMA',1),
  ('kata-pengantar','Kata Pengantar','LAPORAN UTAMA',2),
  ('latar-belakang','A. LATAR BELAKANG','LAPORAN UTAMA',3),
  ('maksud-tujuan','B. MAKSUD DAN TUJUAN','LAPORAN UTAMA',4),
  ('dasar-pelaksanaan','C. DASAR PELAKSANAAN','LAPORAN UTAMA',5),
  ('sk-pengelola-satker','D. SK PENGELOLA SATKER','LAPORAN UTAMA',6),
  ('persiapan','A. PERSIAPAN','LAPORAN UTAMA',7),
  ('pelaksanaan','B. PELAKSANAAN','LAPORAN UTAMA',8),
  ('bab-iii-penutup','BAB III PENUTUP','LAPORAN UTAMA',9),
  ('brosur-informasi-pbk','BROSUR INFORMASI PELATIHAN BERBASIS KOMPETENSI','LAMPIRAN',10),
  ('sk-tim-rekrutmen','SK PENETAPAN/PENGANGKATAN TIM REKRUTMEN','LAMPIRAN',11),
  ('jadwal-rekrutmen','JADWAL REKRUTMEN CALON PESERTA PBK','LAMPIRAN',12),
  ('daftar-hadir-rekrutmen','DAFTAR HADIR REKRUTMEN','LAMPIRAN',13),
  ('formulir-tes-tertulis','FORMULIR HASIL TES TERTULIS','LAMPIRAN',14),
  ('formulir-wawancara','FORMULIR HASIL WAWANCARA','LAMPIRAN',15),
  ('laporan-rekrutmen','LAPORAN REKRUTMEN','LAMPIRAN',16),
  ('pengumuman-lulus-peserta','PENGUMUMAN LULUS PESERTA PELATIHAN BERBASIS KOMPETENSI','LAMPIRAN',17),
  ('daftar-nominatif-peserta','DAFTAR NOMINATIF PESERTA','LAMPIRAN',18),
  ('sk-instruktur','SK INSTRUKTUR/TENAGA PENGAJAR','LAMPIRAN',19),
  ('sk-dudi','SK DUDI','LAMPIRAN',20),
  ('sk-soft-skill','SK SOFT SKILL','LAMPIRAN',21),
  ('sk-penyelenggaraan','SK PENYELENGGARAAN PBK NON BOARDING','LAMPIRAN',22),
  ('sertifikat-persyaratan-instruktur','SERTIFIKAT INSTRUKTUR DAN PERSYARATAN INSTRUKTUR','LAMPIRAN',23),
  ('jadwal-pelatihan','JADWAL PELATIHAN BERBASIS KOMPETENSI','LAMPIRAN',24),
  ('surat-undangan-dudi','SURAT UNDANGAN DUDI','LAMPIRAN',25),
  ('surat-balasan-dudi','SURAT BALASAN DUDI','LAMPIRAN',26),
  ('surat-undangan-soft-skill','SURAT UNDANGAN SOFT SKILL','LAMPIRAN',27),
  ('surat-balasan-soft-skill','SURAT BALASAN SOFT SKILL','LAMPIRAN',28),
  ('materi-dudi','MATERI DUDI','LAMPIRAN',29),
  ('materi-soft-skill','MATERI SOFT SKILL','LAMPIRAN',30),
  ('kurikulum','KURIKULUM','LAMPIRAN',31),
  ('daftar-hadir-instruktur-dudi-soft-skill','DAFTAR HADIR INSTRUKTUR, DUDI DAN SOFT SKILL','LAMPIRAN',32),
  ('daftar-hadir-peserta','DAFTAR HADIR PESERTA','LAMPIRAN',33),
  ('tanda-terima-konsumsi','TANDA TERIMA KONSUMSI PESERTA','LAMPIRAN',34),
  ('bon-permintaan-bahan','BON PERMINTAAN BAHAN PELATIHAN PBK','LAMPIRAN',35),
  ('daftar-pemakaian-bahan','DAFTAR PEMAKAIAN BAHAN PBK','LAMPIRAN',36),
  ('tanda-terima-modul','TANDA TERIMA MODUL','LAMPIRAN',37),
  ('tanda-terima-pakaian-kerja','TANDA TERIMA PAKAIAN KERJA','LAMPIRAN',38),
  ('tanda-terima-uang-transport','TANDA TERIMA UANG TRANSPORT','LAMPIRAN',39),
  ('sertifikat-peserta','SERTIFIKAT PESERTA DARI BLK MEULABOH','LAMPIRAN',40)
on conflict (slug) do update set title=excluded.title, group_name=excluded.group_name, sort_order=excluded.sort_order;

-- RLS: semua pengguna yang berhasil login berada dalam ruang kerja BLK yang sama.
-- Jangan aktifkan pendaftaran publik. Buat akun staf dari Supabase Dashboard.
alter table public.profiles enable row level security;
alter table public.annual_settings enable row level security;
alter table public.training_programs enable row level security;
alter table public.monthly_reports enable row level security;
alter table public.report_trainings enable row level security;
alter table public.document_catalog enable row level security;
alter table public.report_documents enable row level security;
alter table public.participants enable row level security;

drop policy if exists "profile read own" on public.profiles;
create policy "profile read own" on public.profiles for select to authenticated using (id = auth.uid());
-- Profil hanya dapat dibaca oleh pemilik akun. Perubahan role dilakukan administrator melalui SQL Editor.

-- Data laporan BLK bersifat satu workspace: semua akun terautentikasi dapat mengelolanya.
-- Jika nanti diperlukan pemisahan hak admin/staf yang lebih ketat, kebijakan ini dapat diperinci.
do $$ declare t text; begin
  foreach t in array array['annual_settings','training_programs','monthly_reports','report_trainings','report_documents','participants'] loop
    execute format('drop policy if exists %I on public.%I', 'authenticated full access '||t, t);
    execute format('create policy %I on public.%I for all to authenticated using (true) with check (true)', 'authenticated full access '||t, t);
  end loop;
end $$;
drop policy if exists "catalog read authenticated" on public.document_catalog;
create policy "catalog read authenticated" on public.document_catalog for select to authenticated using (true);

insert into storage.buckets (id, name, public)
values ('blk-report-files','blk-report-files',false)
on conflict (id) do nothing;

drop policy if exists "authenticated read BLK files" on storage.objects;
create policy "authenticated read BLK files" on storage.objects for select to authenticated using (bucket_id = 'blk-report-files');
drop policy if exists "authenticated upload BLK files" on storage.objects;
create policy "authenticated upload BLK files" on storage.objects for insert to authenticated with check (bucket_id = 'blk-report-files');
drop policy if exists "authenticated update BLK files" on storage.objects;
create policy "authenticated update BLK files" on storage.objects for update to authenticated using (bucket_id = 'blk-report-files') with check (bucket_id = 'blk-report-files');
drop policy if exists "authenticated delete BLK files" on storage.objects;
create policy "authenticated delete BLK files" on storage.objects for delete to authenticated using (bucket_id = 'blk-report-files');

-- Setelah akun pertama dibuat melalui Authentication > Users, jadikan admin dengan query:
-- update public.profiles set role='admin' where id=(select id from auth.users where email='EMAIL_LOGIN_ANDA');


-- Hak akses Data API: hanya pengguna yang sudah login.
grant usage on schema public to authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on
  public.annual_settings,
  public.training_programs,
  public.monthly_reports,
  public.report_trainings,
  public.report_documents,
  public.participants
  to authenticated;
grant select on public.document_catalog to authenticated;

-- Storage bucket privat untuk berkas lampiran laporan.
-- Kebijakan hanya mengizinkan pengguna yang sudah login.
drop policy if exists "authenticated read BLK files" on storage.objects;
create policy "authenticated read BLK files"
  on storage.objects for select to authenticated
  using (bucket_id = 'blk-report-files');
drop policy if exists "authenticated upload BLK files" on storage.objects;
create policy "authenticated upload BLK files"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'blk-report-files');
drop policy if exists "authenticated update BLK files" on storage.objects;
create policy "authenticated update BLK files"
  on storage.objects for update to authenticated
  using (bucket_id = 'blk-report-files')
  with check (bucket_id = 'blk-report-files');
drop policy if exists "authenticated delete BLK files" on storage.objects;
create policy "authenticated delete BLK files"
  on storage.objects for delete to authenticated
  using (bucket_id = 'blk-report-files');

-- Pada project aktif, bucket dibuat dengan SQL:
insert into storage.buckets (id, name, public)
values ('blk-report-files','blk-report-files',false)
on conflict (id) do nothing;

-- Document Studio (added after the initial report workspace)
-- Run supabase/migrations/20261206_document_studio.sql to add these tables.
-- Document Studio migration for BLK Meulaboh
-- All personal participant data remains behind authenticated-only RLS.

create table if not exists public.nominative_documents (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'Daftar Nominatif Peserta',
  batch text not null default '1',
  program_name text not null,
  vocational_field text,
  year integer not null,
  document_date date,
  signatory_name text,
  signatory_nip text,
  created_by uuid references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.nominative_participants (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.nominative_documents(id) on delete cascade,
  sequence_number integer not null,
  full_name text not null default '',
  identity_number text,
  birthplace text,
  birth_date date,
  gender text,
  education text,
  address text,
  phone text,
  email text,
  created_at timestamptz not null default now(),
  unique(document_id, sequence_number)
);

create table if not exists public.document_records (
  id uuid primary key default gen_random_uuid(),
  document_slug text not null,
  title text not null,
  program_name text,
  year integer,
  batch text,
  document_date date,
  payload jsonb not null default '{}'::jsonb,
  created_by uuid references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.blk_signatories (
  id uuid primary key default gen_random_uuid(),
  display_name text not null,
  position text not null default 'Kepala UPTD - BLK Meulaboh',
  nip text,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.nominative_documents enable row level security;
alter table public.nominative_participants enable row level security;
alter table public.document_records enable row level security;
alter table public.blk_signatories enable row level security;

drop policy if exists "authenticated full access nominative_documents" on public.nominative_documents;
create policy "authenticated full access nominative_documents" on public.nominative_documents
  for all to authenticated using (true) with check (true);

drop policy if exists "authenticated full access nominative_participants" on public.nominative_participants;
create policy "authenticated full access nominative_participants" on public.nominative_participants
  for all to authenticated using (true) with check (true);

drop policy if exists "authenticated full access document_records" on public.document_records;
create policy "authenticated full access document_records" on public.document_records
  for all to authenticated using (true) with check (true);

drop policy if exists "authenticated full access blk_signatories" on public.blk_signatories;
create policy "authenticated full access blk_signatories" on public.blk_signatories
  for all to authenticated using (true) with check (true);

grant usage on schema public to authenticated;
grant select, insert, update, delete on
  public.nominative_documents,
  public.nominative_participants,
  public.document_records,
  public.blk_signatories
  to authenticated;

create index if not exists nominative_documents_created_at_idx
  on public.nominative_documents(created_at desc);
create index if not exists nominative_participants_document_id_idx
  on public.nominative_participants(document_id);
create index if not exists document_records_slug_created_at_idx
  on public.document_records(document_slug, created_at desc);
