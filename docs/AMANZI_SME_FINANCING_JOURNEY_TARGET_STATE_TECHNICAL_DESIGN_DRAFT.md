# SME Financing Journey — Target-State Technical Design (Draft)

**Date:** 12 December 2026  
**Status:** Design proposal only — not approved for migration or production use  
**Related mandate:** Issue #22  
**Audit baseline:** `docs/AMANZI_SME_FINANCING_JOURNEY_CURRENT_STATE_AUDIT_2026-12-12.md`

## 1. Design principles

1. Extend the existing CRM and enquiry workflow; do not create a second client register.
2. Separate financing need, information readiness, commercial viability, creditworthiness, product suitability and lender/investor decisions.
3. Keep the initial public assessment low-friction and free of sensitive document uploads.
4. Anonymous assessment activity must not create a named client or portal account.
5. Link to an existing client only after deliberate identification and authorised matching.
6. Preserve assessment history and version every methodology change.
7. Calculate authoritative results server-side; never accept a browser-submitted score or result category.
8. Apply least privilege and RLS to every exposed table. Sensitive assessment answers and internal reviews are not public analytics data.
9. Keep campaign attribution in dedicated structured fields, never in the free-text enquiry.
10. Keep advisory revenue and capital mobilisation outcomes as separate measures.

## 2. Proposed logical model

```mermaid
erDiagram
  PUBLIC_ENQUIRIES ||--o{ CAMPAIGN_ATTRIBUTIONS : has
  CLIENTS ||--o{ PUBLIC_ENQUIRIES : linked_to
  CLIENTS ||--o{ CAPITAL_NEEDS_ASSESSMENTS : identified_subject
  PUBLIC_ENQUIRIES ||--o{ CAPITAL_NEEDS_ASSESSMENTS : follow_up
  CAPITAL_NEEDS_ASSESSMENTS ||--o{ READINESS_ASSESSMENTS : evaluated_by
  ASSESSMENT_VERSIONS ||--o{ CAPITAL_NEEDS_ASSESSMENTS : versions
  ASSESSMENT_VERSIONS ||--o{ READINESS_ASSESSMENTS : versions
  CLIENTS ||--o{ FOLLOW_UP_TASKS : receives
  PUBLIC_ENQUIRIES ||--o{ FOLLOW_UP_TASKS : generates
  CAPITAL_NEEDS_ASSESSMENTS ||--o{ FINANCING_OPPORTUNITIES : informs
  CAPITAL_PROVIDERS ||--o{ FINANCING_OPPORTUNITIES : considered_for
  FINANCING_OPPORTUNITIES ||--o{ PROVIDER_ENGAGEMENTS : tracks
```

The diagram is conceptual. Exact foreign keys, nullability and retention are to be confirmed after Credit & Risk, Sales & Operations, Capital Partnerships and privacy review.

## 3. Proposed data dictionary

### 3.1 `campaign_attributions`

Purpose: retain source and campaign metadata independently of enquiry text.

| Field | Type | Rule / purpose |
|---|---|---|
| id | uuid | Primary key |
| public_enquiry_id | uuid nullable | Link to existing enquiry when identified |
| assessment_session_id | uuid nullable | Link to anonymous assessment session, if approved |
| attribution_kind | text | Allowlist: first_touch, last_touch, assisted |
| source | text nullable | Allowlist: linkedin, x, facebook, tiktok, referral, direct, other, unknown |
| medium | text nullable | Allowlist including organic_social; preserve unknown |
| campaign | text nullable | Controlled campaign slug |
| content | text nullable | Controlled post/content slug |
| landing_path | text nullable | Same-site path only; do not store arbitrary full query strings |
| referrer_host | text nullable | Host only; strip query, fragment and credentials |
| captured_at | timestamptz | Server timestamp |
| consent_context | text nullable | Version/reference to approved notice or analytics consent, not a substitute for legal review |

Do not store email, phone, names, free-text messages, full referrer URLs or sensitive financial information in attribution. Decide whether attribution is essential enquiry processing or optional analytics with Marketing/privacy review. Keep those purposes distinct.

### 3.2 `assessment_versions`

Purpose: immutable version register for approved assessment instruments.

| Field | Type | Rule / purpose |
|---|---|---|
| id | uuid | Primary key |
| instrument | text | capital_needs or financing_information_readiness |
| version | text | Unique version label |
| status | text | draft, review, approved, retired |
| instrument_definition | jsonb | Questions, answer options, weights/rules only after Credit & Risk approval |
| approved_by | uuid nullable | Named authorised reviewer |
| approved_at | timestamptz nullable | Explicit approval timestamp |
| effective_from | timestamptz nullable | Controlled activation date |
| retired_at | timestamptz nullable | Retire without overwriting history |
| created_at | timestamptz | Server timestamp |

Approved versions must be immutable. Corrections create a new version and retain the previous definition and result history.

### 3.3 `capital_needs_assessments`

Purpose: record the SME's stated capital requirement, not a credit decision.

