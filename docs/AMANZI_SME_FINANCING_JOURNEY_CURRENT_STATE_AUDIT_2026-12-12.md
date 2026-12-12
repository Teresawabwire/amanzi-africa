# Amanzi SME Financing Journey — Current-State Deployment Audit

**Audit date:** 12 December 2026  
**Repository baseline:** `main`  
**Supabase project:** `ycerajvpuvhesmoigmms`  
**Audit mode:** Read-only inspection of repository source and Supabase metadata. No client records were read, no schema or data was changed, no function was deployed, and no production release was performed.

## 1. Executive finding

Amanzi already has a functioning foundation for receiving general enquiries, creating/updating prospect records, notifying administrators, inviting clients and managing engagements, documents and payments. It does **not yet have the structured financing-journey data model or workflow** required by the cross-functional mandate in Issue #22.

The most immediate, evidenced campaign defect is that attribution is appended to the visitor's free-text message and the combined string is truncated to 3,000 characters. Attribution is therefore not durable structured CRM data and can be lost. The database has no dedicated source, medium, campaign, content, landing-page or referrer columns on `public_enquiries`.

The recommended sequence is: preserve the existing enquiry and prospect workflow; design and review the two-stage financing assessment; add structured attribution and financing-need records through a reviewed migration; then implement CRM follow-up, opportunity/provider registers and management reporting. Do not create duplicate client identities or a parallel CRM.

## 2. Evidence reviewed

### Repository source
- `index.html` — public positioning, navigation and routes.
- `businesses.html` — SME landing page, service links and Capital Readiness Checklist pathway.
- `apply.html` and `apply.js` — public enquiry form, consent and insert handling.
- `script.js` — campaign parameter capture in browser session storage.
- `portal.html` and `portal.js` — admin/client portal and enquiry list query.
- Existing Hasibu Credit & Risk operating instructions draft and prior Deployment/Marketing handover records.

### Supabase metadata
- Public schema table/column inventory and RLS status.
- Current migrations and Edge Function inventory.
- RLS policy definitions, public enquiry trigger definition, profile role constraint and storage bucket metadata.
- Supabase security/performance/health issue checks.

No client names, email addresses, phone numbers, bank details, documents or other client-level records were queried or inspected.

## 3. Current-state architecture

```mermaid
flowchart TD
  A[Public website / SME landing page] --> B[Apply enquiry form]
  B --> C[Supabase public_enquiries]
  C --> D[AFTER INSERT: process_new_enquiry]
  D --> E[Create or match clients by normalized email]
  D --> F[Link enquiry to client]
  D --> G[Create admin notification]
  E --> H[Admin portal]
  F --> H
  G --> H
  H --> I[Manual status update / client engagement]
  I --> J[Engagements, services, payment schedule, invoices]
  E --> K[Later client invitation]
  K --> L[Client portal and private client-documents bucket]
```

This is the observed existing flow. It is not yet the target financing assessment or capital opportunity workflow.

## 4. Verified findings and gaps

