-- Amanzi Africa — restrict anonymous execution of the admin invoice RPC.
-- Review and apply only through the approved Supabase migration process.
-- The function remains SECURITY DEFINER and retains its internal private.is_admin() check.
-- Authenticated execution is preserved because the existing admin portal invokes this RPC.
-- This narrows anonymous access; it does NOT resolve the separate authenticated-role advisor.
-- A later server-side boundary is required before authenticated EXECUTE can be removed safely.

BEGIN;

REVOKE EXECUTE ON FUNCTION public.admin_create_invoice(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_create_invoice(uuid) TO authenticated;

DO $verification$
DECLARE
  v_function regprocedure := 'public.admin_create_invoice(uuid)'::regprocedure;
BEGIN
  IF has_function_privilege('anon', v_function, 'EXECUTE') THEN
    RAISE EXCEPTION 'Anonymous execution remains enabled for public.admin_create_invoice(uuid).';
  END IF;

  IF NOT has_function_privilege('authenticated', v_function, 'EXECUTE') THEN
    RAISE EXCEPTION 'Authenticated admin portal execution was not preserved.';
  END IF;
END;
$verification$;

COMMIT;
