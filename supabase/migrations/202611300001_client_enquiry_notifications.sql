-- Amanzi Africa: enquiry-to-client automation and administrator notifications
-- Apply in Supabase SQL Editor after reviewing the deployment notes.

BEGIN;

-- Stop safely if existing client records already contain duplicate email addresses.
DO $$
DECLARE duplicate_list text;
BEGIN
  SELECT string_agg(email_group, ', ')
  INTO duplicate_list
  FROM (
    SELECT lower(btrim(email)) AS email_group
    FROM public.clients
    WHERE email IS NOT NULL AND btrim(email) <> ''
    GROUP BY lower(btrim(email))
    HAVING count(*) > 1
  ) duplicates;

  IF duplicate_list IS NOT NULL THEN
    RAISE EXCEPTION 'Cannot add unique client-email protection. Resolve duplicate client emails first: %', duplicate_list;
  END IF;
END
$$;

-- One client record per normalised email address. Null/blank emails remain permitted.
CREATE UNIQUE INDEX IF NOT EXISTS clients_email_normalized_uidx
ON public.clients (lower(btrim(email)))
WHERE email IS NOT NULL AND btrim(email) <> '';

-- Keep each enquiry attached to the client record it created or matched.
ALTER TABLE public.public_enquiries
  ADD COLUMN IF NOT EXISTS client_id uuid;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'public_enquiries_client_id_fkey'
      AND conrelid = 'public.public_enquiries'::regclass
  ) THEN
    ALTER TABLE public.public_enquiries
      ADD CONSTRAINT public_enquiries_client_id_fkey
      FOREIGN KEY (client_id) REFERENCES public.clients(id)
      ON DELETE SET NULL;
  END IF;
END
$$;

CREATE INDEX IF NOT EXISTS public_enquiries_client_id_idx
  ON public.public_enquiries(client_id);

-- Durable queue: database changes are recorded even if email delivery is not configured yet.
CREATE TABLE IF NOT EXISTS public.admin_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL,
  client_id uuid REFERENCES public.clients(id) ON DELETE SET NULL,
  enquiry_id uuid REFERENCES public.public_enquiries(id) ON DELETE SET NULL,
  recipient_email text NOT NULL DEFAULT 'amanziafrica@outlook.com',
  subject text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'processing', 'sent', 'failed')),
  attempts integer NOT NULL DEFAULT 0,
  last_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  processing_started_at timestamptz,
  sent_at timestamptz
);

CREATE INDEX IF NOT EXISTS admin_notifications_status_created_idx
  ON public.admin_notifications(status, created_at DESC);

ALTER TABLE public.admin_notifications ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.admin_notifications TO authenticated;
GRANT ALL ON public.admin_notifications TO service_role;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'admin_notifications'
      AND policyname = 'Admins can view notification log'
  ) THEN
    CREATE POLICY "Admins can view notification log"
      ON public.admin_notifications
      FOR SELECT
      TO authenticated
      USING (public.is_admin());
  END IF;
END
$$;

-- Record all meaningful client creation, edits and account-linking events.
CREATE OR REPLACE FUNCTION public.log_client_record_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_event_type text;
  v_changes jsonb := '{}'::jsonb;
  v_subject text;
