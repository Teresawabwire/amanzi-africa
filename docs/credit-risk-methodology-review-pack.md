# Credit & Risk Methodology Review Pack — AA-CR-MC-001 v1.0

**Entity:** Amanzi Africa Agritech Limited  
**Review scope:** Shared financial computation modules and integrated synthetic Credit Assessment foundation  
**Authority:** Credit & Risk Methodology Clearance AA-CR-MC-001 v1.0, dated 29 December 2026  
**Development branch:** `feature/shared-financial-engine-foundation`  
**Pull request:** https://github.com/Teresawabwire/amanzi-africa/pull/31  
**Current head:** `346e5c919fc034d2dd0470fa16da2ff972b66c97`  
**Status:** APPROVED WITH CONDITIONS — CONTROLLED DEVELOPMENT AND INTEGRATION TESTING ONLY

## 1. Purpose of this review pack

This pack consolidates the implementation evidence for Credit & Risk's independent technical and methodology review. It is not a production-use approval, credit policy, risk appetite statement or authority to process client information.

Credit & Risk is requested to review the implementation against AA-CR-MC-001 v1.0, independently recalculate material formulas, challenge assumptions and proxies, inspect exception handling, record defects and issue a written validation conclusion.

## 2. Implementation inventory

### Financial calculations and interpretation
- `financial-engine.js` — DIO, DSO, DPO, CCC, net operating working capital and five-day illustrative cash movement.
- `financial-analysis.js` — statement subtotals, balance-sheet and cash-flow reconciliations, ratios, explanations and limitations.
- `cfads-reconciliation.js` — explicit CFADS starting cash-flow figure plus signed, sourced adjustments; no inferred bridge.
- `facility-scenarios.js` — equal monthly amortisation, base repayment and explicit stress scenarios.
- `financial-interpretation.js` — source-aware metric guidance, comparison flags and human-review guardrails.

### Assessment evidence and controls
- `assessment-records.js` — evidence lineage, source types, verification/review states, analyst adjustments and assessment case records.
- `risk-taxonomy.js` — twelve risk categories and descriptive likelihood/impact scales; no calibrated aggregate score.
- `credit-controls.js` — proposed covenant records, pre-drawdown verification records and monitoring/early-warning observations.
- `integrated-credit-assessment.js` — synthetic integration of the modules into a 16-section assessment object.

## 3. Methodology and control documentation

- `docs/financial-engine-methodology.md`
- `docs/master-financial-computation-register.md`
- `docs/cfads-reconciliation-methodology.md`
- `docs/financial-interpretation-library.md`
- `docs/assessment-record-model.md`
- `docs/risk-taxonomy-and-classification.md`
- `docs/independent-calculation-verification-register.md`
- `docs/integrated-credit-assessment-synthetic-fixture.md`
- `docs/financial-engine-exception-register.md`
- `docs/financial-methodology-change-log.md`

## 4. Automated test evidence

The repository workflow is `.github/workflows/financial-engine-tests.yml`; it executes `node --test tests/*.test.js` using Node.js 20.

The latest completed test run for the current calculation-code state is GitHub Actions run **52516913034**, with the `node-tests` job and “Run synthetic calculation tests” step successful. The tested code commit is `191ca3e89bc5b3cb33095a4745068506e9923ec9`. Subsequent commits through current head `346e5c9` updated documentation only; no calculation code changed after the successful test run.

Test files include:
- `tests/financial-engine.test.js`
- `tests/financial-analysis.test.js`
- `tests/facility-scenarios.test.js`
- `tests/cfads-reconciliation.test.js`
- `tests/financial-interpretation.test.js`
- `tests/assessment-records.test.js`
- `tests/risk-taxonomy.test.js`
- `tests/credit-controls.test.js`
- `tests/integrated-credit-assessment.test.js`
- `tests/independent-calculation-verification.test.js`

The independent calculation pack contains 16 reference cases (V01–V16). Additional boundary tests cover missing/blank/boolean inputs, zero denominators, impossible dates, unsupported verification states, negative cash-flow observations, and invalid facility assumptions.

