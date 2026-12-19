-- Amanzi Africa — enforce approved Capital Access pricing and prevent unverified signature status.
-- Review and apply only through the approved Supabase deployment/migration process.
-- This script changes the RPC definition; it does not change existing engagement rows.

CREATE OR REPLACE FUNCTION public.admin_create_engagement_with_schedule(
  p_client_id uuid,
  p_service_id uuid,
  p_agreement_reference text,
  p_agreement_status text,
  p_agreement_date date,
  p_success_fee_percent numeric,
  p_total_service_fee numeric,
  p_currency text,
  p_payment_installments integer,
  p_installment_interval_days integer,
  p_first_due_date date
)
RETURNS jsonb
LANGUAGE plpgsql
SET search_path TO ''
AS $function$
DECLARE
  v_client_id uuid;
  v_service_id uuid;
  v_service_name text;
  v_reference text;
  v_engagement_id uuid;
  v_base_amount numeric(14,2);
  v_amount numeric(14,2);
  v_installment integer;
BEGIN
  IF NOT coalesce(private.is_admin(), false) THEN
    RAISE EXCEPTION 'Administrator permission is required.';
  END IF;

  SELECT c.id INTO v_client_id
  FROM public.clients c
  WHERE c.id = p_client_id;
  IF v_client_id IS NULL THEN
    RAISE EXCEPTION 'The selected client record does not exist.';
  END IF;

  SELECT s.id, s.service_name INTO v_service_id, v_service_name
  FROM public.services s
  WHERE s.id = p_service_id AND s.active = true;
  IF v_service_id IS NULL THEN
    RAISE EXCEPTION 'The selected service is unavailable.';
  END IF;

  IF p_total_service_fee IS NULL OR p_total_service_fee < 0 THEN
    RAISE EXCEPTION 'Enter a valid agreed service fee.';
  END IF;
  IF p_success_fee_percent IS NULL OR p_success_fee_percent < 0 OR p_success_fee_percent > 100 THEN
    RAISE EXCEPTION 'Enter a success fee percentage between 0 and 100.';
  END IF;
  IF coalesce(p_currency, '') !~ '^[A-Za-z]{3}$' THEN
    RAISE EXCEPTION 'Enter a valid three-letter currency code.';
  END IF;

  -- Founder-approved Capital Access mandate: KES 35,000 upfront + 3% success fee.
  -- Enforced in the database RPC so browser-side changes cannot bypass the terms.
  IF v_service_name = 'Amanzi Capital Access'
     AND (p_total_service_fee <> 35000
          OR p_success_fee_percent <> 3
          OR upper(p_currency) <> 'KES') THEN
    RAISE EXCEPTION 'Amanzi Capital Access must use the approved KES 35,000 upfront mandate fee plus 3%% success fee. An authorised written variation is required for any change.';
  END IF;

  -- No client-facing signature capture/verification workflow is currently implemented.
  -- Do not allow an admin status field to assert a signature or activation without evidence.
  IF p_agreement_status IS NULL OR p_agreement_status NOT IN ('draft', 'sent') THEN
    RAISE EXCEPTION 'Engagements must remain Draft or Sent until a verifiable client-signature workflow is available.';
  END IF;

  IF p_installment_interval_days IS NULL OR p_installment_interval_days < 1 OR p_installment_interval_days > 365 THEN
    RAISE EXCEPTION 'The instalment interval must be between 1 and 365 days.';
  END IF;

  IF p_total_service_fee = 0 THEN
    IF coalesce(p_payment_installments, 0) <> 0 THEN
      RAISE EXCEPTION 'Set instalments to zero when no service fee is scheduled.';
    END IF;
  ELSE
    IF p_payment_installments IS NULL OR p_payment_installments < 1 OR p_payment_installments > 12 THEN
      RAISE EXCEPTION 'Use between 1 and 12 instalments for a service fee.';
    END IF;
    IF p_first_due_date IS NULL THEN
      RAISE EXCEPTION 'Select the first instalment due date.';
    END IF;
  END IF;

  v_reference := coalesce(
    nullif(btrim(p_agreement_reference), ''),
    'AA-' || to_char(current_date, 'YYYYMMDD') || '-' ||
    upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))
  );

  INSERT INTO public.engagements (
    client_id, agreement_reference, agreement_status, agreement_date,
    success_fee_percent, total_service_fee, currency,
    payment_installments, installment_interval_days
  ) VALUES (
    p_client_id, v_reference, p_agreement_status, p_agreement_date,
    p_success_fee_percent, p_total_service_fee, upper(p_currency),
    coalesce(p_payment_installments, 0), p_installment_interval_days
  )
  RETURNING id INTO v_engagement_id;

  INSERT INTO public.engagement_services (
    engagement_id, service_id, agreed_fee, currency
  ) VALUES (
    v_engagement_id, p_service_id, p_total_service_fee, upper(p_currency)
  );

  IF p_total_service_fee > 0 THEN
    v_base_amount := round(p_total_service_fee / p_payment_installments, 2);
    FOR v_installment IN 1..p_payment_installments LOOP
      IF v_installment = p_payment_installments THEN
        v_amount := p_total_service_fee - (v_base_amount * (p_payment_installments - 1));
      ELSE
        v_amount := v_base_amount;
      END IF;

      INSERT INTO public.payment_schedule (
        engagement_id, installment_number, amount, due_date, payment_status
      ) VALUES (
        v_engagement_id,
        v_installment,
        v_amount,
        p_first_due_date + ((v_installment - 1) * p_installment_interval_days),
        'pending'
      );
    END LOOP;
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'engagement_id', v_engagement_id,
    'agreement_reference', v_reference,
    'service_name', v_service_name,
    'installments_created', coalesce(p_payment_installments, 0)
  );
END;
$function$;
