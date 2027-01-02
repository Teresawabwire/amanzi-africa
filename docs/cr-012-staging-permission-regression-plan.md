# CR-012 — Isolated staging permission and invoice regression plan

**Status:** Proposed test plan only — not executed  
**Applies to:** `public.admin_create_invoice(p_payment_schedule_id uuid)`  
**Production change authority:** None. This document does not authorise a production grant, function, invoice, Auth or configuration change.

## 1. Purpose

Validate the least-privilege option of removing execution by `PUBLIC` and `anon` while retaining `authenticated` execution for the existing administrator portal caller. The current `portal.js` workflow invokes this RPC directly through the authenticated browser client. Do not revoke `authenticated` until that caller has been moved to a trusted backend and the replacement has passed its own regression tests.

## 2. Entry conditions — all required

- Deployment names the staging owner and confirms the project is an isolated non-production Supabase project.
- The project identifier and API URL are independently checked against the staging project dashboard. Do not rely on a copied production environment file.
- Staging uses synthetic clients, payment schedules and invoice records only. No real client data or live payment integrations.
- A database snapshot/restore point exists and the rollback operator is named.
- The exact current function definition, owner, SECURITY DEFINER setting, search_path and effective ACL are captured before testing.
- The function body and dependencies are reviewed for privilege assumptions; the internal `private.is_admin()` check is retained.
- Test identities are controlled staging-only accounts: anonymous, authenticated non-admin and authenticated admin.
- No production service-role key, database password, access token or other secret is placed in source control, browser code, issue comments or this test record.

If any condition is not met, stop. Do not substitute the production project.

## 3. Baseline capture

Record before/after evidence for:
- Function identity and definition hash.
- Function owner, SECURITY DEFINER and search_path.
- Effective EXECUTE privileges for `PUBLIC`, `anon` and `authenticated`.
- Existing invoice state for the synthetic payment schedule.
- Admin and non-admin profile roles in staging.
- Portal invoice-generation caller and observed response.

Do not include credentials or personal data in evidence.

## 4. Test matrix

| ID | Staging actor / condition | Expected result |
|---|---|---|
| S01 | Anonymous role invokes the RPC before change | Baseline recorded; no production call |
| S02 | Authenticated non-admin invokes the RPC before change | Denied by the database-side admin predicate; no invoice created |
| S03 | Authenticated admin invokes with a valid synthetic payment schedule | Existing invoice workflow succeeds |
| S04 | Same admin repeats the same request | Existing idempotency/duplicate behaviour is preserved; no unintended duplicate invoice |
| S05 | After approved staging-only revoke of `PUBLIC` and `anon`, anonymous role invokes | Permission denied |
| S06 | After that revoke, authenticated non-admin invokes | Still denied by the database-side admin predicate |
| S07 | After that revoke, authenticated admin uses the existing portal flow | Invoice generation still succeeds |
| S08 | Admin retries the same schedule | Same idempotency behaviour as baseline |
| S09 | Invalid or inaccessible payment schedule | Safe denial/error; no unrelated invoice or data exposure |
| S10 | Portal invoice list and payment schedule views | Existing read/display behaviour remains intact |

Capture the actual SQLSTATE/error class, response, invoice-row count and relevant sanitized logs for each test. Expected outcomes are not test results.

## 5. Change under test — staging only

Only after the entry conditions and baseline are signed off, prepare a reviewed migration that revokes EXECUTE from `PUBLIC` and `anon` for the exact function signature, while explicitly retaining `authenticated`. Review the generated effective ACL before applying it.

Do not:
- revoke `authenticated` while the browser RPC caller remains;
- modify the function body, invoice calculations, payment schedule logic or invoice schema in this test;
- enable or change leaked-password protection as part of this grant test;
- apply the migration to production.

The migration itself is not included here because the exact staging project, owner approval and rollback checkpoint have not been established.

## 6. Rollback and acceptance

If any expected admin workflow fails, stop the test, restore the captured staging ACL from the approved rollback script, and verify the baseline behaviour. Do not improvise a production fix.

Acceptance requires:
1. all S01–S10 results recorded against a named staging project and commit/migration identifier;
2. evidence that anonymous execution is denied after the change;
3. evidence that authenticated non-admin remains denied;
4. evidence that the existing authenticated admin workflow and repeat behaviour remain intact;
5. Deployment security owner review and written acceptance;
6. independent Credit & Risk / governance review where required by the release process.

**Current conclusion:** staging project identity and staging execution evidence are not available in this work session. No SQL, grant, function, Auth or production configuration change has been made. CR-012 remains open.


## 7. Staging target discovery — 30 December 2026

Read-only Supabase project discovery was performed after this plan was prepared:

- Connected Supabase organisation exposes one project: `amanzi-africa-client-portal`, project ref `ycerajvpuvhesmoigmms`, region `eu-central-1`, status `ACTIVE_HEALTHY`.
- The project has no Supabase branches configured.
- No separately identified staging project or branch was returned.

