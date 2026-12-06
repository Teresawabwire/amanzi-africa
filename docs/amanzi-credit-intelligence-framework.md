# Amanzi Africa Credit Intelligence & Risk Rating Framework
## Phase 1 implementation specification

**Status:** Approved strategic direction; implementation baseline  
**System:** Existing Amanzi Africa website, administrator portal and Supabase project  
**Working branch:** `amanzi-intelligence-phase1`

## 1. Purpose and operating principles

Build an internal, evidence-led assessment capability that evaluates (1) the underlying business and (2) the specific financing transaction separately. The two confidential assessments are consolidated into an internal A–F view and, only after authorised human review and client consent, a sanitised Financing Opportunity Profile for selected funding partners.

The system is decision support, not an autonomous lender or credit bureau. It must not issue an automatic loan approval/decline or make an adverse decision solely from an AI output.

Principles:
- Evidence before inference; every material finding records source, date, confidence and reviewer disposition.
- Separate verified facts, corroborated indicators, analytical inferences and unverified leads.
- No adverse finding based only on rumour, social-media chatter, a weak online footprint, protected characteristics or proxies for protected characteristics.
- Explainability, correction, human review, audit history and purpose limitation are mandatory.
- Do not expose internal reports or raw due-diligence notes to client users or funding partners.
- Share a minimum-necessary, sanitised profile externally only with an appropriate lawful basis and documented client authorisation.
- Keep the existing onboarding, authentication, client records, document storage and administrator portal intact.

## 2. Assessment products

### 2.1 Internal Report 01 — Amanzi Business Intelligence Assessment

Assesses enterprise viability and resilience independently of a particular loan request.

Initial scorecard (100 points; higher is stronger):
| Dimension | Weight | Main evidence |
|---|---:|---|
| Financial health and cash-flow quality | 20 | 12-month bank statements, management accounts, audited accounts, cash conversion, liquidity |
| Debt burden and repayment history | 15 | Existing facilities, schedules, repayment evidence, authorised credit information |
| Commercial ecosystem | 15 | Buyers, suppliers, contracts, receivables, concentration, payment cycles |
| Governance, management and information integrity | 15 | Registration, beneficial ownership, governance, management capability, reconciled declarations |
| Operational performance and continuity | 10 | Capacity, inventory, fulfilment, staffing, assets, production and continuity |
| Sector and macroeconomic exposure | 15 | Inflation, rates, FX, energy, commodity prices, weather, regulation, sector demand |
| Management decisions and adaptability | 10 | Expansion, capital allocation, related-party activity, cost discipline, strategy execution |
| **Total** | **100** | |

### 2.2 Internal Report 02 — Amanzi Debt & Transaction Risk Assessment

Assesses the proposed financing and its identifiable repayment source.

Initial scorecard (100 points; higher is stronger):
| Dimension | Weight | Main evidence |
|---|---:|---|
| Repayment source and cash generation | 25 | Contract cash flows, receivable collectability, operating cash flow |
| Debt service capacity and stress resilience | 20 | DSCR, cash available for debt service, downside scenarios |
| Financing purpose and amount suitability | 15 | Verified use of funds, budget, working-capital gap, amount justification |
| Tenor and repayment alignment | 15 | Cash-conversion cycle, collection dates, seasonality, amortisation profile |
| Buyer, supplier and transaction evidence | 10 | Buyer confirmation, accepted orders, invoices, delivery and supplier evidence |
| Existing obligations and priority | 10 | Current debt, security interests, repayment schedules, competing claims |
| Risk mitigants and structure | 5 | Guarantees, insurance, escrow/controlled collections, collateral where appropriate |
| **Total** | **100** | |

The dimensions and weights are versioned configuration, not hard-coded assumptions. They must be tested and calibrated before use as a predictive credit model.

## 3. A–F rating bands

| Score | Grade | Meaning |
|---:|:---:|---|
| 85–100 | A | Strong / very low observed risk |
| 75–84 | B | Good / low observed risk |
| 65–74 | C | Moderate risk; manageable weaknesses |
| 50–64 | D | Elevated risk; material mitigations needed |
| 35–49 | E | High risk; significant weaknesses |
| 0–34 | F | Very high / currently unacceptable risk |

These are provisional internal bands. They are not default probabilities, lender grades or guarantees of performance.

Business grade and transaction grade remain distinct. They must never be averaged in a way that hides a weak transaction or a weak enterprise. A final opportunity disposition should show both grades and the reasons for any difference.

## 4. Integrity controls and override workflow

Discrepancies are classified, not presumed fraudulent:
1. Administrative/clerical error — correct and record.
2. Unexplained discrepancy — request clarification.
3. Material inconsistency — escalate and corroborate.
4. Evidence-supported deliberate misrepresentation — serious integrity flag and independent review.
5. Established fraud or other legally substantiated event — integrity override, legal/compliance review and documented decision.

