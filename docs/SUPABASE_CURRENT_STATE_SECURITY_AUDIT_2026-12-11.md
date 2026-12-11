# Supabase Current-State Security Audit — 11 December 2026

**Project:** `amanzi-africa-client-portal` (`ycerajvpuvhesmoigmms`)  
**Environment:** Connected Supabase project; read-only inspection.  
**Scope:** Public schema, RLS policies, Storage bucket and current Supabase security/performance checks.  
**Change boundary:** No production schema, policy, user, bucket, function or data changes were made during this audit.

## 1. Executive summary

The project is active and healthy. All 11 inspected public tables report RLS enabled. The `client-documents` Storage bucket reports `public = false`, and the inspected Storage policies constrain access to the bucket and client-owned folders.

However, the current Supabase security checks returned two security warnings and several performance findings. The most important item to remediate is the exposed execute privilege on `public.admin_create_invoice(uuid)`: it is a `SECURITY DEFINER` function whose ACL includes PUBLIC execution as well as authenticated execution. The function body calls `private.is_admin()` and raises an exception for non-admin users, so the finding is an unnecessary exposed privileged function surface, not evidence that an unauthorised invoice was successfully created. Revoke PUBLIC/anon execution and grant only the intended role after reviewing the calling application.

Leaked-password protection is disabled and should be enabled after the authentication owner confirms the desired user experience and rollout.

## 2. Verified current-state observations

### Database and application structure

- Project status: `ACTIVE_HEALTHY`; PostgreSQL 17.
- 11 public tables were returned by the schema inspection; all 11 report RLS enabled.
- Current profile role constraint permits only `admin`, `client_admin`, `finance_ops` and `client`.
- No dedicated Sales, Credit & Risk, Deployment, Hasibu or HELA staff roles exist in the inspected profile role constraint.
- The only active Edge Function returned by Supabase is `invite-client` (version 4, JWT verification enabled).
- Existing schema includes client, enquiry, document metadata, engagement, service, invoice, payment schedule, notification and profile records. It does not yet include the proposed dedicated Hasibu assessment, evidence register, Passport version, disclosure authorisation or audit-event entities.

### Storage

- The inspected `client-documents` bucket is marked private (`public = false`).
- Storage policies returned for this bucket restrict admin actions to the `private.is_admin()` check and client upload/read operations to folders derived from the authenticated user's linked client record.
- These configuration observations do not substitute for adversarial client-isolation, signed-URL expiry, direct-object-path or inactive-user tests.

### RLS policy observations

- Client record visibility is constrained by `user_id = auth.uid()` or the admin helper.
- Client document metadata read and insert policies link records to the authenticated user's client record; engagement linkage is checked on insert.
- Invoice read policy permits admin access and access by the linked client.
- RLS enabled is not the same as every policy being correct; all role and cross-client negative tests remain outstanding.

## 3. Supabase security and performance findings

| Finding | Current result | Risk / interpretation | Proposed action |
|---|---|---|---|
| Public execution of `public.admin_create_invoice(uuid)` | Security warning; SECURITY DEFINER; PUBLIC and authenticated EXECUTE ACL | Unnecessary exposed privileged function surface. Function body contains an admin check; no unauthorised successful execution was demonstrated. | Review call path; revoke PUBLIC/anon EXECUTE and grant only intended role. Preserve server-side admin check. Test authorised and unauthorised callers. |
| Leaked password protection | Disabled | Compromised passwords are not checked by this Supabase Auth feature. | Enable after auth owner review; communicate user impact and test recovery/login. |
| Multiple permissive invoice SELECT policies | Warning on `public.invoices` | Overlapping policies may create unnecessary evaluation and complicate reasoning. | Consolidate after reviewing intended admin and linked-client access semantics. |
| RLS auth init plan | Warning on invoice SELECT policy | Auth function evaluation may be repeated per row. | Use the documented init-plan pattern where semantically equivalent; retest query behaviour. |
| Unindexed invoice foreign keys | Three findings: client_id, created_by, engagement_id | Potential performance degradation as invoice records grow. | Review query patterns and add appropriate indexes through reviewed migration if justified. |
| Unused indexes | Seven reported | May be redundant, but current usage data may be sparse. | Do not drop automatically; retain pending workload and query-plan review. |

## 4. Important role-model gap

The current `profiles.role` constraint does not support the proposed operating roles for Marketing, Sales, Credit & Risk, Deployment, Hasibu and HELA.

Do not simply add role names to the constraint. First approve a role-to-action matrix, identify named staff, define service-role boundaries and design matching RLS policies. A role label alone is not authorisation. Every policy must enforce row, field and action scope.

## 5. Remediation order

1. **Priority 1:** Review and restrict the `admin_create_invoice` function execute ACL. Confirm the exact intended caller before changing grants.
2. **Priority 1:** Review leaked-password protection and agree an enablement/test plan.
3. **Priority 1:** Define staff role and permission matrix before adding roles or Hasibu tables.
4. **Priority 2:** Consolidate invoice SELECT policies without changing intended client/admin visibility.
5. **Priority 2:** Review invoice foreign-key indexes against actual query patterns.
6. **Priority 3:** Review unused indexes after observing a representative workload.
7. **Release gate:** Run all 14 Credit & Risk tests, including client isolation, role boundaries, private storage, audit logging, disclosure authorisation, Passport versioning, retention and recovery.

## 6. Verification still required

This audit did not:
- Attempt unauthorised access using live client accounts.
- Read client documents or financial records.
- Test public API calls or Storage object access against live client content.
- Validate the full application server-side authorisation path.
- Confirm retention/deletion, backup restore or incident-response operation.
- Establish legal compliance or lawful basis.

The findings above are based on current metadata, policy definitions and Supabase linter output. They are not a complete penetration test or legal opinion.

## 7. Current disposition

**Audit completed as read-only inspection.** Remediation is proposed, not applied. No production changes have been made. Any production migration or authentication setting change requires a separately reviewed change plan, test evidence and the applicable approval.
