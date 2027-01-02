# Credit & Risk Methodology Review Pack — AA-CR-MC-001 v1.0

**Entity:** Amanzi Africa Agritech Limited  
**Review scope:** Shared financial computation modules and integrated synthetic Credit Assessment foundation  
**Authority:** Credit & Risk Methodology Clearance AA-CR-MC-001 v1.0, dated 29 December 2026  
**Development branch:** `feature/shared-financial-engine-foundation`  
**Pull request:** https://github.com/Teresawabwire/amanzi-africa/pull/31  
**Latest expanded calculation test commit:** `a9f8a5f57cab9572733c71cb1afabfd00ff6ff94`. The latest evidence/documentation commit before this review-pack refresh is `9d8d41aee691108acbe64fe6a60406239415f7ba`; current PR head is recorded in the latest response-register entry.  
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
- `docs/credit-risk-independent-review-workpaper-template.md`
- `docs/integrated-credit-assessment-synthetic-fixture.md`
- `docs/financial-engine-exception-register.md`
- `docs/financial-methodology-change-log.md`

## 4. Automated test evidence

The repository workflow is `.github/workflows/financial-engine-tests.yml`; it executes `node --test tests/*.test.js` using Node.js 20.

The expanded V17–V34 test assertions are included in the current branch. The latest successful pre-expansion baseline was head `b1fba20e75f0001a9526efd173c75f951aee77f5`, push run `52686348129` and pull-request run `52686353066`, both SUCCESS with 132 tests passed and zero failed. CI for the expanded head must be checked separately; baseline results do not cover the new assertions.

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

The independent calculation pack now contains 34 selected reference cases (V01–V34). V17–V25 add financial statement subtotals, liquidity/leverage/coverage and closing-balance return ratios; V26–V28 add the three five-day working-capital illustrations; V29–V34 add a CFADS bridge, zero-rate repayment and explicit stressed cash-flow/payment cases. Additional boundary tests cover missing/blank/boolean inputs, zero denominators, impossible dates, unsupported verification states, negative cash-flow observations, and invalid facility assumptions.

**Important distinction:** automated tests demonstrate only that the encoded assertions passed. They do not constitute Credit & Risk's independent recalculation, methodology sign-off, browser QA or production-use clearance.

## 5. Synthetic report and test-data restriction

The integrated fixture is `SYN-AA-2026-001`. It uses synthetic KES values only and includes all 16 sections required by the clearance. Four source-aware interpretation records (revenue, CCC, CFADS and DSCR) are integrated into section 3. All 23 raw financial inputs consumed by the financial analysis are mapped to synthetic source records, with source ID, amount, currency, period, reference and verification-status checks. The traceability result remains linked pending independent verification; these mappings do not authenticate source evidence.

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

There is no verified current-head preview for the latest expanded calculation branch. The current response register records the latest checked PR head and Vercel limitation. Vercel bot notices on PR #31 report the project deployment API quota was exceeded (more than 100 deployments in the daily period), so preview rebuilds were blocked at the time of the latest check. The older READY deployment recorded in earlier versions of this pack is not evidence for the current PR head and must not be used as current acceptance evidence.

The connected browser interface available in this session is read-only and cannot navigate to the current preview or perform clicks, input, screenshots or print-dialog checks. Rendered desktop/mobile interaction, Hasibu report output, print layout and end-to-end browser acceptance therefore remain **not completed**. Preview readiness is not browser acceptance, Credit & Risk approval or production-use clearance.

## 10. Deployment response and current QA findings