An integrity override blocks automatic progression to partner-profile generation until an authorised reviewer records a reasoned disposition. The subject must have a fair opportunity to explain or correct material inaccuracies where appropriate. A numerical score cannot compensate for a substantiated material integrity issue.

## 5. External and alternative intelligence

Permitted sources may include official registries, regulator publications, macroeconomic and sector datasets, licensed credit information (with lawful access and required consent), public procurement data, credible news, supplier/buyer confirmations, market price observations, weather data and client-authorised transaction records.

Every signal must store:
- source name and source type;
- source URL or document reference where available;
- observed/published date and retrieval date;
- geography and sector relevance;
- whether the source is official, licensed, client-provided, corroborated or indicative;
- confidence level and corroboration status;
- the affected risk dimension and the rationale.

Unverified social-media content, rumours, allegations and sentiment are investigation leads only. They cannot independently lower a rating or create an integrity flag. Avoid personal-life surveillance and any inference about protected or sensitive personal characteristics.

## 6. Stress testing and early warning

The transaction assessment should calculate, using deterministic and reviewable financial formulas:
- cash available for debt service;
- DSCR and break-even turnover;
- working-capital funding gap and cash conversion cycle;
- liquidity runway;
- customer/supplier concentration;
- rate, FX, price, input-cost and collection-delay sensitivity.

Scenarios should be tailored to the business and sector (base, moderate downside, severe downside and relevant sector/counterparty shock). Scenario assumptions must be explicit and sourced. AI may explain and identify patterns; validated calculation code performs the financial calculations.

Early-warning indicators are monitoring alerts requiring review, not automatic adverse decisions.

## 7. Sanitised external document — Financing Opportunity Profile

Generated only after human approval and recorded client authorisation. Include only necessary, verified information:
- business overview and sector;
- financing amount, purpose and proposed instrument;
- verified financial summary and repayment source;
- Business Intelligence grade and Transaction Risk grade, with rating date and methodology version;
- material risks expressed neutrally and corresponding mitigants;
- evidence coverage and limitations;
- proposed structure and outstanding conditions.

Exclude raw KYC documents, personal identifiers not necessary for the financing purpose, internal investigative notes, unverified allegations, AI chain-of-thought, internal reviewer comments and sensitive personal data. Funding partners make their own independent credit decisions.

## 8. Proposed data model

Use a non-exposed `private` schema for internal assessment data. Keep existing `public.clients`, `public.public_enquiries`, `public.client_documents` and storage paths as the source of client/document identity. Proposed entities:

- `private.risk_assessments`: client, assessment type (business/transaction), status, score, grade, model version, prepared/reviewed/approved timestamps, reviewer, evidence coverage and summary.
- `private.risk_score_components`: assessment, dimension, weight, raw score, weighted score, rationale and evidence coverage.
- `private.risk_findings`: assessment, category, severity, finding status, fact/inference classification, confidence, source, observed date, rationale, reviewer disposition and resolution.
- `private.risk_external_signals`: source metadata, sector/geography, signal type, date, confidence, corroboration and lifecycle.
- `private.risk_model_versions`: version, effective date, score bands, weights, methodology notes and validation status.
- `private.financing_opportunity_profiles`: approved assessment references, sanitised payload, client authorisation, recipient/share record, expiry/revocation and generation audit.

All internal tables require RLS and strict administrator-only access. Do not expose them to anon or client roles. Client-facing portal must not query these tables. Access should be mediated by authenticated, role-checked server-side functions/Edge Functions. Do not place service-role secrets in browser code.

## 9. Implementation sequence

1. Complete schema and access-control design; confirm development environment.
2. Implement versioned scorecard configuration and private data tables.
3. Add administrator-only assessment workflow and evidence register.
4. Add deterministic financial calculations and stress-test outputs.
5. Add AI-assisted narrative analysis with source-bound findings and human review.
6. Generate the two internal reports.
7. Generate the sanitised partner profile with explicit authorisation and approval.
8. Test role separation, client isolation, audit trails, correction workflow and report redaction.
9. Pilot on synthetic/test cases first; calibrate using appropriately governed historical outcomes before live scoring.

## 10. Acceptance criteria

- Existing client onboarding, portal, documents and payments continue to work.
- No client or anonymous account can read internal assessments or risk findings.
- Every score can be reconstructed from a stored model version, components and evidence.
- Every material external signal is traceable to a source and date.
- Business and transaction grades remain separately visible.
- Integrity overrides require human review and documented rationale.
- External profile generation is blocked until approval and client authorisation.
- Sanitisation tests confirm internal notes and sensitive identifiers are excluded.
- No unvalidated model output is represented as a probability of default or formal credit decision.
