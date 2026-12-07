-- Amanzi Africa Credit Intelligence & Risk Rating
-- Phase 1 schema migration (PREPARED ONLY; do not run on production without approval)
-- Target: existing Supabase project ycerajvpuvhesmoigmms
-- Existing dependency: public.clients(id), private.is_admin()

begin;

create schema if not exists private;

create table if not exists private.risk_model_versions (
  id uuid primary key default gen_random_uuid(),
  model_key text not null,
  version text not null,
  status text not null default 'draft'
    check (status in ('draft','testing','approved','retired')),
  effective_from date,
  effective_to date,
  methodology jsonb not null default '{}'::jsonb,
  validation_notes text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (model_key, version)
);

create table if not exists private.risk_assessments (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete restrict,
  assessment_type text not null
    check (assessment_type in ('business_intelligence','debt_transaction')),
  status text not null default 'draft'
    check (status in ('draft','evidence_gathering','analysis','pending_review','approved','returned_for_clarification','closed')),
  model_version_id uuid references private.risk_model_versions(id) on delete restrict,
  score numeric(5,2) check (score between 0 and 100),
  grade text check (grade in ('A','B','C','D','E','F')),
  integrity_override boolean not null default false,
  override_status text not null default 'none'
    check (override_status in ('none','pending_review','confirmed','not_substantiated','remediated')),
  evidence_coverage numeric(5,2) check (evidence_coverage between 0 and 100),
  executive_summary text,
  limitations text,
  prepared_by uuid references auth.users(id) on delete set null,
  reviewed_by uuid references auth.users(id) on delete set null,
  approved_by uuid references auth.users(id) on delete set null,
  prepared_at timestamptz,
  reviewed_at timestamptz,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists risk_assessments_client_created_idx
  on private.risk_assessments(client_id, created_at desc);
create index if not exists risk_assessments_status_idx
  on private.risk_assessments(status, assessment_type);

create table if not exists private.risk_score_components (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references private.risk_assessments(id) on delete cascade,
  dimension_key text not null,
  dimension_label text not null,
  weight numeric(5,2) not null check (weight between 0 and 100),
  raw_score numeric(5,2) check (raw_score between 0 and 100),
  weighted_score numeric(6,3) check (weighted_score between 0 and 100),
  rationale text,
  evidence_coverage numeric(5,2) check (evidence_coverage between 0 and 100),
  created_at timestamptz not null default now(),
  unique (assessment_id, dimension_key)
);

create table if not exists private.risk_findings (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references private.risk_assessments(id) on delete cascade,
  category text not null,
  severity text not null default 'informational'
    check (severity in ('informational','low','moderate','high','critical')),
  finding_status text not null default 'open'
    check (finding_status in ('open','under_review','clarification_requested','substantiated','not_substantiated','resolved')),
  evidence_class text not null
    check (evidence_class in ('verified_fact','corroborated_indicator','analytical_inference','unverified_lead')),
  confidence text not null default 'low'
    check (confidence in ('low','medium','high')),
  finding_title text not null,
  finding_detail text not null,
  source_name text,
  source_reference text,
  source_type text,
  observed_at timestamptz,
  retrieved_at timestamptz not null default now(),
  reviewer_disposition text,
  reviewer_id uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists risk_findings_assessment_idx
  on private.risk_findings(assessment_id, severity, finding_status);

create table if not exists private.risk_external_signals (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients(id) on delete set null,
  sector_key text,
  geography text,
  signal_category text not null,
  signal_title text not null,
  signal_summary text not null,
  source_name text not null,
  source_url text,
  source_class text not null
    check (source_class in ('official','licensed','client_authorised','credible_publication','market_observation','unverified')),
  confidence text not null default 'low'
    check (confidence in ('low','medium','high')),
  corroboration_status text not null default 'uncorroborated'
    check (corroboration_status in ('uncorroborated','partially_corroborated','corroborated','disputed')),
  observed_at timestamptz,
  published_at timestamptz,
  retrieved_at timestamptz not null default now(),
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists risk_external_signals_sector_date_idx
  on private.risk_external_signals(sector_key, geography, published_at desc);

create table if not exists private.financing_opportunity_profiles (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete restrict,
  business_assessment_id uuid not null references private.risk_assessments(id) on delete restrict,
  transaction_assessment_id uuid not null references private.risk_assessments(id) on delete restrict,
  status text not null default 'draft'
    check (status in ('draft','pending_approval','approved','shared','revoked','expired')),
  sanitised_payload jsonb not null default '{}'::jsonb,
  client_authorisation_reference text,
  client_authorised_at timestamptz,
  approved_by uuid references auth.users(id) on delete set null,
  approved_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  check (business_assessment_id <> transaction_assessment_id)
);

create table if not exists private.risk_audit_events (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  client_id uuid references public.clients(id) on delete set null,
  assessment_id uuid references private.risk_assessments(id) on delete set null,
  event_type text not null,
  event_detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists risk_audit_events_client_date_idx
  on private.risk_audit_events(client_id, created_at desc);

-- Internal data must not be directly readable through the public client API.
-- Preserve existing private-schema function access (including private.is_admin()).
-- Internal table privileges remain revoked below; backend access will be mediated
-- by separately reviewed server-side functions.
revoke all on all tables in schema private from anon, authenticated;
revoke all on all sequences in schema private from anon, authenticated;

alter table private.risk_model_versions enable row level security;
alter table private.risk_assessments enable row level security;
alter table private.risk_score_components enable row level security;
alter table private.risk_findings enable row level security;
alter table private.risk_external_signals enable row level security;
alter table private.financing_opportunity_profiles enable row level security;
alter table private.risk_audit_events enable row level security;

-- Defence in depth: policies remain restrictive even if table privileges are
-- deliberately granted in a future, separately reviewed implementation.
drop policy if exists "Admins only risk model versions" on private.risk_model_versions;
create policy "Admins only risk model versions" on private.risk_model_versions
  for all to authenticated using (private.is_admin()) with check (private.is_admin());
drop policy if exists "Admins only risk assessments" on private.risk_assessments;
create policy "Admins only risk assessments" on private.risk_assessments
  for all to authenticated using (private.is_admin()) with check (private.is_admin());
drop policy if exists "Admins only risk score components" on private.risk_score_components;
create policy "Admins only risk score components" on private.risk_score_components
  for all to authenticated using (private.is_admin()) with check (private.is_admin());
drop policy if exists "Admins only risk findings" on private.risk_findings;
create policy "Admins only risk findings" on private.risk_findings
  for all to authenticated using (private.is_admin()) with check (private.is_admin());
drop policy if exists "Admins only risk external signals" on private.risk_external_signals;
create policy "Admins only risk external signals" on private.risk_external_signals
  for all to authenticated using (private.is_admin()) with check (private.is_admin());
drop policy if exists "Admins only financing opportunity profiles" on private.financing_opportunity_profiles;
create policy "Admins only financing opportunity profiles" on private.financing_opportunity_profiles
  for all to authenticated using (private.is_admin()) with check (private.is_admin());
drop policy if exists "Admins only risk audit events" on private.risk_audit_events;
create policy "Admins only risk audit events" on private.risk_audit_events
  for all to authenticated using (private.is_admin()) with check (private.is_admin());

commit;
