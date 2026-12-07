-- DRAFT ONLY: Amanzi Africa confidential internal assessment schema.
-- Review and apply as a formally generated Supabase migration after staging validation.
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
 risk_flags jsonb not null default '[]'::jsonb check (jsonb_typeof(risk_flags)='array'),
 evidence_gaps jsonb not null default '[]'::jsonb check (jsonb_typeof(evidence_gaps)='array'),
 recommendations jsonb not null default '[]'::jsonb check (jsonb_typeof(recommendations)='array'),
 report_data jsonb not null default '{}'::jsonb check (jsonb_typeof(report_data)='object'),
 assessor_id uuid not null references auth.users(id) on delete restrict,
 reviewed_by uuid references auth.users(id) on delete set null,
 reviewed_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check (assessment_status not in ('reviewed','finalised') or reviewed_at is not null)
);
create index if not exists internal_assessments_client_created_idx on private.internal_assessments(client_id,created_at desc);
create index if not exists internal_assessments_type_status_idx on private.internal_assessments(assessment_type,assessment_status,created_at desc);
create index if not exists internal_assessments_flags_gin on private.internal_assessments using gin(risk_flags);

create table if not exists private.internal_assessment_audit_log (
 id bigint generated always as identity primary key,
 assessment_id uuid references private.internal_assessments(id) on delete restrict,
 actor_id uuid not null references auth.users(id) on delete restrict,
 action text not null check (action in ('created','updated','reviewed','finalised','viewed','exported')),
 metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata)='object'),
 created_at timestamptz not null default now()
);
create index if not exists internal_assessment_audit_assessment_idx on private.internal_assessment_audit_log(assessment_id,created_at desc);

alter table private.internal_assessments enable row level security;
alter table private.internal_assessment_audit_log enable row level security;
revoke all on private.internal_assessments from public,anon,authenticated;
revoke all on private.internal_assessment_audit_log from public,anon,authenticated;
grant select,insert,update on private.internal_assessments to service_role;
grant select,insert on private.internal_assessment_audit_log to service_role;
grant usage,select on sequence private.internal_assessment_audit_log_id_seq to service_role;

comment on schema private is 'Non-API schema for confidential Amanzi Africa internal workflows.';
comment on table private.internal_assessments is 'Confidential internal-only BI and debt/transaction risk reports; access through authenticated administrator Edge Function only.';
comment on table private.internal_assessment_audit_log is 'Append-only audit trail for confidential internal assessment access and changes.';


-- Privileged RPC boundary: functions are callable only by an authenticated admin.
-- SECURITY DEFINER is intentionally used only here to bridge the non-exposed schema.
-- Every function performs an explicit auth.uid() + server-controlled profiles.role check.
create or replace function public.admin_create_internal_assessment(
 p_report_reference text,
 p_client_id uuid,
 p_enquiry_id uuid,
 p_assessment_type text,
 p_overall_score numeric,
 p_overall_rating text,
 p_risk_band text,
 p_risk_flags jsonb,
 p_evidence_gaps jsonb,
 p_recommendations jsonb,
 p_report_data jsonb
) returns uuid
language plpgsql
security definer
set search_path = ''
as $fn$
declare new_id uuid;
begin
 if auth.uid() is null or not exists (
   select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
 ) then
   raise exception 'Administrator access required' using errcode = '42501';
 end if;
 insert into private.internal_assessments (
   report_reference,client_id,enquiry_id,assessment_type,overall_score,overall_rating,
   risk_band,risk_flags,evidence_gaps,recommendations,report_data,assessor_id
 ) values (
   p_report_reference,p_client_id,p_enquiry_id,p_assessment_type,p_overall_score,p_overall_rating,
   p_risk_band,coalesce(p_risk_flags,'[]'::jsonb),coalesce(p_evidence_gaps,'[]'::jsonb),
   coalesce(p_recommendations,'[]'::jsonb),coalesce(p_report_data,'{}'::jsonb),auth.uid()
 ) returning id into new_id;
 insert into private.internal_assessment_audit_log(assessment_id,actor_id,action)
 values(new_id,auth.uid(),'created');
 return new_id;
end;
$fn$;