**Important distinction:** automated tests demonstrate only that the encoded assertions passed. They do not constitute Credit & Risk's independent recalculation, methodology sign-off, browser QA or production-use clearance.

## 5. Synthetic report and test-data restriction

The integrated fixture is `SYN-AA-2026-001`. It uses synthetic KES values only and includes all 16 sections required by the clearance. Four source-aware interpretation records (revenue, CCC, CFADS and DSCR) are integrated into section 3.

The report is marked `NOT_FOR_CLIENT_OR_LENDER_USE`; production use is false; human review is required. Risk ratings remain uncalibrated, proposed covenants remain unapproved and pre-drawdown conditions remain unverified.

No real client financial records, uploads, OCR or third-party AI processing are used.

## 6. Credit & Risk review checklist

Credit & Risk is requested to record a finding and supporting workpaper reference for each item:

1. Formula definitions, input requirements, units, periods and day-count conventions.
2. DIO/DSO/DPO treatment, average balances and approved proxy hierarchy.
3. CCC applicability by business model and seasonal interpretation.
4. Financial statement classifications, reconciliation logic and zero-denominator handling.
5. CFADS definition, signed adjustments, source evidence, period alignment and double-counting controls.
6. DSCR period matching and inclusion of existing and proposed debt service.
7. Facility repayment assumptions, excluded fees/structures and stress-case design.
8. Source classifications, verification states, analyst adjustments and human-review controls.
9. Interpretation prompts, comparison rules and limitations.
10. Risk taxonomy, likelihood/impact definitions, calibration requirements and residual-risk treatment.
11. Covenant measurement, evidence, reporting frequency, breach triggers and remedial processes.
12. Pre-drawdown evidence and independent verification controls.
13. Monitoring indicators, early-warning triggers and escalation ownership.
14. Integrated report completeness, traceability, limitations and human decision records.
15. Test coverage, edge cases, defects and required additional test scenarios.
16. Outstanding exceptions, methodology changes and production release prerequisites.

For every material formula, independently recalculate the result from the stated synthetic inputs and record: formula, input values, independent expected output, implementation output, variance/tolerance, reviewer, date, workpaper reference and disposition.

## 7. Required Credit & Risk response

Please issue a written response that:
- Identifies each reviewed module and methodology document.
- Records approved, conditionally accepted, rejected or requiring revision items with reasons.
- Lists defects and required corrections with severity, owner and acceptance criteria.
- Confirms any approved definitions/proxies and identifies policy decisions reserved for the Founder.
- States whether the evidence is sufficient for further controlled development testing.
- Does **not** imply production-use clearance unless a separate, explicit production validation and clearance is issued.

## 8. Release and governance boundaries

Until separate written production-use clearance and Founder release approval:
- Keep PR #31 as draft; do not merge.
- Do not deploy to production or alter production configuration.
- Do not change Supabase schema, Storage or RLS.
- Do not enable real client uploads, document extraction, OCR or third-party AI processing.
- Do not activate autonomous credit decisions, lending thresholds, automated pass/fail, covenant approvals or pre-drawdown acceptance.
- Do not use the synthetic assessment for a real client, lender or funding decision.

## 9. Development preview

Latest preview deployment is READY for the current documentation head:
https://amanzi-africa-mx71fwi4n-teresagaudensiaabongowabwire-1496.vercel.app

Preview readiness is not rendered browser QA, Credit & Risk approval or production-use clearance.

## 10. Reviewer sign-off record

| Field | Credit & Risk completion |
|---|---|
| Lead reviewer | |
| Independent calculation reviewer(s) | |
| Review date | |
| Workpaper / evidence reference | |
| Defects and exceptions register reference | |
| Methodology conclusion | |
| Controlled testing conclusion | |
| Production-use clearance issued? (Yes/No; attach separate signed approval) | |
| Reviewer signature / approval record | |

**Current governance conclusion:** AA-CR-MC-001 v1.0 authorises controlled development and integration testing only. This review pack requests independent validation; it does not change that status.