| ID | Finding | Evidence / impact | Priority |
|---|---|---|---|
| DEP-AUD-01 | Existing enquiry route is reusable | `apply.js` inserts into `public_enquiries` and awaits the insert before showing success. The form supports business, individual and institution enquiry types. | High |
| DEP-AUD-02 | Campaign attribution is stored in the wrong field | `apply.js` combines pathway, UTM source/medium/campaign/content, landing page and referrer into a note appended to `message`, then applies `.slice(0, 3000)`. Long user messages can truncate the attribution note. | Critical for campaign measurement |
| DEP-AUD-03 | No structured attribution columns | Current `public_enquiries` columns include identity/contact, client type, service interest, message, consent, status, timestamp and client link; no dedicated attribution fields were present in the inspected schema. | High |
| DEP-AUD-04 | Admin CRM cannot report attribution independently | `portal.js` selects enquiry fields including `message`, but no attribution fields. It cannot reliably segment campaign source/content without parsing free text. | High |
| DEP-AUD-05 | Financing need is not captured structurally | The public form requests service interest and a free-text objective; it does not separately capture financing purpose, requested amount/band, timing, urgency, transaction type or commercial activity. | High |
| DEP-AUD-06 | No assessment history or opportunity entities | Inspected public schema has no dedicated capital-needs assessment, readiness assessment/version/history, financing opportunity, capital-provider register or linked provider engagement entities. | High |
| DEP-AUD-07 | Existing prospect matching should be reused carefully | `process_new_enquiry()` creates/updates `clients` using normalized email, links the enquiry and creates an admin notification. The current trigger runs for all submitted client types; review whether individual/institution records should share the SME prospect lifecycle before changing behaviour. | Medium |
| DEP-AUD-08 | Existing privacy boundary is a useful foundation | Inspected public tables have RLS enabled. `public_enquiries` permits anonymous/authenticated INSERT subject to consent, new status, null client link and basic field checks; only admins can select/update enquiries. | High — preserve and test |
| DEP-AUD-09 | Private document storage exists | `client-documents` is private, limited to 10 MB, and restricts MIME types to PDF, common image, Word and Excel formats. Initial public assessment should not request sensitive uploads. | Medium |
| DEP-AUD-10 | Roles are too coarse for the target operating model | `profiles.role` constraint currently permits `admin`, `client_admin`, `finance_ops`, `client`. No dedicated Marketing, Sales, Credit & Risk, Deployment, Hasibu or Capital Partnerships roles were found in that constraint. | High |
| DEP-AUD-11 | Only one active Edge Function is registered | Supabase lists `invite-client` v4 with JWT verification enabled. No dedicated assessment scoring or financing-opportunity function is registered. | Medium |
| DEP-AUD-12 | Existing security warnings need controlled remediation | Supabase checks flag `public.admin_create_invoice(uuid)` as SECURITY DEFINER executable by anon and authenticated, leaked-password protection disabled, invoice RLS init-plan performance and multiple permissive invoice SELECT policies. The function body checks `private.is_admin()`, but EXECUTE ACL should still be narrowed and tested. | High |
| DEP-AUD-13 | Positioning on default branch needs alignment | `index.html` metadata and FAQ still describe Amanzi largely through agribusiness deal flow / SME advisory language. This does not consistently express the approved identity: financial intelligence, risk architecture and capital mobilisation. | Medium |
| DEP-AUD-14 | Current SME landing page has a checklist, not the proposed assessment | `businesses.html` links to a Capital Readiness Checklist. It does not yet implement the Capital Needs Assessment and separate Financing Information Readiness Check specified in Issue #22. | High |

## 5. Existing capabilities to preserve

1. Public enquiry insert and consent gate.
2. Server-side `process_new_enquiry()` trigger for prospect matching, enquiry linking and admin notification.
3. Normalized-email matching to avoid duplicate prospect identities.
4. Deliberate later client invitation flow; do not auto-create portal accounts from anonymous assessment activity.
5. Admin and client portal, engagement, service, payment and invoice workflows.
6. Private client document storage and current RLS protections.
7. Browser-side capture of UTM values in session storage as a convenience only; server/database persistence must become authoritative.

## 6. Target-state design recommendation

### A. Separate the two assessments
- **Capital Needs Assessment:** purpose, amount/band, timing, urgency, commercial activity, transaction/cash-conversion context and preferred outcome.
- **Financing Information Readiness Check:** completeness, recency, consistency and availability of business/financial/transaction information.
- A readiness result is not a credit score, creditworthiness finding, lender eligibility decision or funding commitment.
- A low readiness result must not prevent a person from requesting human assistance.
- Credit & Risk must approve question wording, scoring, bands, explanations, limitations and recommendations before build acceptance.

