-- CR-012 local synthetic permission regression harness.
-- Runs only in an ephemeral GitHub Actions PostgreSQL service. Never connects to Supabase.
\set ON_ERROR_STOP on

DO $cr$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN CREATE ROLE anon NOLOGIN; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN CREATE ROLE authenticated NOLOGIN; END IF;
END $cr$;

CREATE SCHEMA auth;
CREATE SCHEMA private;

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY,
  role text NOT NULL DEFAULT 'client'
);
CREATE TABLE public.clients (
  id uuid PRIMARY KEY,
  user_id uuid,
  client_status text
);
CREATE TABLE public.engagements (
  id uuid PRIMARY KEY,
  client_id uuid NOT NULL,
  currency text
);
CREATE TABLE public.payment_schedule (
  id uuid PRIMARY KEY,
  engagement_id uuid NOT NULL,
  installment_number integer NOT NULL,
  amount numeric NOT NULL,
  due_date date,
  payment_status text DEFAULT 'pending',
  UNIQUE (engagement_id, installment_number)
);
CREATE SEQUENCE public.invoice_number_seq;
CREATE TABLE public.invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number text NOT NULL UNIQUE,
  payment_schedule_id uuid NOT NULL UNIQUE,
  engagement_id uuid NOT NULL,
  client_id uuid NOT NULL,
  amount numeric NOT NULL,
  currency text NOT NULL DEFAULT 'KES',
  issue_date date NOT NULL DEFAULT current_date,
  due_date date,
  invoice_status text NOT NULL DEFAULT 'issued',
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE FUNCTION auth.uid()
RETURNS uuid
LANGUAGE sql
STABLE
AS $$
  SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
$$;

-- Mirrors the current private.is_admin() definition captured read-only from the
-- connected project: SECURITY DEFINER, empty search_path, profile-role check.
CREATE FUNCTION private.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = (SELECT auth.uid()) AND role = 'admin'
  );
$$;

-- Synthetic table/row fixture only. IDs are fixed synthetic values.
INSERT INTO public.profiles (id, role) VALUES
 ('11111111-1111-1111-1111-111111111111', 'admin'),
 ('22222222-2222-2222-2222-222222222222', 'client');
INSERT INTO public.engagements (id, client_id, currency) VALUES
 ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  'cccccccc-cccc-cccc-cccc-cccccccccccc', 'KES');
INSERT INTO public.payment_schedule
 (id, engagement_id, installment_number, amount, due_date, payment_status)
VALUES
 ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 1, 25000, DATE '2027-01-31', 'pending');

