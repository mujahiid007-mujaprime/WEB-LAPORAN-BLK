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
