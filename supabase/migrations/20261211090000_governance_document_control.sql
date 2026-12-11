-- Amanzi Africa governance document control register.
-- Private storage is service-role only; no client-facing policies are created here.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'governance-controlled-documents',
  'governance-controlled-documents',
  false,
  10485760,
  array['application/pdf']::text[]
)
on conflict (id) do update
set public = false,
    file_size_limit = 10485760,
    allowed_mime_types = array['application/pdf']::text[];

create table if not exists public.governance_document_register (
  id uuid primary key default gen_random_uuid(),
  controlled_reference text not null,
  document_reference text not null,
  artifact_type text not null check (artifact_type in (
    'executed_standard',
    'standard_completion_certificate',
    'executed_addendum',
    'addendum_completion_certificate'
  )),
  envelope_id uuid not null,
  document_id text not null,
  file_name text not null,
  storage_bucket text not null default 'governance-controlled-documents',
  storage_path text not null unique,
  sha256 text not null check (sha256 ~ '^[a-f0-9]{64}$'),
  size_bytes bigint not null check (size_bytes > 0),
  page_count integer,
  docusign_status text not null check (docusign_status = 'completed'),
  executed_at timestamptz,
  filed_at timestamptz not null default now(),
  filed_by uuid not null references auth.users(id),
  unique (envelope_id, document_id)
);

alter table public.governance_document_register enable row level security;

revoke all on table public.governance_document_register from anon, authenticated;
grant all on table public.governance_document_register to service_role;

comment on table public.governance_document_register is
  'Controlled register for executed Amanzi governance documents. Access through authorised server-side service only; no client policies.';
comment on column public.governance_document_register.sha256 is
  'SHA-256 checksum of the exact PDF bytes stored in the private governance bucket.';