### B. Add structured records; do not overload `public_enquiries`
Proposed logical entities, subject to Credit & Risk and privacy review:
- `campaign_attribution` fields on the enquiry or a linked attribution table: `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `landing_page`, `referrer_host`, `captured_at`, `consent_notice_version`.
- `capital_needs_assessments`: respondent/session linkage, purpose, amount band, currency, timing, urgency, sector/activity, transaction context, answer payload, version and completion timestamp.
- `financing_readiness_assessments`: assessment version, answer/evidence-status payload, server-calculated result, limitations, completion timestamp and history.
- `follow_up_tasks`: accountable owner, next action, due date, first-response timestamp and status.
- `financing_opportunities` and `capital_providers`: controlled opportunity/provider relationship, verified mandate/source, instrument, geographic/sector fit, verification date and dated engagement/outcome.

Anonymous assessments must not automatically create identifiable client records. Repeated assessments should append history and resolve to an existing identity only when the person deliberately identifies themselves and the matching process is authorised. Keep original and assisted attribution separately where both exist.

### C. Keep commercial and capital outcomes distinct
Track advisory service fees invoiced/collected separately from financing requested, potential provider engagement, applications/referrals, offers, approvals and actual disbursements. Never report advisory revenue as capital mobilised.

## 7. Recommended delivery sequence

| Stage | Work | Owner | Dependency / acceptance |
|---|---|---|---|
| 1 | Confirm accountable owners and access; complete remaining read-only audit of admin portal, invitation flow, storage policies and current production route | Deployment | Named owners and auditable access |
| 2 | Approve assessment questions, scoring, result language, evidence standards and disclosure boundaries | Credit & Risk | Written independent approval; no implied approval |
| 3 | Approve data dictionary, privacy/consent mapping, identity matching and attribution design | Deployment + Credit & Risk + Marketing | No duplicate identities; no sensitive assessment data in analytics |
| 4 | Produce migration and server-side scoring design, rollback plan and test cases | Deployment | Reviewed PR; no production migration at design stage |
| 5 | Build isolated/staging implementation for attribution and assessment history | Deployment | Unit/integration tests; server-side authoritative scoring |
| 6 | Connect CRM follow-up, service mapping and provider opportunity register | Sales & Operations + Capital Partnerships + Deployment | Named owner and next action; provider facts source-dated |
| 7 | End-to-end test anonymous/identified journeys, repeats, matching, attribution, consent, RLS, score integrity, admin visibility, reconciliation and rollback | Deployment; independent Credit & Risk verification | Evidence pack and exception register |
| 8 | Controlled pilot only after documented Founder and Credit & Risk approvals | All relevant owners | Explicit release decision and monitoring plan |

## 8. Immediate technical defect: attribution truncation

**Observed implementation:** tracking metadata is appended to free-text `message`, then the combined string is truncated to the database's 3,000-character limit.

**Recommended correction:** retain the visitor's message unchanged and write allowlisted tracking values into dedicated database fields or a linked attribution record. Validate and normalise values on the server/database boundary. Do not trust arbitrary browser-supplied source values for reporting; use an allowlist and preserve unknown as unknown. Keep campaign tracking separate from consent and from the free-text enquiry.

**Acceptance tests:**
1. A 3,000-character enquiry message is stored unchanged while attribution fields remain complete.
2. Missing/partial UTM values do not break submission.
3. Unknown sources are retained as unknown, not inferred.
4. A retry does not create duplicate enquiries or prospect records.
5. Analytics events fire only after successful insert and only under the approved analytics consent model.
6. Applicant names, emails, phone numbers, message content and financial information are never sent to analytics.
7. Admin portal can filter/report by structured attribution without parsing the message field.

This is a recommended implementation ticket, not a production change. The data model, consent and policy changes require review before migration.

## 9. Security and release blockers

- Do not deploy assessment scoring or write assessment results from the browser.
- Do not expose service-role keys or private secrets in client code, source control, issues or chat.
- Review and restrict EXECUTE privileges on `public.admin_create_invoice(uuid)`; test admin success and anon/client denial.
- Review leaked-password protection setting with the account owner.
- Re-test invoice RLS after any policy adjustment; do not weaken client isolation.
- Define role/permission changes before introducing new workstream access.
- Do not request bank statements, identity documents or confidential evidence through the public initial assessment.
- Do not issue a Hasibu Passport, disclose client information to a provider or represent a funding pathway as verified/live without the relevant Credit & Risk and Founder approvals.

## 10. Audit limitations and next evidence required

- This report is based on repository source and Supabase metadata, not a full browser-based desktop/mobile test or penetration test.
- No client-level data was inspected.
- Production domain behaviour, deployment commit and live form submission have not been independently browser-tested in this audit.
- Storage object policies and full admin/client cross-role access tests remain to be completed.
- The current public enquiry data model and existing trigger need a controlled review for individual/institution handling before any change.
- Marketing's named owner, approved post copy/creative and actual publishing status remain separate workstream inputs.
- Credit & Risk must provide its written methodology findings and named reviewer/approval path.

**Deployment status:** Audit findings recorded; target-state design recommended; implementation not started; no production changes; release not authorised.
