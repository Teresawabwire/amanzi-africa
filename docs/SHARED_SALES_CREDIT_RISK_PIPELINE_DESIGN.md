# Amanzi Africa Shared Sales, Credit & Risk Operating Pipeline

**Status:** Design baseline for implementation and testing. No production schema or client data has been changed by this document.

## 1. Objective

Create one controlled operating record from first enquiry through qualification, document collection, independent credit assessment, founder decision, financing outcome and impact monitoring. The system must reduce duplicate capture and prevent the Founder from becoming the routine messenger between teams.

## 2. Existing system baseline (verified 10 December 2026)

The active Supabase project is healthy. Current public tables include `public_enquiries`, `clients`, `client_documents`, `engagements`, `services`, `invoices`, `payment_schedule`, `admin_notifications` and `profiles`. RLS is enabled on the listed public tables.

- Public enquiries currently have a simple status: `new`, `contacted`, `qualified`, `converted` or `closed`.
- New enquiries are linked to a prospective client record by the existing `process_new_enquiry()` trigger and create an admin notification.
- Profiles currently have only one administrator and client profiles. The role constraint permits `admin`, `client_admin`, `finance_ops` and `client`; no Sales, Marketing or Credit & Risk staff profiles are present.
- The only active Edge Function found is `invite-client`. No enquiry acknowledgement / Calendly email function was found.
- There are no dedicated credit assessment, Hasibu passport, document request, pipeline audit-event or impact measurement tables yet.

## 3. Proposed single-record workflow

Use the existing enquiry and client identifiers as the shared keys. Do not create a second CRM prospect for an existing enquiry or client.

1. **Marketing — lead origin and campaign context**
   - Capture source, campaign, audience segment and consent context.
   - Access campaign attribution and permitted lead summaries, not confidential financial documents or credit analysis.
2. **Sales — qualification and client relationship**
   - Own first response, qualification, client communication, follow-up dates and document requests.
   - Maintain a clear next action and accountable owner for every open prospect.
3. **Credit & Risk — independent assessment**
   - Receive a qualified case with a stable enquiry/client reference and the evidence supplied.
   - Record analysis, risk factors, mitigants, conditions and a recommendation independently of Sales.
   - Return missing-document requirements to Sales for client follow-up without transferring credit judgement to Sales.
4. **Founder — reserved decisions**
   - Review recommendations, exceptions, material risks, proposed structures and matters requiring approval.
   - Record the decision, rationale, conditions and date. A recommendation is not an approval.
5. **Website / Operations — source records**
   - Keep enquiry, client, document, engagement and payment references aligned.
   - Send acknowledgement and booking instructions after an enquiry; send the correct checklist through the agreed workflow after booking.
6. **Monitoring — outcomes and impact**
   - Track financing outcome and post-engagement performance.
   - Measure impact using defined indicators, baselines, targets, actuals, periods, evidence and verification status.

## 4. Minimum data model to implement

| Record | Purpose | Minimum controls |
|---|---|---|
| Pipeline ownership fields / pipeline record | One accountable owner, team, stage, lead source, priority and next action per prospect | Unique link to enquiry/client; no duplicate prospect creation |
| Pipeline events | Timestamped handovers, status changes, requests and decisions | Append-only audit history; actor and event type |
| Document requests | Checklist item, reason, requester, assigned Sales owner, due date and received/accepted status | No sensitive document contents in notification text |
| Credit assessments | Independent review, risk grade, repayment analysis, mitigants, conditions and recommendation | Credit & Risk and Founder access; Sales sees only workflow status and requested evidence |
| Hasibu passports | Versioned evidence-backed assessment output | Version, author, review status, source references, date and approval boundary |
| Impact measurements | Baseline, target, actual, unit, period, methodology, evidence and verifier | Separate measured, estimated and unverified values; no unsupported impact claims |

The exact schema and field constraints will be written as a reviewed migration after the access model is settled. The existing `public_enquiries.status` remains a high-level intake status; it should not be overloaded to represent every departmental workflow state.

## 5. Role and access model

Extend staff roles only when the named staff accounts and responsibilities are confirmed. Proposed roles: `marketing`, `sales`, `credit_risk`, plus existing `admin` and `finance_ops`. Client roles remain separate.

- **Marketing:** campaign attribution and approved lead-level fields; no client financial statements, private documents, credit opinions or passport details.
- **Sales:** assigned leads, client contact details, follow-up, document request status and non-confidential workflow status.
- **Credit & Risk:** referred cases, relevant financial and transaction evidence, assessments and passport preparation.
- **Founder/admin:** full oversight, approvals, exceptions and audit trail.
- **Clients:** only their own records and permitted documents.

Implement least-privilege RLS for every new table. Never rely on hiding a portal tab as an access control. Avoid using editable user metadata for staff authorization. Test both allowed and denied access for every role before production.

## 6. Hasibu passport and impact evidence standard

Every passport should distinguish:
- Verified source evidence from client declarations and third-party estimates.
- Financial / repayment risk from operational, counterparty, market, climate and concentration risks.
- Findings from assumptions, mitigants, conditions and recommendations.
- Credit recommendation from the Founder’s decision and from any lender’s independent decision.

Minimum impact record:
- Indicator name and precise definition.
- Baseline value, date and source.
- Target value and target period.
- Actual value, measurement date and period.
- Unit and calculation methodology.
- Evidence reference and evidence owner.
- Verification method, verifier and verification date.
- Data-quality rating and limitations.

Potential indicator families include producer / SME reach, jobs supported, women- and youth-led enterprise participation where lawfully and voluntarily collected, producer payment timeliness, market access, post-harvest loss, income / sales change, finance mobilised and resilience outcomes. Select indicators only where relevant and measurable; do not infer sensitive attributes or claim causality without a defensible method.

## 7. Implementation and acceptance sequence

1. Confirm named staff roles and account owners; do not create or invite staff accounts automatically.
2. Prepare a migration and RLS policy matrix; run it first in a non-production Supabase development branch if available and cost-approved.
3. Create the minimal pipeline, handover, document request, assessment, passport and impact tables with foreign keys and audit timestamps.
4. Add a small role-aware portal workflow; preserve current client portal and admin functions.
5. Test role access, duplicate enquiry handling, reassignment, missing-document loops, assessment independence, founder decision gates and audit history.
6. Connect acknowledgement email and Calendly booking only after sender identity, approved copy, provider credentials and deduplication behavior are confirmed.
7. Run a pilot on a small set of existing cases; reconcile counts and records before wider use.
8. Release only after Founder approval and a rollback plan.

## 8. Release gates

- No production schema changes until the migration, RLS matrix and rollback are reviewed.
- No staff invitations until the role owners are confirmed.
- No client financial data exposed to Marketing or unauthorised Sales users.
- No automated credit approval; Credit & Risk remains independent and the Founder retains reserved decisions.
- No external emails sent from a new automation until copy, recipient logic, deduplication and delivery tests pass.
- No impact claim presented as verified without evidence and a recorded verification method.

## 9. Current blockers to an earlier launch

1. No dedicated shared pipeline or departmental staff roles in the current schema.
2. No Credit & Risk assessment or Hasibu passport tables.
3. No document request workflow assigned back to Sales.
4. No enquiry acknowledgement / booking email automation found in the active Edge Functions.
5. No end-to-end role-permission test or live client journey test completed for these proposed workflows.

**Recommended build order:** establish the data and permissions foundation first, then the Sales handover and Credit & Risk screens, then Hasibu/impact reporting, then acknowledgement/booking automation. This avoids building a polished interface on top of an ungoverned data model.
