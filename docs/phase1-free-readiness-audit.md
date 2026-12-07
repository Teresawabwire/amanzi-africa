# Amanzi Africa — Phase 1 free-readiness audit

**Date:** 7 December 2026  
**Branch:** `amanzi-integrated-phase1`  
**Scope:** Static source review and branch-integration checks only. No paid resources created, no production database changes, and no production website deployment.

## Integration note

The integrated branch is based on the current `main` branch and retains the existing public enquiry form, client portal, administrator dashboard, private document workflows and Google Drive importer. The new internal reporting workspace is a separate administrator-verified page linked from the existing administrator dashboard.

## Static checks

- [x] Seven separate expandable product cards
- [x] Each product CTA preselects its matching enquiry category
- [x] Fundraising separately identifies grants, concessional loans and investment
- [x] Readiness assessment contains 15 questions
- [x] Both internal report types are present
- [x] Both report scoring models total 100
- [x] Unassessed report domains may be left blank
- [x] Direct table access is revoked for anon and authenticated
- [x] All five privileged RPCs perform admin checks
- [x] Finalisation requires a reviewed report
- [x] Finalised report status is not editable through update workflow
- [x] Portal identifies the workspace as administrator-only

Result: **22/22 automated static checks passed** in GitHub Actions on the integrated branch. This includes JavaScript syntax, local asset references, enquiry consent/document-handling checks, report-rendering safeguards and recoverable report status errors. These are source-level checks, not browser or database integration tests.

## Correction made

The internal assessment form previously marked every domain score as required, which prevented an analyst from saving a report where evidence was incomplete. The score control is now optional and its label explicitly says to leave it blank when not assessed. The existing scoring logic then leaves the overall score and letter rating unset unless every domain is assessed.

## Production Supabase advisory

A read-only Supabase security check completed. One security warning remains: **Leaked Password Protection is disabled**. This setting was not changed. Review and enable it in Supabase Auth password security settings after checking the impact on existing password policies. Performance and health checks have not been re-run in this audit.

## Read-only production access-control review

A read-only metadata review of the live Supabase project confirmed:

- Row Level Security is enabled on all application tables reviewed in the `public` schema.
- The public enquiry table grants anonymous users insert access only; its policy requires consent and applies basic name, email and telephone length checks. Anonymous read access was not granted.
- Client records, engagements, selected services, payment schedules and document records have ownership/admin policies for authenticated users.
- The `client-documents` Storage bucket is private, has a 10 MB file limit and an allow-list of document/image MIME types.
- Storage object policies restrict client reads and uploads to folders named for that client's linked record; administrator access is separately checked.
- The internal reporting tables have not been created in production and remain development-branch SQL only.

This was a metadata/policy review, not a penetration test or a live client-account test. Anonymous enquiry abuse/rate limiting and real client-versus-client access tests remain release checks. No production policies or settings were changed.

## Not yet verified

- Browser-based interaction and responsive layout tests.
- SQL migration execution and database privilege tests.
- Admin, non-admin and anonymous RPC access tests.
- Actual report create, review, finalise, print and audit workflows.
- End-to-end client onboarding and private document upload.

These require a test database or approved test environment. Do not apply the internal-report SQL to production as a substitute.

## Release gate

Keep the work on the development branch. Do not deploy the public site or apply the SQL to production until the outstanding tests pass, the security warning is reviewed, and Teresa explicitly approves release.
