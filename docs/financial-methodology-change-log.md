# Methodology and implementation change log

**Reference methodology:** AA-CR-MC-001 v1.0  
**Scope:** Development implementation records only. This log does not approve methodology for production use.

| Date | Component / version | Change | Evidence | Governance status |
|---|---|---|---|---|
| 29 Dec 2026 | Shared working-capital engine 1.0.0 | Reusable DIO, DSO, DPO, CCC, NOWC and five-day illustrative cash movement calculations. | financial-engine.js; financial-engine tests; financial-engine methodology documentation. | Development baseline; Credit & Risk validation outstanding. |
| 29 Dec 2026 | Financial analysis 0.1.0 | Income statement, balance sheet, cash flow, debt-service calculations, ratios, explanations, zero-denominator availability and limitations. | financial-analysis.js; financial-analysis tests. | Development baseline; Credit & Risk validation outstanding. |
| 29 Dec 2026 | Facility scenarios 0.1.0 | Equal monthly amortisation, base repayment outputs, DSCR and explicit stress scenarios. | facility-scenarios.js; facility scenario tests. | Illustrative only; assumptions and limitations disclosed. |
| 29 Dec 2026 | Assessment evidence model 1.0.0 | Financial input lineage, source classification, verification and review states, assessment case, linked risk evidence, proposed covenants and unverified pre-drawdown conditions. | assessment-records.js; tests; model documentation. | Application-level synthetic development model only. |
| 29 Dec 2026 | Risk taxonomy 1.0.0 | Twelve risk categories and descriptive five-level likelihood/impact scales; no calibrated score or automatic rating. | risk-taxonomy.js; tests; taxonomy documentation. | Calibration and independent review outstanding. |
| 29 Dec 2026 | Credit controls | Proposed covenant register, pre-drawdown verification and monitoring/early-warning records. | credit-controls.js; tests and supporting documentation. | No automatic approval, waiver or acceptance. |
| 29 Dec 2026 | CFADS reconciliation 1.0.0 | Explicit signed adjustment bridge with rationale, source reference and verification state. | cfads-reconciliation.js; tests; methodology documentation. | Case-specific bridge; Credit & Risk validation outstanding. |
| 29 Dec 2026 | Integrated synthetic assessment | Connected computation, CFADS, evidence, risk and controls into a 16-section synthetic report with production-use guardrails. | integrated-credit-assessment.js; tests; synthetic fixture documentation. | Not for client or lender use. |
| 29 Dec 2026 | Independent calculation pack | Added 16 synthetic expected-output cases and an independent verification register. | tests/independent-calculation-verification.test.js; docs/independent-calculation-verification-register.md. | Automated assertions passed on prior tested commit; independent reviewer sign-off still required. |
| 29 Dec 2026 | Financial interpretation 1.0.0 | Added source-aware metric prompts, period/currency comparison flags, missing/zero/negative value handling and human-review guardrails. | financial-interpretation.js; tests/financial-interpretation.test.js; docs/financial-interpretation-library.md. | Initial CI assertion corrected; calendar-date validation hardened; final run pending on latest branch head. |
| 29 Dec 2026 | Integrated interpretation records | Connected four source-aware synthetic interpretation observations (revenue, CCC, CFADS and DSCR) to section 3 of the integrated report; preserved human-review and non-decision guardrails. | integrated-credit-assessment.js; tests/integrated-credit-assessment.test.js; docs/integrated-credit-assessment-synthetic-fixture.md. | Synthetic only; Credit & Risk validation outstanding. |
| 29 Dec 2026 | Edge-case validation hardening | Rejected null, blank and boolean working-capital inputs; added strict CFADS calendar-date and verification-state validation; expanded financial analysis, facility and CFADS boundary tests. | financial-engine.js; cfads-reconciliation.js; tests/financial-engine.test.js; tests/financial-analysis.test.js; tests/facility-scenarios.test.js; tests/cfads-reconciliation.test.js. | Development-only; latest CI run pending. |
| 29 Dec 2026 | Credit & Risk review pack | Consolidated implementation inventory, automated verification evidence, reviewer checklist, outstanding exceptions, governance boundaries and sign-off record for independent review. | docs/credit-risk-methodology-review-pack.md. | Review request only; Credit & Risk conclusion outstanding. |
| 29 Dec 2026 | Master computation and exception registers | Consolidated formula definitions, inputs, assumptions, test mapping, open validation items and resolved development observations. | docs/master-financial-computation-register.md; docs/financial-engine-exception-register.md. | Review aids only; not production approval. |

## Change control

1. Changes to formulas, definitions, source classifications, interpretation prompts, assumptions or calculation behaviour must be version-controlled and documented.
2. Material methodology changes require Credit & Risk review and any Founder approval reserved by AA-CR-MC-001.
3. Tests must include independently derived expected outputs and relevant exception cases.
4. A passing automated test suite confirms only the assertions executed on that commit.
5. A preview deployment marked READY is not browser QA or production-use clearance.
6. No merge, production deployment, live client assessment, client document ingestion or third-party OCR/AI processing is authorised by this log.

| 30 Dec 2026 | Independent calculation pack v1.1 | Expanded selected independent expected-output assertions from 16 to 28, adding EBIT, profit before tax, quick assets/ratio, liabilities-to-equity/assets, interest coverage, closing-balance returns and five-day working-capital illustrations. | tests/independent-calculation-verification.test.js; docs/independent-calculation-verification-register.md; docs/credit-risk-independent-review-workpaper-template.md. | Synthetic automated assertions only; independent Credit & Risk recalculation/sign-off remains outstanding. |

| 30 Dec 2026 | Independent calculation pack v1.2 | Expanded selected expected-output assertions from 28 to 34, adding a CFADS bridge, zero-rate monthly payment/total repayment/interest, explicit 20% stressed CFADS and 15% stressed monthly payment. | tests/independent-calculation-verification.test.js; docs/independent-calculation-verification-register.md; docs/credit-risk-independent-review-workpaper-template.md. | Synthetic automated assertions only; independent Credit & Risk recalculation/sign-off remains outstanding. |