-- Function body is copied from the current read-only production definition.
-- No production object is created, altered, or called by this harness.
CREATE OR REPLACE FUNCTION public.admin_create_invoice(p_payment_schedule_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'private'
AS $function$
DECLARE
  v_payment public.payment_schedule%rowtype;
  v_engagement public.engagements%rowtype;
  v_invoice public.invoices%rowtype;
BEGIN
  IF NOT coalesce(private.is_admin(), false) THEN
    RAISE EXCEPTION 'Administrator permission is required.';
  END IF;

  SELECT * INTO v_payment
  FROM public.payment_schedule
  WHERE id = p_payment_schedule_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'The selected payment instalment was not found.';
  END IF;

  SELECT * INTO v_engagement
  FROM public.engagements
  WHERE id = v_payment.engagement_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'The related engagement was not found.';
  END IF;

  IF v_payment.payment_status = 'waived' THEN
    RAISE EXCEPTION 'An invoice cannot be issued for a waived instalment.';
  END IF;

  SELECT * INTO v_invoice
  FROM public.invoices
  WHERE payment_schedule_id = p_payment_schedule_id;

  IF FOUND THEN
    RETURN jsonb_build_object('success', true, 'existing', true,
      'invoice_id', v_invoice.id, 'invoice_number', v_invoice.invoice_number);
  END IF;

  INSERT INTO public.invoices (
    invoice_number, payment_schedule_id, engagement_id, client_id,
    amount, currency, issue_date, due_date, invoice_status, created_by
  ) VALUES (
    'AA-INV-' || to_char(current_date, 'YYYYMM') || '-' ||
      lpad(nextval('public.invoice_number_seq')::text, 5, '0'),
    v_payment.id, v_engagement.id, v_engagement.client_id,
    v_payment.amount, upper(coalesce(v_engagement.currency, 'KES')),
    current_date, v_payment.due_date,
    CASE WHEN v_payment.payment_status = 'paid' THEN 'paid' ELSE 'issued' END,
    auth.uid()
  )
  RETURNING * INTO v_invoice;

  RETURN jsonb_build_object('success', true, 'existing', false,
    'invoice_id', v_invoice.id, 'invoice_number', v_invoice.invoice_number);
END;
$function$;

GRANT EXECUTE ON FUNCTION public.admin_create_invoice(uuid) TO authenticated;

-- Local RLS fixture for S10: mirrors the admin/client SELECT shape observed
-- in pg_policies. Only synthetic data is used.
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_schedule ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.invoices, public.payment_schedule, public.clients, public.engagements TO authenticated;
CREATE POLICY "Admins and linked clients can view invoices"
ON public.invoices FOR SELECT TO authenticated
USING (
  coalesce(private.is_admin(), false)
  OR EXISTS (
    SELECT 1 FROM public.clients c
    WHERE c.id = invoices.client_id AND c.user_id = auth.uid()
  )
);
CREATE POLICY "Clients view own payment records"
ON public.payment_schedule FOR SELECT TO authenticated
USING (
  (SELECT private.is_admin())
  OR EXISTS (
    SELECT 1
    FROM public.engagements e
    JOIN public.clients c ON c.id = e.client_id
    WHERE e.id = payment_schedule.engagement_id
      AND c.user_id = (SELECT auth.uid())
      AND c.client_status IS DISTINCT FROM 'inactive'
  )
);

-- S01: anonymous can reach the baseline function via PUBLIC EXECUTE, but the
-- database-side administrator predicate denies the operation.
SET ROLE anon;
SET request.jwt.claim.sub = '';
DO $cr$
DECLARE denied boolean := false;
BEGIN
  BEGIN
    PERFORM public.admin_create_invoice('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa');
  EXCEPTION WHEN SQLSTATE 'P0001' THEN denied := true;
  END;
  IF NOT denied THEN RAISE EXCEPTION 'S01 failed: anonymous call was not denied by the admin predicate'; END IF;
END $cr$;
RESET ROLE;

-- S02: authenticated non-admin is also denied by the internal predicate.
SET ROLE authenticated;
SET request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
DO $cr$
DECLARE denied boolean := false;
BEGIN
  BEGIN
    PERFORM public.admin_create_invoice('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa');
  EXCEPTION WHEN SQLSTATE 'P0001' THEN denied := true;
  END;
  IF NOT denied THEN RAISE EXCEPTION 'S02 failed: non-admin call was not denied'; END IF;
END $cr$;
RESET ROLE;

-- S03: authenticated admin creates one synthetic invoice.
SET ROLE authenticated;
SET request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
DO $cr$
DECLARE result jsonb;
BEGIN
  result := public.admin_create_invoice('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa');
  IF result->>'success' <> 'true' OR result->>'existing' <> 'false' THEN
    RAISE EXCEPTION 'S03 failed: first admin call did not create the invoice';
  END IF;
END $cr$;

-- S04: repeated admin call returns the existing invoice, without duplication.
DO $cr$
DECLARE result jsonb;
BEGIN
  result := public.admin_create_invoice('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa');
  IF result->>'success' <> 'true' OR result->>'existing' <> 'true' THEN
    RAISE EXCEPTION 'S04 failed: repeated admin call did not return existing invoice';
  END IF;
END $cr$;
RESET ROLE;

DO $cr$
BEGIN
  IF (SELECT count(*) FROM public.invoices) <> 1 THEN
    RAISE EXCEPTION 'Baseline idempotency failed: expected exactly one invoice';
  END IF;
  IF NOT has_function_privilege('anon', 'public.admin_create_invoice(uuid)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Baseline PUBLIC execution was not present for anon';
  END IF;
  IF NOT has_function_privilege('authenticated', 'public.admin_create_invoice(uuid)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Authenticated execution was not present at baseline';
  END IF;
END $cr$;

-- S05: test-only ACL change: revoke PUBLIC and anon, retain authenticated.
REVOKE EXECUTE ON FUNCTION public.admin_create_invoice(uuid) FROM PUBLIC, anon;

DO $cr$
BEGIN
  IF has_function_privilege('anon', 'public.admin_create_invoice(uuid)', 'EXECUTE') THEN
    RAISE EXCEPTION 'S05 failed: anon still has EXECUTE after revoke';
  END IF;
  IF NOT has_function_privilege('authenticated', 'public.admin_create_invoice(uuid)', 'EXECUTE') THEN
    RAISE EXCEPTION 'S05 failed: authenticated EXECUTE was not retained';
  END IF;
END $cr$;

-- S05: anonymous invocation is now rejected at the privilege boundary.
SET ROLE anon;
SET request.jwt.claim.sub = '';
DO $cr$
DECLARE denied boolean := false;
BEGIN
  BEGIN
    PERFORM public.admin_create_invoice('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa');
  EXCEPTION WHEN SQLSTATE '42501' THEN denied := true;
  END;
  IF NOT denied THEN RAISE EXCEPTION 'S05 failed: anonymous RPC was not permission-denied'; END IF;
END $cr$;
RESET ROLE;

-- S06: authenticated non-admin still reaches the function and is denied inside.
SET ROLE authenticated;
SET request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
DO $cr$
DECLARE denied boolean := false;
BEGIN
  BEGIN
    PERFORM public.admin_create_invoice('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa');
  EXCEPTION WHEN SQLSTATE 'P0001' THEN denied := true;
  END;
  IF NOT denied THEN RAISE EXCEPTION 'S06 failed: authenticated non-admin was not denied'; END IF;
END $cr$;

-- S07/S08: authenticated admin still succeeds and repeat remains idempotent.
SET request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
DO $cr$
DECLARE result jsonb;
BEGIN
  result := public.admin_create_invoice('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa');
  IF result->>'success' <> 'true' OR result->>'existing' <> 'true' THEN
    RAISE EXCEPTION 'S07 failed: existing admin portal flow no longer succeeds';
  END IF;
  result := public.admin_create_invoice('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa');
  IF result->>'existing' <> 'true' THEN
    RAISE EXCEPTION 'S08 failed: retry did not remain idempotent';
  END IF;
END $cr$;

-- S10: the synthetic admin portal role can read invoices and payment schedules;
-- an authenticated non-admin without a linked client record sees neither row.
SET ROLE authenticated;
SET request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
DO $cr$
DECLARE invoice_rows integer; schedule_rows integer;
BEGIN
  SELECT count(*) INTO invoice_rows FROM public.invoices;
  SELECT count(*) INTO schedule_rows FROM public.payment_schedule;
  IF invoice_rows <> 1 OR schedule_rows <> 1 THEN
    RAISE EXCEPTION 'S10 failed: admin portal read visibility is not preserved';
  END IF;
END $cr$;
RESET ROLE;

SET ROLE authenticated;
SET request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
DO $cr$
DECLARE invoice_rows integer; schedule_rows integer;
BEGIN
  SELECT count(*) INTO invoice_rows FROM public.invoices;
  SELECT count(*) INTO schedule_rows FROM public.payment_schedule;
  IF invoice_rows <> 0 OR schedule_rows <> 0 THEN
    RAISE EXCEPTION 'S10 failed: unlinked non-admin unexpectedly sees protected rows';
  END IF;
END $cr$;
RESET ROLE;

-- S09: invalid schedule remains a safe, scoped error and creates no extra row.
DO $cr$
DECLARE denied boolean := false;
BEGIN
  BEGIN
    PERFORM public.admin_create_invoice('dddddddd-dddd-dddd-dddd-dddddddddddd');
  EXCEPTION WHEN SQLSTATE 'P0001' THEN denied := true;
  END;
  IF NOT denied THEN RAISE EXCEPTION 'S09 failed: invalid schedule was not rejected'; END IF;
END $cr$;
RESET ROLE;

DO $cr$
BEGIN
  IF (SELECT count(*) FROM public.invoices) <> 1 THEN
    RAISE EXCEPTION 'Final invoice count mismatch; duplicate or unintended invoice detected';
  END IF;
END $cr$;

\echo 'CR-012 local synthetic permission regression: S01-S10 PASS (local synthetic fixture only).'
