# Amanzi Africa — Internal Assessment & Reporting Framework

## Confidentiality boundary
Two separate internal reports are maintained for each assessment engagement:
1. **Business Intelligence Report (BIR):** who the business is, how it operates, commercial context, management capability, financial information quality, value-chain position and material dependencies.
2. **Debt & Transaction Risk Report (DTR):** the specific financing request or transaction, purpose and use of funds, cash-conversion path, repayment source, affordability, tenor alignment, counterparty performance, documentation integrity, mitigants and residual risks.

Neither report is client-facing or automatically shared with a lender, investor, grant-maker or other partner. Sharing requires a separate authorised decision and a purpose-specific, sanitised extract. A self-assessment is not evidence verification.

## Rating method
Use an evidence-led 0–100 score per report, with domain weights totalling 100%. Each domain is scored 0–5:
- 0 = absent / not evidenced
- 1 = materially weak
- 2 = weak or inconsistent
- 3 = adequate, with identifiable gaps
- 4 = strong and supported
- 5 = strong, current and independently corroborated

Domain weighted contribution = (domain score / 5) × domain weight.

Indicative letter bands (internal triage only):
- A: 90–100
- B: 80–89.99
- C: 70–79.99
- D: 60–69.99
- E: 50–59.99
- F: below 50

Do not describe these as external credit ratings, probability of default, or a financing approval. “Not assessed” must be used where there is insufficient evidence to score responsibly.

## Business Intelligence Report domains
| Domain | Weight | Key analysis |
|---|---:|---|
| Ownership, governance & compliance | 15% | Legal identity, beneficial ownership, decision rights, statutory standing, governance controls |
| Business model & operating capacity | 20% | Products/services, capacity, assets, people, processes, operating constraints |
| Commercial position & value chain | 25% | Buyers, suppliers, concentration, contracts, market position, sector and geographic exposure |
| Financial performance & information quality | 25% | Revenue quality, margins, working capital, cash conversion, records, reconciliations |
| Management capability & resilience | 15% | Leadership depth, controls, continuity, risk ownership, systems and reporting discipline |

## Debt & Transaction Risk Report domains
| Domain | Weight | Key analysis |
|---|---:|---|
| Purpose, structure & use of funds | 15% | Amount, instrument fit, drawdown logic, use-of-funds traceability |
| Repayment source & cash conversion | 25% | Primary/secondary repayment, timing, buyer receipts, collection certainty |
| Affordability & leverage | 20% | Existing debt, cash available for debt service, downside capacity, debt maturity |
| Transaction / counterparty performance | 15% | Contract enforceability, buyer quality, delivery, acceptance, dispute and dilution risks |
| Tenor, security & risk mitigants | 15% | Tenor fit, security availability, guarantees, insurance, covenants and mitigants |
| Evidence integrity & execution readiness | 10% | Document completeness, consistency, verification, conditions precedent |

## Mandatory red-flag handling
Flags are not averaged away by a high score. Record severity (critical/high/moderate/low), evidence source, date, owner and required action. Examples include:
- material identity, ownership or document inconsistency;
- suspected falsification or unexplained alterations;
- unresolved legal, regulatory, sanctions or fraud concerns;
- repayment dependent on an unverified or disputed receivable;
- material arrears, undisclosed borrowing or cash-flow shortfall;
- transaction does not reconcile across order, invoice, delivery/acceptance and buyer confirmation;
- related-party or conflict-of-interest exposure not transparently disclosed.

A critical flag triggers **HOLD — mandatory human review**. It does not automatically imply misconduct or a final decline. Pause progression until appropriately verified and escalated. High-risk flags require documented mitigants and senior review.

## Evidence discipline
Every material conclusion should record: source/document, period/date, who supplied it, verification status (unverified / checked for consistency / independently confirmed), finding, confidence and limitation. Separate fact, management representation, analyst inference and outstanding question. Never fill a missing fact with an assumption.

## Outputs
Each report should include: executive summary; business/transaction profile; domain scores and rationale; risk register; evidence gaps; mitigants; recommendations; decision gates; review history; assessor and report version. Recommendations are one of: proceed to deeper review, proceed subject to conditions, remediate and reassess, hold pending verification, or not currently suitable for the proposed structure. These are internal workflow recommendations only.

## Access and data protection
Report records belong in the non-exposed `private` schema. Browser clients must never receive the Supabase service-role key or query private tables directly. The Edge Function must verify the caller's Supabase Auth session and confirm `public.profiles.role = 'admin'` server-side before any read/write. Keep RLS enabled, deny anon/authenticated table grants, record view/export/write events, and avoid storing unnecessary identity or bank-account details in JSON report payloads. Store source documents only in the existing private document bucket with its own access checks.
