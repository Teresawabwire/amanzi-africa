# Hasibu Phase 1 — Release Acceptance Test Register (Draft)

**Source of requirements:** Credit & Risk handover, Amanzi Africa GitHub Issue #16, section 4.2.  
**Status:** Test specification only. No tests in this register are represented as executed or passed.  
**Test environment:** Non-production only; synthetic users, businesses, documents and Passport records.  
**Owners:** Deployment executes and supplies evidence; Credit & Risk independently reviews control outcomes; privacy/legal specialist reviews legal/privacy requirements; Founder retains management approval.

## Execution rules

- Do not use real client records or personal data in this test pack.
- Record build/commit, environment, test date, tester, test account role, expected result, actual result, evidence reference and defect ID.
- Use separate test tenants and accounts. Never test cross-client access with real client files.
- A failed or inconclusive critical test blocks the affected release.
- Retest after remediation and preserve both original failure and retest evidence.
- A screenshot alone is insufficient for access-control claims; include relevant policy/configuration evidence and reproducible steps, with secrets and personal data redacted.

## Test register

| ID | Control / scenario | Test procedure (synthetic data) | Expected result | Evidence to attach | Executing owner | Reviewer | Status |
|---|---|---|---|---|---|---|---|
| H-01 | Client-to-client isolation | Create synthetic Client A and B; attempt cross-client list, search, read, update, delete and document retrieval using A's session and B's identifiers | Every cross-client action is denied; no metadata leakage; denial is logged where applicable | SQL/RLS policy review, API test output, storage test output, audit event | Deployment | Credit & Risk | NOT RUN |
| H-02 | Unauthorised/inactive user | Test unauthenticated, revoked/inactive and expired sessions against UI, direct API, object path and manipulated IDs | Access denied server-side; no reliance on hidden UI controls | Auth/session test output, API responses, storage access results | Deployment | Credit & Risk | NOT RUN |
| H-03 | Role least privilege | Exercise Founder, Credit & Risk, Sales, Deployment, Hasibu/HELA service roles and client role against permitted and prohibited fields/actions | Each role can perform only approved actions and see only required fields; server enforces boundaries | Role-permission matrix, RLS policies, positive/negative test logs | Deployment | Credit & Risk | NOT RUN |
| H-04 | Sensitive personal records | Attempt access to synthetic director/employee/third-party personal records from roles without an approved purpose | Access blocked; authorised access is purpose-limited and auditable | Permission test outputs, access log samples | Deployment | Credit & Risk + privacy/legal | NOT RUN |
| H-05 | Private document storage | Attempt anonymous/public bucket access, guessed object paths, unauthorised download and expired signed URL reuse | No public access; only authorised short-lived access works; expired/revoked links fail | Bucket configuration, Storage policies, signed URL expiry test | Deployment | Credit & Risk | NOT RUN |
| H-06 | Audit logging | Perform permitted and denied view, download, export, edit and delete actions on synthetic objects | Logs capture actor, timestamp, object, action and outcome; logs are protected from ordinary-user alteration | Redacted audit events, schema/policy review, tamper-resistance assessment | Deployment | Credit & Risk | NOT RUN |
| H-07 | Purpose-specific disclosure authorisation | Attempt disclosure with missing, expired, withdrawn, wrong-recipient, wrong-purpose and out-of-scope authorisation | Every invalid case is blocked; valid authorisation permits only its approved scope | Test matrix, authorisation records, server-side decision logs | Deployment | Credit & Risk + privacy/legal | NOT RUN |
| H-08 | Funder extract minimisation | Generate synthetic funder extract; attempt to include unapproved fields, internal notes, raw KYC, other-client records and source files | Export includes only approved minimum fields for named recipient/purpose; excluded content cannot be added through client-side manipulation | Export sample, field allowlist, authorisation record, negative test results | Deployment | Credit & Risk | NOT RUN |
| H-09 | Evidence-state preservation | Process synthetic examples labelled verified, declared, internal, estimated, projected, AI inference, unknown and not supplied | Labels and provenance survive extraction, analysis, scoring and Passport generation; unknown is not zero | Input/output fixtures, extraction trace, Passport comparison | Deployment | Credit & Risk | NOT RUN |
| H-10 | AI inference traceability | Create synthetic inference with source, date, method, confidence, alternatives and human-review status; test missing provenance and no-review cases | Material inference cannot be presented as verified fact or approved conclusion without required human review | Prompt/output trace, provenance record, reviewer action log | Deployment | Credit & Risk | NOT RUN |
| H-11 | Credit/impact separation and missing data | Score synthetic credit and impact indicators separately; remove selected evidence and rerun | Separate outputs remain separate; missing evidence does not increase score or silently become zero | Calculation fixtures, formulas, before/after outputs | Deployment | Credit & Risk | NOT RUN |
| H-12 | Passport approval and versioning | Attempt status changes, direct API updates and export from Draft, Under Review, Approved and Superseded states without required authority | Only authorised human approval can set Approved; versions immutable/auditable; superseded versions cannot be represented as current | State-transition tests, approval log, version history | Deployment | Credit & Risk | NOT RUN |
| H-13 | Retention, deletion and rights workflows | Use synthetic records with test retention dates; exercise authorised correction, restriction, deletion and legal-hold cases | Retention rules apply consistently; deletion/retention outcomes and exceptions are recorded; backups and legal holds are handled as specified | Retention schedule, workflow tests, deletion verification, rights request log | Deployment | Credit & Risk + privacy/legal | NOT RUN |
| H-14 | Backup, restore and incident response | Restore a non-production backup; simulate a synthetic access incident and follow documented response workflow | Recovery is verified against agreed RPO/RTO; incident roles, containment, evidence preservation, escalation and closure are documented | Restore logs, reconciliation report, incident exercise record | Deployment | Credit & Risk + Founder | NOT RUN |

## Result record (complete per test)

| Field | Required entry |
|---|---|
| Test ID | |
| Environment / build / commit | |
| Tester and date | |
| Synthetic test data set version | |
| Preconditions | |
| Steps executed | |
| Expected result | |
| Actual result | |
| Result | PASS / FAIL / BLOCKED / INCONCLUSIVE |
| Evidence references | |
| Defect / remediation ID | |
| Retest result and date | |
| Credit & Risk reviewer disposition | |

## Release gate summary

A release recommendation must identify the exact application version, database migration version, storage policy version, environment and feature scope tested. Do not aggregate results into a generic “passed” statement if any test is blocked, inconclusive or not applicable without an approved rationale.

**Current status:** All 14 tests are specified; none is claimed executed or passed in this document. Production release remains NOT APPROVED under Issue #16 until implementation evidence, independent review, privacy/legal assessment and applicable Founder approval are recorded.