- Formal validation request: [GitHub Issue #33](https://github.com/Teresawabwire/amanzi-africa/issues/33), issued 29 December 2026 under Founder approval.
- Finding-by-finding response register: `docs/credit-risk-deployment-response-register.md`.
- CR-001: fixed DSO/DIO cut-offs and fixed CCC interpretation band were removed from Hasibu/CCC guidance. The facility pathway now follows the client's stated financing purpose; no fixed tenor is prescribed. Automated tests passed on calculation-code baseline `b5ce387`; independent Credit & Risk review remains required.
- CR-003: The expanded 34-case synthetic expected-output register is supported by the blank independent reviewer workpaper template at `docs/credit-risk-independent-review-workpaper-template.md`. No reviewer entries or independent sign-off have been completed. The 34 cases do not cover every formula or exception branch in the master computation register.
- CR-005/006: Automated tests are passing, but interactive browser QA and output-level review are still open. The current session's browser connection is read-only; it cannot drive the current preview. Deployment must execute the desktop/mobile checklist and attach dated screenshots, browser/device details, test values and expected/actual results.
- CR-010: The official source `Amanzi_Africa_Letterhead_Designs.pdf` was inspected (three A4 stationery designs). The current `hasibu-lite.js` report generator still creates its own HTML logo header and custom footer; it does not use the official letterhead. This remains a confirmed report-output defect and release blocker. Founder approval exists for a separate continuation-page version using the same artwork without the preprinted page number. The actual stationery assets, application integration and output QA remain outstanding.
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


## 12. Independent reviewer workpaper — 30 December 2026

A blank controlled template has been added at `docs/credit-risk-independent-review-workpaper-template.md`. It provides fields for independent expected values, actual module outputs, variance, tolerance, evidence reference, disposition, findings, reviewer identity and conclusion for V01–V34. It also identifies additional formula areas requiring reviewer consideration beyond the 34 selected reference cases.

The template is intentionally blank. It is a preparation aid and does not mean a Credit & Risk reviewer has performed or signed the work. The 34-case automated assertions and 23-input traceability tests remain development evidence only.


## Additional CFADS and facility stress cases — 30 December 2026

The selected expected-output suite has been expanded from 28 to 34 cases. New cases V29–V34 cover:

- V29: CFADS from a synthetic starting operating cash flow and one explicit, sourced capital-expenditure adjustment.
- V30–V32: zero-rate monthly repayment, total repayments and total interest.
- V33: stressed CFADS following an explicitly supplied 20% reduction.
- V34: monthly repayment after an explicitly supplied three-percentage-point annual rate increase.

The register, blank independent reviewer workpaper, master formula mapping and change log have been updated. These are selected synthetic calculations; they do not cover every repayment structure, fee, grace period, irregular date or CFADS definition. Independent reviewer recalculation remains outstanding.


## 13. Evidence status reconciliation — 30 December 2026, 19:00 EAT

This addendum supersedes conflicting historical status statements in sections 9 and 10 above.

- Verified current PR head: `371d23f8457fffa6bc889db263a3229a09fad088`.
- Pull-request workflow run **52786583957**: completed SUCCESS on this exact head.
- Push workflow run **52786575411**: completed SUCCESS on this exact head.
- Vercel preview deployment **dpl_B6rnGHYXKCEX9BWr1hC5NnXCzraZ**: READY for this exact head. Preview URL: https://amanzi-africa-iob94jbb6-teresagaudensiaabongowabwire-1496.vercel.app.
- The approved source PDF and exact logo master have been located and inspected. The first-page and continuation PNG derivatives have been created and visually checked locally. Their verified SHA-256 values are recorded in the Hasibu letterhead implementation specification.
- The two derivative PNG files remain in the active working container only. They are not committed to the repository; therefore, renderer integration is not yet possible from the repository state.
- A separate three-page synthetic stationery proof was visually inspected. It is not a Hasibu application-generated report and does not satisfy CR-010 application-output acceptance.
- Direct browser navigation to the preview was blocked in the available session. The preview's READY state must not be described as interactive desktop/mobile QA.

The following remain open: exact artwork asset commit and page-aware renderer integration; application-generated one-page and three-page PDF output QA; interactive desktop/mobile QA; independent Credit & Risk recalculation and signed workpapers; and CR-012 staging permission regression.

The Supabase project inventory was checked read-only. The connected Amanzi client-portal project is `ycerajvpuvhesmoigmms` in `eu-central-1`; no development branches currently exist. No branch was created and no SQL, grant, Auth, Storage, schema or RLS change was made. Staging creation remains subject to the organisation's cost review and explicit approval.

PR #31 remains draft, open and unmerged. Controlled development and synthetic QA only remain authorised. No production clearance is implied.


## 12. Evidence refresh — zero-budget execution, 30 December 2026

- Reviewed branch head: `ea0db21ff104a2ae52643bd796f447a62ef76fcc`.
- PR #31 remains open, draft and unmerged.
- GitHub Actions pull-request run `52788609824` completed SUCCESS on this exact head. The workflow executes the full `node --test tests/*.test.js` suite on Node.js 20. This is automated synthetic/source-level evidence only.
- Vercel preview deployment `dpl_AkwfhjKQKPLfC7cLtH1iejCknpi1` is READY on this exact head. The preview is not interactive browser acceptance evidence.
- The official source PDF and logo master were recovered and hash-verified. Fresh A4 first-page and continuation background derivatives were rendered and visually inspected locally; they are not yet committed to the repository or integrated into the renderer.
- Current print-layout tests assert existing CSS safeguards, logo path/position and Garamond 12 pt. They do not yet assert page-aware first/continuation backgrounds, dynamic sequential numbering or application-generated PDF page counts.
- The connected browser tool is read-only and direct preview retrieval is inaccessible in this session. Interactive desktop/mobile and print-dialog QA remain pending.
- CR-012 is restricted to no-cost static review and synthetic/source-level preparation. No staging branch is created, no charges incurred and no live Supabase changes made. Staging permission tests S01–S10 remain not executed.
- Independent Credit & Risk workpaper remains blank and unsigned. No independent validation is claimed.

**Current reviewer disposition:** Automated CI PASS; preview READY; CR-010 integration and PDF acceptance PENDING; interactive desktop/mobile QA PENDING; independent calculation review PENDING; CR-012 staging execution NOT RUN; production-use clearance NOT GRANTED.
