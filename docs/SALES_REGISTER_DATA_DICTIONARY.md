# Amanzi Africa Sales Working Register — Data Dictionary and Operating Rules

**Status:** Proposed implementation specification. This is documentation only; it does not create tables, alter permissions, import client records or change production.

## 1. Design rule

The register is a controlled working view over the existing enquiry/client identity, not a second CRM. The existing `public_enquiries.id` and `clients.id` remain the source identifiers. An enquiry may be linked to one client using the existing `client_id`; repeat enquiries from an existing client must be linked to the same client record after a duplicate check.

Never put bank account numbers, identity numbers, full document contents, passwords, private Drive URLs or credit opinions into the Sales register or notification messages. Store documents only in the private client document workflow.

## 2. Sales register fields

| Field | Type / allowed values | Required | Purpose / rule |
|---|---|---:|---|
| enquiry_id | UUID FK to public_enquiries | Yes for enquiry-led cases | Stable intake reference; unique where one active pipeline case per enquiry is intended |
| client_id | UUID FK to clients | Yes once linked | Reuse existing client; do not create duplicate prospects |
| relationship_owner_id | UUID FK to profiles/auth user | Yes for open cases | One accountable Sales owner |
| team_queue | marketing, sales, credit_risk, operations, founder | Yes | Current accountable queue; not a substitute for owner |
| pipeline_stage | new, first_response_due, contacted, discovery, qualified, proposal, engaged, document_collection, referred_to_credit, financing_progress, won, lost, nurture | Yes | Operational stage; distinct from public enquiry status |
| lead_source | website, referral, linkedin, x, facebook, instagram, tiktok, event, existing_client, other | Yes | Acquisition source |
| campaign_code | short text | No | Campaign attribution; no free-form sensitive details |
| service_interest | text / service catalogue reference | Yes | Initial requested service |
| financing_need_amount | numeric | No | Client-stated amount only; record currency separately |
| financing_need_currency | ISO currency code | No | Currency of stated financing need |
| use_of_funds_summary | short text | No | Brief client-stated purpose; avoid sensitive data |
| commercial_trigger | contract, purchase_order, invoice_receivable, seasonal_cycle, expansion, other, unknown | No | What creates the financing need |
| decision_maker_confirmed | boolean | No | Whether decision-maker is known |
| decision_maker_role | short text | No | Role/title only unless contact detail is needed in the protected client record |
| urgency_date | date | No | Client-stated business deadline, not an invented urgency |
| qualification_status | pending, qualified, not_qualified, nurture | Yes | Sales qualification result |
| qualification_reason | controlled short text | Conditional | Evidence-based reason; avoid credit conclusions |
| next_action | short text | Yes while open | One specific next step |
| next_action_due_at | timestamptz | Yes while open | Follow-up date/time |
| last_contacted_at | timestamptz | No | Contact history summary |
| handover_status | not_ready, ready, referred, returned_for_information, accepted_by_credit, closed | Yes | Explicit Sales-to-Credit & Risk handover |
| handover_at | timestamptz | No | Handover timestamp |
| created_at / updated_at | timestamptz | System | Audit timestamps |
| closed_reason | not_proceeding, no_response, no_current_need, duplicate, outside_scope, other | Conditional | Required when lost/closed |

Do not store an inferred credit score or a “bankable” label in this Sales register. The existing file-name category coverage score is a document-readiness signal only and should be retained separately with its methodology and date.

## 3. Sales qualification checklist

A case can be marked Sales-qualified only when the following are recorded, or explicitly marked unknown with a follow-up action:

1. Client identity and business activity are understood.
2. The business need and intended use of funds are stated by the client.
3. The approximate amount and currency are recorded where financing is sought.
4. A commercial trigger is identified (for example, an order, receivable, seasonal cycle or expansion).
5. Timing and urgency are understood.
6. The decision-maker and contact route are known.
7. The client understands the relevant Amanzi service, fee and next step.
8. The client has agreed to proceed to the next stage.

Qualification is not credit approval or a promise of financing. Sales must not assign a risk grade, recommend approval or promise lender outcomes.

## 4. Handover packet to Credit & Risk

Sales sends a structured referral containing only:

- enquiry_id and client_id;
- business name and verified contact route;
- stated financing amount, currency and use;
- commercial trigger and relevant transaction reference;
- stated timing;
- service/mandate status;
- checklist/document availability status;
- specific questions requiring Credit & Risk review.

