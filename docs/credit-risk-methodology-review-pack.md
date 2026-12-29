# Credit & Risk Methodology Review Pack — AA-CR-MC-001 v1.0

**Entity:** Amanzi Africa Agritech Limited  
**Review scope:** Shared financial computation modules and integrated synthetic Credit Assessment foundation  
**Authority:** Credit & Risk Methodology Clearance AA-CR-MC-001 v1.0, dated 29 December 2026  
**Development branch:** `feature/shared-financial-engine-foundation`  
**Pull request:** https://github.com/Teresawabwire/amanzi-africa/pull/31  
**Latest calculation-code baseline:** `b5ce387e0f519a59f1081b4c6e4bd58a2b726fa4` (subsequent changes to this review pack and response register are documentation-only).  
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
- `hasibu-guidance.js` — purpose-led, evidence-dependent guidance; no DSO/DIO cut-offs or prescribed tenor.
- `integrated-credit-assessment.js` — synthetic integration of the modules into a 16-section assessment object.

## 3. Methodology and control documentation

- `docs/financial-engine-methodology.md`
- `docs/master-financial-computation-register.md`
- `docs/cfads-reconciliation-methodology.md`
- `docs/financial-interpretation-library.md`
- `docs/assessment-record-model.md`
- `docs/risk-taxonomy-and-classification.md`
- `docs/credit-controls-registers.md`
- `docs/credit-risk-deployment-response-register.md`
- `docs/independent-calculation-verification-register.md`
- `docs/integrated-credit-assessment-synthetic-fixture.md`
- `docs/financial-engine-exception-register.md`
- `docs/financial-methodology-change-log.md`

## 4. Automated test evidence

The repository workflow is `.github/workflows/financial-engine-tests.yml`; it executes `node --test tests/*.test.js` using Node.js 20.

The latest GitHub Actions run on the current PR head `3f8983131fa9151a67187d678294829337035900` is **52520609823** (run 116), with the `node-tests` job and `Run synthetic calculation tests` step SUCCESS. The tested PR head contains documentation-only changes after calculation-code baseline `b5ce387e0f519a59f1081b4c6e4bd58a2b726fa4`; no calculation code changed after that baseline. [Workflow run](https://github.com/Teresawabwire/amanzi-africa/actions/runs/52520609823).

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
- `tests/hasibu-guidance.test.js`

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

Latest verified Vercel preview for current PR head `3f8983131fa9151a67187d678294829337035900` is READY (deployment `dpl_499CpYqu1TiP9Hh1dpCdgstsZLyd`):
https://amanzi-africa-fvtv9yl36-teresagaudensiaabongowabwire-1496.vercel.app

Vercel build logs confirm the deployment cloned the exact `3f89831` branch commit, completed deployment and reached READY. This verifies deployment status only. The connected browser interface available in this session is read-only and exposes an existing tab on an older preview deployment; it cannot navigate to the current preview or perform clicks, input, screenshots or print-dialog checks. Therefore rendered desktop/mobile interaction, Hasibu report output, print layout and end-to-end browser acceptance have **not** been completed. Preview readiness is not browser acceptance, Credit & Risk approval or production-use clearance.

## 10. Deployment response and current QA findings

- Formal validation request: [GitHub Issue #33](https://github.com/Teresawabwire/amanzi-africa/issues/33), issued 29 December 2026 under Founder approval.
- Finding-by-finding response register: `docs/credit-risk-deployment-response-register.md`.
- CR-001: fixed DSO/DIO cut-offs and fixed CCC interpretation band were removed from Hasibu/CCC guidance. The facility pathway now follows the client's stated financing purpose; no fixed tenor is prescribed. Automated tests passed on calculation-code baseline `b5ce387`; independent Credit & Risk review remains required.
- CR-005/006: Automated tests are passing, but interactive browser QA and output-level review are still open. The current session's browser connection is read-only; it cannot drive the current preview. Deployment must execute the desktop/mobile checklist and attach dated screenshots, browser/device details, test values and expected/actual results.
- CR-010: The official source `Amanzi_Africa_Letterhead_Designs.pdf` was inspected (three A4 stationery designs). The current `hasibu-lite.js` report generator still creates its own HTML logo header and custom footer; it does not use the official letterhead. This is a confirmed report-output defect and release blocker. The original letterhead artwork must be used unchanged, with a selected first-page/continuation design, and verified page by page before report output is cleared.
- No real client documents, uploads, OCR or third-party AI processing were used.

## 11. Reviewer sign-off record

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
