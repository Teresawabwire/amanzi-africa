# Supabase security review and proposed remediation — 30 December 2026

**Project:** `amanzi-africa-client-portal` (`ycerajvpuvhesmoigmms`)  
**Database:** PostgreSQL 17.12  
**Scope:** Read-only review of the two Security Advisor findings recorded under CR-012.  
**Disposition:** Assessment and proposed controls only. No database, Auth, application, or production configuration was changed.

## Executive finding

The current Security Advisor reports:
1. `public.admin_create_invoice(p_payment_schedule_id uuid)` is a `SECURITY DEFINER` function executable by `PUBLIC` (therefore `anon`) and `authenticated`.
2. Supabase Auth leaked-password protection is disabled.

The database checks below confirm the grants and inspect both the invoice function and its administrator predicate. The first finding is a real least-privilege exposure at the RPC boundary. The inspected function body also contains an administrator predicate, so the finding alone does not demonstrate that a non-admin can successfully create an invoice. The distinction must be retained in risk reporting.

## Evidence collected

### Invoice RPC and grants

- Function owner: `postgres`.
- Function: `public.admin_create_invoice(uuid)`.
- `prosecdef = true` (runs with definer privileges).
- Function setting: `search_path=public, private`.
- ACL: `{=X/postgres,postgres=X/postgres,authenticated=X/postgres}`.
- Effective checks: `PUBLIC`, `anon`, and `authenticated` can execute it.
- Function body calls `private.is_admin()` before reading the payment schedule or creating/returning an invoice.
- The function rejects callers when the administrator predicate is false.

### Administrator predicate

- Function: `private.is_admin()`.
- `SECURITY DEFINER`, owned by `postgres`.
- `search_path = ''`.
- Its SQL checks for a `public.profiles` row whose `id = auth.uid()` and `role = 'admin'`.
- `anon` cannot execute `private.is_admin()` directly; `authenticated` can.
- For a request without a signed-in user identity, `auth.uid()` is null and the predicate should not find an administrator profile. This is a reasoned code-path assessment, not a completed live negative-call test.

### Auth

- Security Advisor reports `auth_leaked_password_protection` as disabled.
- No Auth configuration was changed and no test user/password was created.

## Risk assessment

| Finding | Assessment | Why it matters |
|---|---|---|
| Publicly callable definer invoice RPC | **Moderate; verify before closure** | The RPC is callable by unauthenticated and signed-in roles and runs as its owner. The administrator predicate is a meaningful control, but the exposed execution surface is broader than necessary and requires negative tests. |
| Leaked-password protection disabled | **Moderate preventive-control gap** | Auth does not currently block passwords known to have appeared in compromised-password datasets. This increases avoidable account-takeover risk where password authentication is enabled. |

These are control-gap assessments, not evidence of an incident or confirmed unauthorised invoice creation.

## Proposed remediation — not yet authorised or applied

### A. Invoice RPC

1. **Caller confirmed:** `portal.js` calls the RPC directly through the browser's Supabase client from the administrator payment workspace. The session is authenticated; `verifyAdministrator()` checks `profiles.role` for UI access, and the function independently checks `private.is_admin()` in PostgreSQL.
2. **Least-disruptive first change:** revoke execution from `PUBLIC` and `anon`, while retaining the existing `authenticated` grant because the verified admin UI requires direct authenticated RPC calls. Keep the in-function `private.is_admin()` check. This removes anonymous execution but will not clear the authenticated-role Advisor warning. Before applying, verify the ACL change in a staging/test project and test the admin portal invoice workflow.
3. **Stronger option:** if the caller can be moved to a trusted server-side route or a dedicated Edge Function with explicit administrator verification, revoke direct execution from `PUBLIC`, `anon`, and `authenticated`; grant only to a narrowly scoped backend role if the architecture supports it. This would remove the public RPC exposure, but must not be applied until the actual invoice workflow is mapped and regression-tested.
4. Review changing the function to `SET search_path = ''` and ensure every non-catalog object reference is schema-qualified. The current body already schema-qualifies its tables and sequence, but this should be tested in a non-production environment.
5. Preserve invoice numbering, idempotency, payment-status checks, invoice amounts, due dates, and the existing admin-only business rule. Do not rewrite invoice logic as part of a grant-only change.
6. Add tests for: anonymous invocation denied; authenticated non-admin denied; authenticated admin allowed; repeated call returns the existing invoice; paid/waived instalment handling remains unchanged; invoice metadata and numbering remain unchanged.
7. Re-run Security Advisor and verify effective privileges using `has_function_privilege` after the approved change.

**Decision required:** Deployment to review and approve the minimal `PUBLIC`/`anon` revoke and staging regression tests. Do not revoke the `authenticated` grant while the current browser-side admin UI calls this RPC directly. To eliminate authenticated direct RPC execution later, first move invoice creation behind a trusted server-side endpoint with explicit JWT/admin verification, then test and switch the UI caller.

### B. Leaked-password protection

1. Confirm whether Amanzi enables password-based sign-in and whether the current Supabase plan supports leaked-password protection.
2. Prepare an Auth settings change with a named owner, maintenance/communications note, and a rollback/monitoring plan.
3. Enable the Supabase Auth leaked-password protection setting in the project dashboard only after the change is approved.
4. Verify the setting is enabled and test the expected signup/password-update behaviour using controlled test accounts. Do not collect or expose any real user's password.
5. Re-run Security Advisor and record the resulting state.

**Decision required:** Supabase administrator / Deployment owner to confirm plan eligibility and approve the Auth setting change.

## Acceptance criteria

- Caller path and intended role are documented.
- Grant design is approved before execution.
- Anonymous and non-admin negative tests pass.
- Admin invoice creation and idempotent repeat behaviour pass regression tests.
- Auth leaked-password protection is enabled and verified, if supported and approved.
- Security Advisor no longer reports the applicable findings, or any remaining warning has a documented, accepted rationale.
- Commit/migration SHA, test evidence, reviewer, owner, and date are recorded.
- No production release is implied by closing this technical review.

## References

- [Supabase database function security](https://supabase.com/docs/guides/database/functions)
- [Supabase database linter — SECURITY DEFINER callable by anon](https://supabase.com/docs/guides/database/database-linter?lint=0028_anon_security_definer_function_executable)
- [Supabase database linter — SECURITY DEFINER callable by authenticated](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable)
- [Supabase Auth password security and leaked-password protection](https://supabase.com/docs/guides/auth/password-security)
- [Supabase changelog](https://supabase.com/changelog.md), reviewed 30 December 2026; no breaking change relevant to this proposed database-grant/Auth-setting review was identified.

---
**Status:** Review completed; remediation not applied. CR-012 remains open pending caller verification, change approval, implementation, and tests.


## Caller trace update — 30 December 2026

Repository inspection confirmed the exact invocation in `portal.js`:
- Lines 1328–1342: the Generate invoice button calls `client.rpc("admin_create_invoice", { p_payment_schedule_id: button.dataset.createInvoice })` and refreshes the payment workspace after success.
- Lines 390–416: `verifyAdministrator()` checks the authenticated user's `profiles.role` and permits the admin workspace only when the role is `admin`. This is a client-side portal gate, not the security boundary.
- The PostgreSQL `private.is_admin()` check inside the definer function is the server-side authorisation control.

This confirms the current caller is a signed-in browser client. It supports a minimal first-stage grant proposal: revoke `PUBLIC` and `anon`, retain `authenticated` until a trusted backend replacement is implemented, and verify the admin invoice workflow in staging. The authenticated-role warning will remain until the caller architecture is changed. No grants or code were changed as part of this caller trace.