BEGIN
  -- The enquiry trigger creates one combined enquiry notification for its own upsert.
  IF current_setting('amanzi.skip_client_notification', true) = 'on' THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    v_event_type := 'client_created';
    v_subject := 'Amanzi Africa: new client record created';
    v_changes := jsonb_build_object('record', 'created');
  ELSE
    IF to_jsonb(NEW) IS NOT DISTINCT FROM to_jsonb(OLD) THEN
      RETURN NEW;
    END IF;

    SELECT COALESCE(
      jsonb_object_agg(
        n.key,
        jsonb_build_object('before', o.value, 'after', n.value)
      ),
      '{}'::jsonb
    )
    INTO v_changes
    FROM jsonb_each(to_jsonb(NEW)) AS n
    JOIN jsonb_each(to_jsonb(OLD)) AS o USING (key)
    WHERE n.value IS DISTINCT FROM o.value;

    IF OLD.user_id IS NULL AND NEW.user_id IS NOT NULL THEN
      v_event_type := 'client_account_linked';
      v_subject := 'Amanzi Africa: client portal account linked';
    ELSE
      v_event_type := 'client_updated';
      v_subject := 'Amanzi Africa: client record updated';
    END IF;
  END IF;

  INSERT INTO public.admin_notifications (
    event_type, client_id, recipient_email, subject, payload
  )
  VALUES (
    v_event_type,
    NEW.id,
    'amanziafrica@outlook.com',
    v_subject,
    jsonb_build_object(
      'client_name', NEW.client_name,
      'organisation_name', NEW.organisation_name,
      'email', NEW.email,
      'client_status', NEW.client_status,
      'changed_fields', v_changes
    )
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS clients_log_record_change ON public.clients;
CREATE TRIGGER clients_log_record_change
AFTER INSERT OR UPDATE ON public.clients
FOR EACH ROW
EXECUTE FUNCTION public.log_client_record_change();

-- Link a pre-existing, verified client account when an admin creates or updates
-- a client record. Existing user_id assignments are never overwritten.
CREATE OR REPLACE FUNCTION public.link_existing_verified_client_account(p_client_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $func$
DECLARE
  v_email text;
  v_user_id uuid;
BEGIN
  SELECT lower(btrim(c.email))
  INTO v_email
  FROM public.clients AS c
  WHERE c.id = p_client_id
    AND c.user_id IS NULL;

  IF v_email IS NULL OR v_email = '' THEN
    RETURN;
  END IF;

  SELECT u.id
  INTO v_user_id
  FROM auth.users AS u
  JOIN public.profiles AS p
    ON p.id = u.id
   AND p.role = 'client'
  WHERE u.email_confirmed_at IS NOT NULL
    AND lower(btrim(u.email)) = v_email
    AND NOT EXISTS (
      SELECT 1
      FROM public.clients AS already_linked
      WHERE already_linked.user_id = u.id
    )
  LIMIT 1;

  IF v_user_id IS NOT NULL THEN
    BEGIN
      UPDATE public.clients
      SET user_id = v_user_id
      WHERE id = p_client_id
        AND user_id IS NULL;
    EXCEPTION WHEN unique_violation THEN
      -- A concurrent assignment won the unique user_id constraint; preserve it.
      RETURN;
    END;
  END IF;
END;
$func$;

CREATE OR REPLACE FUNCTION public.try_link_existing_verified_client_account()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $func$
BEGIN
  IF current_setting('amanzi.skip_client_notification', true) = 'on' THEN
    RETURN NEW;
  END IF;

  PERFORM public.link_existing_verified_client_account(NEW.id);
  RETURN NEW;
END;
$func$;

DROP TRIGGER IF EXISTS clients_link_existing_verified_account ON public.clients;
CREATE TRIGGER clients_link_existing_verified_account
AFTER INSERT OR UPDATE OF email ON public.clients
FOR EACH ROW
EXECUTE FUNCTION public.try_link_existing_verified_client_account();

-- Every public enquiry immediately creates a prospective client or enriches the
-- existing client with the same normalised email. The enquiry remains in its own
-- history table and stores the resulting client_id.
CREATE OR REPLACE FUNCTION public.handle_public_enquiry_to_client()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_client_id uuid;
  v_email text;
  v_client_name text;
BEGIN
  v_email := NULLIF(lower(btrim(NEW.email)), '');
  v_client_name := COALESCE(NULLIF(btrim(NEW.full_name), ''), 'Enquiry contact');

  PERFORM set_config('amanzi.skip_client_notification', 'on', true);

  IF v_email IS NOT NULL THEN
    INSERT INTO public.clients (
      client_name,
      organisation_name,
      email,
      phone,
      country,
      client_status
    )
    VALUES (
      v_client_name,
      NULLIF(btrim(NEW.organisation_name), ''),
      v_email,
      NULLIF(btrim(NEW.phone), ''),
      COALESCE(NULLIF(btrim(NEW.country), ''), 'Kenya'),
      'prospective'
    )
    ON CONFLICT (lower(btrim(email)))
      WHERE email IS NOT NULL AND btrim(email) <> ''
    DO UPDATE SET
      client_name = CASE
        WHEN EXCLUDED.client_name <> '' THEN EXCLUDED.client_name
        ELSE public.clients.client_name
      END,
      organisation_name = COALESCE(
        EXCLUDED.organisation_name,
        public.clients.organisation_name
      ),
      phone = COALESCE(EXCLUDED.phone, public.clients.phone),
      country = COALESCE(EXCLUDED.country, public.clients.country)
    RETURNING id INTO v_client_id;
  ELSE
    INSERT INTO public.clients (
      client_name, organisation_name, phone, country, client_status
    )
    VALUES (
      v_client_name,
      NULLIF(btrim(NEW.organisation_name), ''),
      NULLIF(btrim(NEW.phone), ''),
      COALESCE(NULLIF(btrim(NEW.country), ''), 'Kenya'),
      'prospective'
    )
    RETURNING id INTO v_client_id;
  END IF;

  PERFORM set_config('amanzi.skip_client_notification', 'off', true);

  -- If this email already belongs to a verified client account, link it safely.
  PERFORM public.link_existing_verified_client_account(v_client_id);

  UPDATE public.public_enquiries
  SET client_id = v_client_id
  WHERE id = NEW.id;

  INSERT INTO public.admin_notifications (
    event_type, client_id, enquiry_id, recipient_email, subject, payload
  )
  VALUES (
    'new_enquiry',
    v_client_id,
    NEW.id,
    'amanziafrica@outlook.com',
    'Amanzi Africa: new enquiry received',
    jsonb_build_object(
      'contact_name', NEW.full_name,
      'organisation_name', NEW.organisation_name,
      'email', NEW.email,
      'phone', NEW.phone,
      'country', NEW.country,
      'client_type', NEW.client_type,
      'service_interest', NEW.service_interest,
      'message', NEW.message,
      'client_record_action', 'created_or_matched'
    )
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS public_enquiries_create_or_match_client ON public.public_enquiries;
CREATE TRIGGER public_enquiries_create_or_match_client
AFTER INSERT ON public.public_enquiries
FOR EACH ROW
EXECUTE FUNCTION public.handle_public_enquiry_to_client();

-- Backfill links for historic enquiries where exactly one client already matches.
UPDATE public.public_enquiries AS e
SET client_id = c.id
FROM public.clients AS c
WHERE e.client_id IS NULL
  AND e.email IS NOT NULL
  AND lower(btrim(e.email)) = lower(btrim(c.email));

-- Admin-only retry function; no direct table UPDATE permission is granted.
CREATE OR REPLACE FUNCTION public.retry_admin_notification(p_notification_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Administrator access required';
  END IF;

  UPDATE public.admin_notifications
  SET status = 'pending',
      last_error = NULL,
      processing_started_at = NULL
  WHERE id = p_notification_id
    AND status = 'failed';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Notification not found or is not in failed status';
  END IF;
END;
$$;

GRANT EXECUTE ON FUNCTION public.retry_admin_notification(uuid) TO authenticated;


-- Link a client portal account only after Supabase confirms the email address.
-- Existing account-to-client links are never overwritten.
CREATE OR REPLACE FUNCTION public.link_verified_user_to_client()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $func$
DECLARE
  v_client_id uuid;
BEGIN
  IF NEW.email IS NULL OR NEW.email_confirmed_at IS NULL THEN
    RETURN NEW;
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.profiles AS p
    WHERE p.id = NEW.id
      AND p.role = 'client'
  ) THEN
    RETURN NEW;
  END IF;

  -- Do not assign one auth account to a second client record.
  IF EXISTS (
    SELECT 1
    FROM public.clients AS existing_link
    WHERE existing_link.user_id = NEW.id
  ) THEN
    RETURN NEW;
  END IF;

  SELECT c.id
  INTO v_client_id
  FROM public.clients AS c
  WHERE lower(btrim(c.email)) = lower(btrim(NEW.email))
    AND c.user_id IS NULL
  LIMIT 1;

  IF v_client_id IS NOT NULL THEN
    UPDATE public.clients
    SET user_id = NEW.id
    WHERE id = v_client_id
      AND user_id IS NULL;
  END IF;

  RETURN NEW;
END;
$func$;

DROP TRIGGER IF EXISTS on_auth_user_verified_client_link ON auth.users;
CREATE TRIGGER on_auth_user_verified_client_link
AFTER INSERT OR UPDATE OF email, email_confirmed_at ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.link_verified_user_to_client();

-- Safely link already-verified client accounts where there is exactly one
-- matching client record and the account is not already assigned elsewhere.
UPDATE public.clients AS c
SET user_id = u.id
FROM auth.users AS u
JOIN public.profiles AS p
  ON p.id = u.id
 AND p.role = 'client'
WHERE u.email_confirmed_at IS NOT NULL
  AND u.email IS NOT NULL
  AND lower(btrim(c.email)) = lower(btrim(u.email))
  AND c.user_id IS NULL
  AND NOT EXISTS (
    SELECT 1
    FROM public.clients AS already_linked
    WHERE already_linked.user_id = u.id
  );

COMMIT;