Credit & Risk acknowledges acceptance or returns a structured missing-information request. Sales owns client follow-up. Credit & Risk owns the assessment, risk judgement, conditions and recommendation. Founder approval remains a separate recorded decision.

## 5. Document request workflow

Each requested item is a separate request record with:

- request_id, client_id, optional engagement_id and related enquiry_id;
- document_category and plain-language request description;
- reason for request;
- requested_by and assigned_sales_owner_id;
- requested_at, due_at, received_at and reviewed_at;
- status: requested, received, under_review, accepted, rejected, waived;
- rejection / clarification reason;
- private storage document reference only after upload.

A request notification to Sales should state the client, category, due date and action—not disclose document contents. Credit & Risk may request evidence; Sales communicates and follows up; client uploads through the authenticated private channel.

## 6. Access matrix

| Data area | Marketing | Sales | Credit & Risk | Founder/admin | Client |
|---|---|---|---|---|---|
| Campaign source and attribution | Read/write permitted fields | Read | Read referral context | Full | Own submitted attribution only |
| Contact and pipeline stage | Limited lead summary | Assigned cases | Referred cases | Full | Own status summary only |
| Sales qualification | Read summary | Assigned cases | Read referral packet | Full | No internal notes |
| Document request status | No | Assigned cases | Create/review requests | Full | Own requests |
| Private financial documents | No | No by default; only explicitly approved limited metadata | Referred cases | Full | Own permitted documents |
| Credit assessment and Hasibu passport | No | No; workflow status only | Create/review | Full and reserved decision | Only approved client-facing outputs |
| Impact measurements | Aggregate/de-identified only | Relevant client follow-up fields | Evidence and methodology | Full | Own permitted outcomes |
| Audit events | No | Own actions / assigned cases | Own actions / referred cases | Full | Own permitted activity history |

Access must be enforced by database RLS and server-side authorization, not by hiding UI elements. Staff authorization must use trusted server-controlled role data, never editable user metadata. Client access remains restricted to their own records.

## 7. Workflow controls and service standards

- Every open case has exactly one accountable owner, one current stage, one next action and one due date.
- New website enquiries enter the existing enquiry process; duplicate matching uses normalized email plus organisation/contact review, not email alone where ambiguity exists.
- First response target: within one business day. This is a proposed internal service standard, not a claim about current performance.
- Sales reviews overdue actions daily and pipeline ownership weekly.
- Credit & Risk records acceptance/return of each referral and does not inherit Sales targets or incentives that compromise independence.
- Founder decisions are recorded separately from analyst recommendations.
- Stage changes, reassignment, document requests, handovers and decisions create append-only audit events.
- Closed/lost cases retain history; do not hard-delete operating records to tidy a dashboard.

## 8. Initial pilot acceptance tests

1. A new enquiry creates or links to one prospective client; no duplicate client is created.
2. A repeat enquiry from an existing client is linked correctly and remains separately traceable.
3. Every open case requires owner, stage, next action and due date.
4. Sales cannot read private financial document objects or Credit & Risk assessment fields.
5. Marketing cannot read client financial documents, risk opinions or Hasibu passport details.
6. Credit & Risk can access only cases referred to its queue and permitted evidence.
7. A missing-document request is routed to the assigned Sales owner without exposing file contents.
8. A referral cannot be treated as accepted until Credit & Risk acknowledges it.
9. A recommendation cannot be represented as Founder approval or lender approval.
10. Client users can access only their own permitted records and files.
11. Audit history records actor, timestamp, entity, event and before/after state for material changes.
12. Duplicate email/event processing does not create duplicate records or duplicate acknowledgement sends.

## 9. Build sequence and release boundary

1. Confirm named staff accounts, role owners and who may act as backup.
2. Map the fields above to the verified existing Supabase schema and identify what can be reused.
3. Prepare a migration, RLS policy matrix and rollback plan.
4. Test in a cost-approved non-production environment; do not assume a development branch is free.
5. Pilot with a small set of cases using synthetic or approved test data.
6. Review permission-denial tests and audit logs before loading real client records.
7. Founder reviews the pilot evidence and explicitly approves production release.

**Not authorised by this specification:** production schema changes, role changes, staff invitations, bulk import of client data, outbound client contact, or production release.