| Field | Type | Rule / purpose |
|---|---|---|
| id | uuid | Primary key |
| assessment_session_id | uuid | Random opaque session identifier; no email or phone |
| client_id | uuid nullable | Set only after deliberate identification and authorised match |
| public_enquiry_id | uuid nullable | Optional link after enquiry submission |
| assessment_version_id | uuid | Version used |
| respondent_type | text | business, institution, individual, unknown |
| sector | text nullable | Controlled sector list plus other |
| business_activity | text nullable | Brief non-sensitive description |
| financing_purpose | text | Controlled purpose taxonomy |
| amount_min | numeric nullable | Optional range lower bound |
| amount_max | numeric nullable | Optional range upper bound |
| currency | char(3) | ISO currency code |
| timing | text | Controlled requested timing |
| urgency | text | Controlled urgency; do not infer distress |
| transaction_context | text nullable | e.g. order, contract, receivable, inventory, seasonal cycle, asset or expansion |
| answers | jsonb | Minimal validated responses; no document images or bank credentials |
| completed_at | timestamptz nullable | Server timestamp |
| created_at | timestamptz | Server timestamp |

The amount fields express the respondent's stated requirement only. They are not an approved facility, valuation or affordability estimate.

### 3.4 `financing_readiness_assessments`

Purpose: assess the availability, completeness and quality of information. This is not a credit score.

| Field | Type | Rule / purpose |
|---|---|---|
| id | uuid | Primary key |
| capital_needs_assessment_id | uuid | Related stated need |
| assessment_version_id | uuid | Approved readiness instrument version |
| result_payload | jsonb | Dimension-level outputs and evidence gaps |
| score | numeric nullable | Only if Credit & Risk approves a calibrated/validated scoring method |
| result_category | text nullable | Only approved, explained categories |
| limitations | jsonb | Explicit scope and non-decision limitations |
| calculated_at | timestamptz | Server timestamp |
| calculation_version | text | Exact server logic/model version |
| reviewed_by | uuid nullable | Human reviewer where review is required |
| reviewed_at | timestamptz nullable | Human review timestamp |

The browser must not insert or update `score`, `result_category`, calculation version or review fields. Prefer a server-side Edge Function with JWT verification and database-side permission checks. A readiness result must never be labelled as creditworthiness, eligibility, approval or probability of funding.

### 3.5 `follow_up_tasks`

Purpose: make every genuine request for human assistance accountable.

| Field | Type | Rule / purpose |
|---|---|---|
| id | uuid | Primary key |
| client_id | uuid nullable | Existing prospect/client link |
| public_enquiry_id | uuid nullable | Source enquiry |
| assessment_id | uuid nullable | Source assessment |
| assigned_to | uuid nullable | Authorised staff profile |
| status | text | new, assigned, in_progress, waiting_on_client, completed, deferred, closed |
| next_action | text | Short action description |
| due_at | timestamptz nullable | Agreed service standard |
| first_response_at | timestamptz nullable | Actual first human response |
| completed_at | timestamptz nullable | Closure timestamp |
| outcome_reason | text nullable | Controlled outcome/defer/lost reason |
| created_at | timestamptz | Server timestamp |

The proposed one-working-day response target remains subject to capacity approval. A task is not completed merely because an automated acknowledgement was sent.

### 3.6 `capital_providers` and `financing_opportunities`

Purpose: maintain a controlled provider intelligence register and traceable opportunity pipeline.

Minimum provider fields: legal/display name, provider type, official source, mandate summary, sector/geographic coverage, instrument types, verified ticket range/currency, published requirements, published pricing/terms (where available), referral/application route, relationship owner, verification status, verified_by, verified_at and next_review_at.

Minimum opportunity fields: linked client/need, amount/currency requested, intended instrument, evidence status, internal review status, potential provider, fit rationale, client consent/disclosure status, referral/submission date, provider response, offer/approval/disbursement status, dated outcome and source evidence.

Unverified provider criteria must be explicitly marked unverified. A provider being listed does not imply a partnership, referral agreement, current product availability or approval likelihood.

## 4. Data lifecycle and identity rules

1. A visitor may complete an anonymous capital-needs assessment without supplying a name, email, phone or documents.
2. Anonymous activity remains session-linked only; it does not insert into `clients` or `public_enquiries`.
3. A visitor requesting human follow-up is directed to the existing consent-based enquiry form or an approved identified handoff.
4. The existing normalized-email prospect matching process is reused after an identified enquiry is successfully submitted.
5. If an enquiry matches an existing prospect, link to that record; do not create a duplicate.
6. Repeat assessments create new assessment rows with version references; they do not create new client identities.
7. Client invitation remains a separate authorised onboarding action after appropriate engagement.
8. Provider disclosure requires purpose-specific client consent and Credit & Risk controls.

## 5. Access and RLS proposal