create or replace function public.admin_list_internal_assessments(
 p_client_id uuid default null,
 p_assessment_type text default null
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $fn$
declare result jsonb;
begin
 if auth.uid() is null or not exists (
   select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
 ) then
   raise exception 'Administrator access required' using errcode = '42501';
 end if;
 select coalesce(jsonb_agg(to_jsonb(a) order by a.created_at desc),'[]'::jsonb)
 into result
 from private.internal_assessments a
 where (p_client_id is null or a.client_id = p_client_id)
   and (p_assessment_type is null or a.assessment_type = p_assessment_type);
 return result;
end;
$fn$;

create or replace function public.admin_get_internal_assessment(p_assessment_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $fn$
declare result jsonb;
begin
 if auth.uid() is null or not exists (
   select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
 ) then
   raise exception 'Administrator access required' using errcode = '42501';
 end if;
 select to_jsonb(a) into result from private.internal_assessments a where a.id=p_assessment_id;
 if result is not null then
   insert into private.internal_assessment_audit_log(assessment_id,actor_id,action)
   values(p_assessment_id,auth.uid(),'viewed');
 end if;
 return result;
end;
$fn$;

create or replace function public.admin_update_internal_assessment(
 p_assessment_id uuid,
 p_assessment_status text,
 p_overall_score numeric,
 p_overall_rating text,
 p_risk_band text,
 p_risk_flags jsonb,
 p_evidence_gaps jsonb,
 p_recommendations jsonb,
 p_report_data jsonb
) returns boolean
language plpgsql
security definer
set search_path = ''
as $fn$
declare affected integer;
begin
 if auth.uid() is null or not exists (
   select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
 ) then
   raise exception 'Administrator access required' using errcode = '42501';
 end if;
 update private.internal_assessments
 set assessment_status=p_assessment_status,
     overall_score=p_overall_score,
     overall_rating=p_overall_rating,
     risk_band=p_risk_band,
     risk_flags=coalesce(p_risk_flags,'[]'::jsonb),
     evidence_gaps=coalesce(p_evidence_gaps,'[]'::jsonb),
     recommendations=coalesce(p_recommendations,'[]'::jsonb),
     report_data=coalesce(p_report_data,'{}'::jsonb),
     updated_at=now(),
     reviewed_by=case when p_assessment_status in ('reviewed','finalised') then auth.uid() else reviewed_by end,
     reviewed_at=case when p_assessment_status in ('reviewed','finalised') then now() else reviewed_at end
 where id=p_assessment_id
   and ((p_assessment_status='reviewed' and assessment_status in ('draft','reviewed'))
     or (p_assessment_status='draft' and assessment_status='draft')
     or (p_assessment_status='finalised' and assessment_status='reviewed'));
 get diagnostics affected = row_count;
 if affected=1 then
   insert into private.internal_assessment_audit_log(assessment_id,actor_id,action)
   values(p_assessment_id,auth.uid(),case when p_assessment_status='finalised' then 'finalised' when p_assessment_status='reviewed' then 'reviewed' else 'updated' end);
 end if;
 return affected=1;
end;
$fn$;

revoke all on function public.admin_create_internal_assessment(text,uuid,uuid,text,numeric,text,text,jsonb,jsonb,jsonb,jsonb) from public,anon;
revoke all on function public.admin_list_internal_assessments(uuid,text) from public,anon;
revoke all on function public.admin_get_internal_assessment(uuid) from public,anon;
revoke all on function public.admin_update_internal_assessment(uuid,text,numeric,text,text,jsonb,jsonb,jsonb,jsonb) from public,anon;
grant execute on function public.admin_create_internal_assessment(text,uuid,uuid,text,numeric,text,text,jsonb,jsonb,jsonb,jsonb) to authenticated;
grant execute on function public.admin_list_internal_assessments(uuid,text) to authenticated;
grant execute on function public.admin_get_internal_assessment(uuid) to authenticated;
grant execute on function public.admin_update_internal_assessment(uuid,text,numeric,text,text,jsonb,jsonb,jsonb,jsonb) to authenticated;


create or replace function public.admin_record_internal_assessment_export(p_assessment_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $fn$
begin
 if auth.uid() is null or not exists (
   select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
 ) then
   raise exception 'Administrator access required' using errcode = '42501';
 end if;
 insert into private.internal_assessment_audit_log(assessment_id,actor_id,action)
 select a.id,auth.uid(),'exported' from private.internal_assessments a where a.id=p_assessment_id;
 return found;
end;
$fn$;
revoke all on function public.admin_record_internal_assessment_export(uuid) from public,anon;
grant execute on function public.admin_record_internal_assessment_export(uuid) to authenticated;
