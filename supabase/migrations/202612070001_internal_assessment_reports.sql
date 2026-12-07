-- Amanzi Africa: confidential internal assessment reports
-- Apply only after review in the intended Supabase environment.
-- This migration deliberately stores reports in a non-exposed schema.
create schema if not exists private;

revoke all on schema private from public, anon, authenticated;
grant usage on schema private to service_role;

create table if not exists private.internal_assessments (
  id uuid primary key default gen_random_uuid(),
  report_reference text not null unique,
  client_id uuid not null references public.clients(id) on delete restrict,
  enquiry_id uuid references public.public_enquiries(id) on delete set null,
  assessment_type text not null check (assessment_type in ('business_intelligence','debt_transaction_risk')),
  assessment_status text not null default 'draft' check (assessment_status in ('draft','reviewed','finalised','superseded')),
  overall_score numeric(5,2) check (overall_score between 0 and 100),
  overall_rating text check (overall_rating in ('A','B','C','D','E','F')),
  risk_band text check (risk_band in ('low','moderate','elevated','high','critical','not_assessed')),
  risk_flags jsonb not null default '[]'::jsonb check (jsonb_typeof(risk_flags) = 'array'),
  evidence_gaps jsonb not null default '[]'::jsonb check (jsonb_typeof(evidence_gaps) = 'array'),
  recommendations jsonb not null default '[]'::jsonb check (jsonb_typeof(recommendations) = 'array'),
  report_data jsonb not null default '{}'::jsonb check (jsonb_typeof(report_data) = 'object'),
  assessor_id uuid not null references auth.users(id) on delete restrict,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint internal_assessment_review_consistency check (
    (assessment_status not in ('reviewed','finalised')) or reviewed_at is not null
  )
);

create index if not exists internal_assessments_client_created_idx
  on private.internal_assessments(client_id, created_at desc);
create index if not exists internal_assessments_type_status_idx
  on private.internal_assessments(assessment_type, assessment_status, created_at desc);
create index if not exists internal_assessments_flags_gin
  on private.internal_assessments using gin(risk_flags);

create table if not exists private.internal_assessment_audit_log (
  id bigint generated always as identity primary key,
  assessment_id uuid references private.internal_assessments(id) on delete restrict,
  actor_id uuid not null references auth.users(id) on delete restrict,
  action text not null check (action in ('created','updated','reviewed','finalised','viewed','exported')),
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default now()
);

create index if not exists internal_assessment_audit_assessment_idx
  on private.internal_assessment_audit_log(assessment_id, created_at desc);

alter table private.internal_assessments enable row level security;
alter table private.internal_assessment_audit_log enable row level security;

revoke all on private.internal_assessments from public, anon, authenticated;
revoke all on private.internal_assessment_audit_log from public, anon, authenticated;
grant select, insert, update on private.internal_assessments to service_role;
grant select, insert on private.internal_assessment_audit_log to service_role;
grant usage, select on sequence private.internal_assessment_audit_log_id_seq to service_role;

comment on schema private is 'Non-API schema for confidential Amanzi Africa internal workflows.';
comment on table private.internal_assessments is 'Confidential internal-only business intelligence and debt/transaction risk reports. Access exclusively through authenticated administrator Edge Function.';
comment on table private.internal_assessment_audit_log is 'Append-only audit trail for access and changes to confidential internal assessment reports.';