| Data class | Anonymous visitor | Authenticated client | Sales / Operations | Credit & Risk | Admin |
|---|---|---|---|---|---|
| Public assessment questions | Read approved published version | Read | Read | Manage/approve versions | Administer |
| Anonymous assessment session | Create/continue own session only | Own linked records | No default access | Restricted review where authorised | Restricted |
| Identified capital need | No direct access after submission | Own records only | Assigned enquiries only | Relevant cases only | Authorised |
| Readiness answers/results | No direct score write | Own permitted summary only | Limited result/gaps | Full authorised review | Authorised |
| Provider register | No | No by default | Approved summary | Full due-diligence view | Authorised |
| Provider disclosures | No | Own consented disclosure history | Initiate only within authority | Review/approve controls | Authorised |
| Internal risk notes | No | No | No | Restricted | Restricted by role |

These are proposed entitlements, not current access. Current roles do not yet support this full separation. Before adding roles, define a permission matrix and migration plan; do not grant broad access simply to make the workflow work. Prefer narrow role/permission mappings and server-side checks, with RLS enforcing row-level boundaries.

## 6. Attribution capture and reporting

- Capture allowlisted UTM fields separately from the enquiry message.
- Preserve first-touch and last-touch separately only if the privacy/consent design approves the purpose and retention.
- Keep assisted/referral attribution separate from original acquisition source.
- Preserve unknown values as unknown; do not infer channel from a person's email, message or identity.
- Capture the campaign values at landing and submit them with the enquiry/assessment record; do not rely only on browser session storage.
- Emit analytics only after successful persistence and under the approved analytics consent model.
- Never send applicant identity, contact details, message text, assessment answers, financial information or document metadata to an analytics provider.

## 7. Proposed API and server-side boundaries

1. Public read endpoint returns only the current approved assessment definition.
2. Anonymous submission endpoint validates fields, rate limits, rejects unexpected keys and stores a session-linked response.
3. Scoring/readiness calculation runs server-side against the referenced approved version.
4. Public clients cannot write result fields or internal notes.
5. Identified follow-up uses the existing consent-based enquiry path and prospect matching trigger.
6. Admin actions require authenticated role and explicit task assignment.
7. Every privileged calculation, review, disclosure and provider submission is logged with actor, action, object, version and timestamp.
8. Edge Function JWT verification remains enabled for authenticated functions; anonymous submission requires a carefully designed public endpoint with server-side validation and abuse controls, not a privileged JWT bypass.

## 8. Migration and implementation order

**Migration 0 — no-op baseline:** export schema definitions, current migration head, policies and rollback reference. No data copy or reset.

**Migration 1 — attribution:** add structured attribution storage with safe constraints and indexes; retain historical message content unchanged. Backfill only if the historical attribution text can be parsed reliably; otherwise leave historical source unknown. Do not parse guesses into campaign fields.

**Migration 2 — assessment version registry and anonymous session storage:** create tables and policies only after approved instrument definitions and privacy/retention review.

**Migration 3 — identified financing need and readiness history:** add authorised links to existing client/enquiry records, with no duplicate identity creation.

**Migration 4 — follow-up and opportunity/provider registers:** add role-scoped workflow and dated evidence.

Each migration must be reversible or have a documented forward-repair plan, include policy tests and be applied first to an isolated non-production environment. Do not run migrations directly on production under this design document.

## 9. Acceptance criteria before controlled pilot

- Anonymous assessment works without creating client, enquiry, auth or portal records.
- Identified follow-up creates or matches one prospect using the approved identity rule.
- Repeat assessment creates history and preserves the original version.
- Browser-supplied score/category is rejected or ignored; server result is authoritative.
- Assessment results are reproducible from versioned answers and calculation logic.
- A low readiness result does not block a human assistance request.
- Attribution survives a maximum-length enquiry message and remains queryable in structured fields.
- Consent, retention and analytics purposes are separately represented and tested.
- Anon cannot read other sessions or write privileged assessment results.
- Clients cannot read another client's assessments, documents or follow-up records.
- Sales sees only assigned/authorised information; Credit & Risk internal notes are not visible to Sales or clients.
- Provider details carry source, verification date and status; unverified criteria are not used as confirmed facts.
- Capital requested, service revenue, provider offer, approval and actual disbursement reconcile as separate metrics.
- Security, failure recovery, rate limiting, audit logging and rollback tests pass.
- Named Credit & Risk reviewer records explicit approval and exceptions; Founder records release decision.

## 10. Open decisions required before build

| Decision | Required owner |
|---|---|
| Final assessment questions, evidence grades, readiness dimensions, categories and result language | Credit & Risk |
| Whether any numerical readiness score is appropriate; calibration and validation standard | Credit & Risk |
| Privacy purpose, notice version, optional analytics consent, retention and anonymous-session lifetime | Founder / privacy lead |
| Follow-up ownership, response standard, task stages and lost/deferred reasons | Sales & Operations |
| Provider types, due-diligence evidence, relationship authority and provider verification cadence | Capital Partnerships |
| Attribution allowlists, campaign naming and content slug convention | Marketing |
| Permission matrix, RLS policies, server-side calculation and audit logging | Deployment + Credit & Risk |
| Migration sequence, rollback, pilot limits and release handover | Deployment; independent Credit & Risk review |

**Status:** Technical design proposal only. No database migration, assessment workflow, score, provider register or production change has been created by this document. All open decisions remain open until the named owner records a decision.