The single discovered project is the known client portal project and is **not assumed to be staging**. It was not queried for schema/function ACL changes, and no SQL was executed. No staging permission tests were run. This confirms the staging-target blocker remains unresolved; Deployment must provide an isolated non-production target or explicitly establish one through the normal approved process.


## 8. Zero-budget Phase 1 disposition — 30 December 2026

Founder direction is that all remaining solutions must be delivered at no additional cost. Accordingly:

- Do not request a staging-branch cost quotation and do not create a Supabase branch.
- Do not incur new Supabase compute, hosting, subscription, contractor or other infrastructure charges for CR-012.
- Continue the no-cost work: static review of the function definition and caller, review of effective privileges from existing evidence, source-level tests, a documented migration proposal and a synthetic regression matrix.
- Keep the live client-portal database grants, function, Auth configuration, schema, Storage and RLS unchanged.
- Do not represent static review or synthetic tests as execution of S01–S10. Those tests require an isolated authorised staging target and remain **not executed**.
- Revisit live permission-change testing only if a genuinely no-cost isolated environment becomes available and its identity and rollback controls are independently confirmed. Any production change remains separately prohibited.

This is a cost-control decision, not a security acceptance or closure of CR-012. The residual production permission risk remains open and must be disclosed until an isolated test and authorised remediation are completed.


## 9. Read-only function metadata and local synthetic harness — 2 January 2027

A metadata-only SQL read was run against the connected project to inspect the exact RPC and its internal administrator predicate. No business rows were queried and no database object, grant, function, Auth setting, Storage setting or RLS policy was changed.

Observed metadata for `public.admin_create_invoice(uuid)`:
- Owner: `postgres`; `SECURITY DEFINER = true`.
- Function setting: `search_path=public, private`.
- ACL: `{=X/postgres,postgres=X/postgres,authenticated=X/postgres}`.
- Effective EXECUTE: `PUBLIC = true`, `anon = true` (inherited from PUBLIC), `authenticated = true` (explicit grant plus PUBLIC).
- The function body checks `coalesce(private.is_admin(), false)` before accessing the payment schedule. Its table, sequence and helper references are schema-qualified. It returns the existing invoice when a payment-schedule invoice already exists.

Observed metadata for `private.is_admin()`:
- Owner: `postgres`; `SECURITY DEFINER = true`; `search_path = ''`.
- It checks `public.profiles.id = auth.uid()` and `role = 'admin'`.

The exposed invoice function's non-empty `search_path` is recorded as a separate hardening consideration. It is not changed by CR-012's grant-only regression test. Supabase's current security guidance recommends an empty search path for SECURITY DEFINER functions with schema-qualified object references; any change to the live function definition requires separate review and authorised non-production validation.

A zero-cost local regression harness has now been added:
- `tests/cr-012-local-permission-regression.sql` creates only synthetic schemas, roles, tables, rows and a copied test function in an ephemeral PostgreSQL service.
- `.github/workflows/cr-012-local-permission-regression.yml` runs that harness in GitHub Actions; it does not connect to Supabase and uses no production credentials.
- The harness exercises S01–S09: baseline anonymous and non-admin denial by the internal predicate; admin create and idempotent retry; revocation of PUBLIC/anon; anonymous permission denial; retained authenticated non-admin denial; authenticated admin success and retry; invalid schedule rejection; and final single-invoice count.
- S10 (portal list and payment-schedule read/display behaviour) is not covered by this local RPC harness.

**Scope limitation:** this is isolated local PostgreSQL regression evidence, not execution of S01–S10 against an isolated Supabase staging project. It does not prove the deployed project's grants, schema, JWT claims, RLS, browser portal workflow or current production state. The test fixture must be reconciled if the production function or dependencies change. CR-012 remains open pending the full required evidence and independent acceptance.


## 10. Current Supabase security advisor recheck — 2 January 2027

A read-only Supabase security check completed successfully and returned three warning findings:

1. `anon_security_definer_function_executable`: `public.admin_create_invoice(uuid)` is callable by `anon` through the inherited PUBLIC EXECUTE grant.
2. `authenticated_security_definer_function_executable`: the same SECURITY DEFINER function is callable by `authenticated`; the current browser portal caller depends on this grant. Its internal `private.is_admin()` predicate rejects non-admin callers, but the advisor still flags the exposed privileged RPC.
3. `auth_leaked_password_protection`: leaked-password protection is disabled in Supabase Auth.

No production setting was changed. The local harness supports the proposed grant-only regression (revoke PUBLIC/anon, retain authenticated) but does not apply that grant to the live project. The authenticated exposure remains until the browser RPC caller is replaced by a trusted backend and that replacement is separately tested. Supabase documentation states leaked-password protection is available on the Pro plan and above. The connected Amanzi organisation is currently on the Free plan, and the standing no-budget constraint excludes an upgrade. No upgrade or Auth setting change was attempted; this warning remains an acknowledged plan-level limitation.
