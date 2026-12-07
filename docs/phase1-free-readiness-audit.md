# Amanzi Africa — Phase 1 free-readiness audit

**Date:** 7 December 2026  
**Branch:** `amanzi-integrated-phase1`  
**Scope:** Static source review and branch-integration checks only. No paid resources created, no production database changes, and no production website deployment.

## Integration note

The integrated branch is based on the current `main` branch and retains the existing public enquiry form, client portal, administrator dashboard, private document workflows and Google Drive importer. The new internal reporting workspace is a separate administrator-verified page linked from the existing administrator dashboard.

## Static checks

- [x] Seven separate expandable product cards
- [x] Each product CTA points to readiness assessment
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

Result: **15/15 integration checks passed** after reconciliation with the current live branch.

## Correction made

The internal assessment form previously marked every domain score as required, which prevented an analyst from saving a report where evidence was incomplete. The score control is now optional and its label explicitly says to leave it blank when not assessed. The existing scoring logic then leaves the overall score and letter rating unset unless every domain is assessed.

## Production Supabase advisory

The read-only Supabase security, performance and health checks completed. No performance or health findings were returned. One security warning remains: **Leaked Password Protection is disabled**. This setting was not changed. Review and enable it in Supabase Auth password security settings after checking the impact on existing password policies.

## Not yet verified

- Browser-based interaction and responsive layout tests.
- SQL migration execution and database privilege tests.
- Admin, non-admin and anonymous RPC access tests.
- Actual report create, review, finalise, print and audit workflows.
- End-to-end client onboarding and private document upload.

These require a test database or approved test environment. Do not apply the internal-report SQL to production as a substitute.

## Release gate

Keep the work on the development branch. Do not deploy the public site or apply the SQL to production until the outstanding tests pass, the security warning is reviewed, and Teresa explicitly approves release.
