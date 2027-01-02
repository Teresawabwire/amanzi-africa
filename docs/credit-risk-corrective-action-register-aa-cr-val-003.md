# Credit & Risk Corrective-Action Execution Register

**Reference:** AA-CR-VAL-003  
**Related determination:** AA-CR-VAL-002  
**Methodology:** AA-CR-MC-001 v1.0  
**Implementation:** PR #31  
**Register status (2 January 2027):** CR-02 to CR-06 have implementation evidence recorded and remain partially implemented pending source-level reconciliation and independent validation. CR-07 interim descriptive classification is implemented without calibration. CR-08/CR-09 metadata and reviewer-role controls, CR-10 proposed transition validation, and CR-11 synthetic HTML rendering are implemented in part; trusted identity, persistence, print QA and independent acceptance remain open. CR-12 exact-head preview and staging permission tests remain blocked. Integrated CI passed on exact current PR head `8b440d7c017f5e29a0faccd9f324e58d2c3793ed` in GitHub Actions push run `53320486155` and pull-request run `53320493270` (211 tests, 0 failures); this is development evidence only.  
**Scope:** Controlled development and synthetic QA only.

## Governance

Credit & Risk approved the corrective-action framework with conditions on 2 January 2027. This register translates the approved finding-specific acceptance requirements into an execution and evidence checklist.

- Approval to proceed is not finding closure.
- Deployment must assign an accountable technical owner and propose a target completion date for every finding before reporting the work as scheduled or in progress.
- No owner or date is inferred in this baseline.
- Every completed item must reference exact files, commit SHA, test identifiers, expected and actual results, and reproducible evidence.
- Independent Credit & Risk review determines each finding's final disposition.
- No production use, live-client records, OCR/AI on genuine records, automated lending decisions, covenant approvals/waivers or pre-drawdown acceptance is authorised.

## Consolidated finding register

| Finding | Required corrective action and acceptance evidence | Accountable owner | Target date | Baseline status |
|---|---|---|---|---|
| CR-02 | Enforce consistent reporting periods, flow periods and average/closing balance treatment. Correct five-day inventory and receivables release terminology so run-rate throughput is not represented as actual cash released. Add methodology disclosure for average balance and annual flow bases, explicit non-validation of period alignment, and synthetic regression tests. The engine now requires valid period start/end dates (360–366 inclusive days) and applies the actual inclusive day count to DIO, DSO, DPO and five-day throughput calculations; the public CCC diagnostic captures both dates. Source-level period/currency verification remains outstanding. | Deployment to assign | Deployment to propose | Partially implemented on 2 Jan 2027; see CR-02 evidence note below |
| CR-03 | Define income-statement items and sign conventions; prevent D&A double counting; address operating/non-operating income and expenses and exceptional items; reconcile calculated subtotals to reported statement figures with synthetic examples. | Deployment to assign | Deployment to propose | Partially implemented; D&A basis and optional integrated reconciliation are implemented; source/accounting-policy verification and independent review remain open |
| CR-04 | Control CFADS adjustment categories, period/currency matching and duplicate/equivalent adjustments; require reviewer sign-off. Reconcile tax, working-capital movements, maintenance capex, non-recurring items and existing debt obligations. | Deployment to assign | Deployment to propose | Partially implemented; reviewer-role control added 2 Jan 2027; broader reconciliation and independent review remain open |
| CR-05 | Enforce period, currency and accounting-basis consistency. Distinguish interest-bearing debt from total liabilities; separately identify debt/equity and debt/EBITDA; label closing- and average-balance return calculations. | Deployment to assign | Deployment to propose | Partially implemented; reporting-context validation, separate interest-bearing debt input and descriptive ratios, and closing/average-balance return labels have evidence recorded; source reconciliation and independent review remain open |
| CR-06 | Restrict existing amortisation calculator to indicative monthly repayment calculations; do not describe it as facility sizing. Separately develop and test cash-flow-based facility sizing, seasonal/irregular repayment structures and affordability scenarios before operational use. | Deployment to assign | Deployment to propose | Partially implemented; seasonal repayment scenario and a parameterised cash-flow ceiling prototype are recorded; target DSCR and weights are user-supplied and uncalibrated, with independent validation outstanding. No client-facing sizing or recommendation is authorised |
| CR-07 | Retain descriptive, uncalibrated likelihood and impact classifications. Do not introduce unapproved severity calibration, aggregate ratings, lending thresholds or residual-risk acceptance rules. Formal calibration requires separate Credit & Risk review and Founder policy approval. | Deployment to assign | Deployment to propose | Interim descriptive, uncalibrated classification retained; no aggregate score or lending threshold introduced. Formal calibration remains separately gated |
| CR-08 | Define acceptable source evidence, verification procedures, reviewer competence/authority, timestamps, outcomes and audit trail. Source classification alone must not imply independent verification. Cover client-declared, audited, management, bank-verified, third-party, estimated/forecast, extracted-unverified, independently verified, rejected and disputed information. | Deployment to assign | Deployment to propose | Partially implemented; independently verified records require source reference, reviewer identity, timestamp, authorised role and human review state. Trusted identity, source authenticity, reviewer competence and full audit enforcement remain open |
| CR-09 | Require supporting evidence, verifier identity, timestamp and review notes before a pre-drawdown condition can be marked satisfied. Require documented reason, authorised approval and audit record for waivers. Reject unsupported verified/waived states. Document submission alone must not satisfy a condition. | Deployment to assign | Deployment to propose | Partially implemented; verified conditions and lender waivers require evidence, identity, timestamp and role metadata. Authentication and role-to-user authorisation remain open; no production acceptance enabled |
| CR-10 | Implement controlled covenant, monitoring and mitigation transitions. Demonstrate evidence-backed approval, execution, testing, breach, escalation, cure, authorised waiver and closure. Do not close a mitigation without completion evidence and authorised verification. Monitoring observations are not formal compliance decisions without review. | Deployment to assign | Deployment to propose | Partially implemented; role/evidence-gated transition validator and synthetic tests exist. Durable persistence, authenticated authority and operational workflow integration remain open |
| CR-11 | Produce a rendered synthetic Integrated Credit Assessment Report covering all 16 sections. Trace source records through extracted information, calculations, interpretations, risks, mitigants, covenants, pre-drawdown requirements and human-review conclusions. Explicitly identify assumptions and unresolved information. | Deployment to assign | Deployment to propose | Partially implemented; 16-section restricted-use synthetic HTML renderer and escaping tests exist. Actual application PDF, pagination/visual QA and complete traceability review remain open |
| CR-12 | Reconcile review pack to exact reviewed PR head. Identify successful CI run and preview deployment commit; ensure source, tests, documentation and rendered preview all refer to the same version. | Deployment to assign | Deployment to propose | Blocked; no exact-current-head preview verified and no-cost isolated staging target available. CI evidence exists but does not satisfy preview or permission-regression acceptance |

## CR-02 implementation evidence — 2 January 2027

- **Implementation commits:** `5c0aba09a82764e151f92e6843d3fa7081d06d26`, `2e33fabaf5f06f7e5a2e2bf883ca51d61ccb5f3e`, `0afd0ee20909a3e3ccd77488c684d742de4e4cd1`, `dee14dfd221298193e443e82dd9a50cd9457b415`, `6023286be2de93fb335ecbb29aba5e59b39dd6c2`, `a3e5ac49fd92e80cecd5f6672e47b266e87ccd81`, `99ff542ee6a39c2e8e238fece6b54f68aa82fd53`, `13bdb60bbf34df314b04b32d6e4aeecf8d1bcfdb`, `476578879b1992c132d1395fb9b004d2553cd398`, `3f653b49c2deffb835ae2c6daa76783e5ec6d878`, `f3faa3b3aac6fc4a6ca788330df1ded135b1055a`, `2c848e2f37176fb1fa7e5c2ade9f2795b23a314f`, `6bdb81f278469ff2cf83e3d4cf0ce1b63589a697`, `a74a9fd4f15dd2b4ed7c16b93fd837f298e0a1be`, `f81207a2575bf5f5ab39153261637840afd2656e`, `8e3f2554aeeb45b1c8cd25aafb1020e92f737155` (branch `feature/shared-financial-engine-foundation`).
- **Files:** `financial-engine.js`, `ccc-diagnostic.js`, `tests/financial-engine.test.js`, `tests/independent-calculation-verification.test.js`, `docs/master-financial-computation-register.md`, `docs/independent-calculation-verification-register.md`.
- **Change:** five-day values are now explicitly named throughput equivalents, not cash releases or preservation; method output identifies annual-flow and average-balance basis and discloses that period alignment is not validated by the calculation function. Customer-facing CCC diagnostic wording now states that the values are arithmetic run-rate illustrations, not forecasts or realised cash releases, and that the purchases throughput does not establish supplier credit.
- **Tests:** regression assertions cover corrected output names, absence of legacy cash-release fields, average/annual basis disclosure and the explicit period-validation limitation. V26–V28 reference the renamed throughput equivalents.
- **Expected/actual:** integrated synthetic test run 53270857137 (push) and 53270858221 (pull request) passed on code commit `a6028a0be1d61679cad11b2581591d0f7047e41b`; 181 tests passed, 0 failed. Subsequent commits in this batch update documentation only.
- **Outstanding:** source-level period/currency verification and additional edge cases across different periods and balance bases; deployment owner/date assignment; independent Credit & Risk review and disposition.

## CR-02 additional period-control evidence — 2 January 2027

- The calculation engine now requires valid ISO start/end dates for a 360–366-day reporting period and derives the inclusive day count used consistently by DIO, DSO, DPO and five-day throughput equivalents. The CCC manual-entry page collects and displays the exact period and day count.
- The customer-facing diagnostic now takes all three five-day throughput equivalents from the calculation engine; it no longer recomputes them using a hard-coded 365-day denominator for leap-year periods.
- Added regression tests for engine-derived throughput values, removal of hard-coded 365-day UI calculations, and reporting-period display. The calculation-engine and UI changes, including the CFADS reviewer-role tests, passed in integrated CI run 53270857137; 181 tests passed, 0 failed on code commit `a6028a0be1d61679cad11b2581591d0f7047e41b`.
- Source document periods/currency and whether balances truly represent averages still require evidence-level reconciliation.

## CR-03 implementation evidence — 2 January 2027

- **Implementation commits:** `e28f7e724931ff061d5ac880360d22177153fdb0`, `ffe0b5341d1aad1b95408e3474c37dc9b2f901a6`, `5be11e85a540affb7eb24bf079534e3e439305f4`, `396e9549b81ebb601d8f4c74dfeadb637b56ea12`, `23a6a363b803eb6ea2ad79196fc63d731cec0306`, `8092c181e92e1cb6eee2ba0e1ad8b857d5243c73`.
- **Change:** financial analysis now requires an explicit Boolean declaring whether operating expenses include depreciation and amortisation. EBIT and EBITDA calculations follow that basis; D&A is added back exactly once. Missing or non-Boolean basis declarations are rejected. Synthetic fixtures and methodology records were updated.
- **Tests:** added positive/negative basis cases and missing-basis rejection; the independent synthetic fixture declares its basis explicitly.
- **Limitations:** other operating income/expenses, non-operating items and exceptional items are not separately modelled in this version and remain mandatory reconciliation/disclosure items. CR-03 is therefore partially implemented, not closed.
- **Expected/actual:** the first CI run on the intermediate code-only commit failed because dependent synthetic fixtures had not yet been updated. Final integrated CI result on the latest head is pending.
- **Outstanding:** add controlled other/exceptional line-item reconciliation, reported-subtotal comparison and edge-case tests; assign Deployment owner/date; obtain independent Credit & Risk review.

## CR-04 implementation evidence — 2 January 2027

- **Implementation commits:** `6939f6f472e76363f337cc64d87c36c166911b20`, `fa272ccbb51f5509046e3dd0c4a2ea3e6793c684`, `c34fb9e793a62b54678f9e16d4b72a5d4cf867a8`, `9bcc201de3ec3115c437e2d33e6abcd81995b857`.
- **Change:** each CFADS adjustment must declare matching currency and exact period dates; economically equivalent duplicates are rejected; independently verified adjustments require reviewer identity and a timezone-qualified timestamp. Synthetic fixtures were updated.
- **Tests:** added currency/period mismatch rejection, equivalent duplicate rejection and reviewer/timestamp requirement for independently verified status.
- **Limitations:** these checks validate metadata and reduce obvious double-counting; they do not authenticate source evidence, establish reviewer competence or resolve every equivalent/overlapping adjustment. Tax, working capital, maintenance capex, non-recurring items and existing debt still require case-specific reconciliation.
- **Expected/actual:** pending final integrated CI on the latest head.
- **Outstanding:** broader adjustment category mapping, cross-source equivalent/overlap detection, reviewer authority controls and independent Credit & Risk review.

## CR-05 implementation evidence — 2 January 2027

- **Implementation commits:** `586e45fa334a9e9c6def4d755822a91dcd51bbaf`, `a78861339adb11abb18f4d21012ad2956d8dcd5a`, `914cc197331a599c5dda846be86a4fee5c50c747`, `47f3978e58ec626c13e927792a50ee115f8e06dc`, `88fdceadaa63ba93d908b1bbdc1ee93bf1294a63`, `8b47782132401ab98bafb6c15179d70b9c7d02d6`, `450f24c18558bd48e3ef418936010d43043cc00d`, `7d12a1681b0bce2b4d0c7767ffdffca0e3c578fe`.
- **Change:** required reporting context validates currency, reporting period, balance-sheet as-of date and accounting basis. Interest-bearing debt is a separate required input, with distinct descriptive debt/equity and debt/EBITDA ratios; total liabilities are not used as a proxy. The synthetic assessment now maps the additional debt input to its own source record.
- **Tests:** missing/invalid context and balance-sheet date mismatch are rejected; debt ratios are independently asserted; integrated source traceability fixture updated to 24 financial inputs.
- **Limitations:** source-level period/currency consistency and accounting policy still require evidence reconciliation; ratios have no thresholds and are not credit decisions.
- **Expected/actual:** final integrated CI pending.
- **Outstanding:** further source-level reconciliation and independent Credit & Risk review.

## CR-06 implementation evidence — 2 January 2027

- **Implementation commits:** `177e8d0e2baca54717c1b6bf23c52cba35e9723f`, `d4fb51a06ec3d953151ce596270bf05dc6901680`, `bd38543560454d482bd0d815d2dbeace12539ff2`.
- **Change:** facility scenario output explicitly states `repayment_scenario_only_not_facility_sizing` and `facilitySizingPerformed: false`. Its assumptions state that the calculator uses a user-supplied principal and does not calculate, recommend or approve facility size.
- **Tests:** the repayment scenario test asserts the scope marker and no-sizing flag.
- **Outstanding:** a separate cash-flow-based sizing methodology, seasonal/irregular repayment support and affordability validation are not implemented; no sizing recommendation is authorised. CR-06 remains open.

## CR-09 implementation evidence — 2 January 2027

- **Implementation commits:** `fe08d8d3c1be69ba12465aed9bf2a8e6691da17f`, `6d503ceba009ebd53eb1b8396727f640308c0dd4`.
- **Change:** pre-drawdown conditions marked verified require evidence, reviewer identity, timestamp and an explicit authorised verifier role (`credit_risk_reviewer` or `independent_verifier`). Lender waiver requires the distinct `authorised_lender_representative` role plus evidence and audit note.
- **Tests:** added rejection for missing/unsupported reviewer roles and acceptance of the two explicit role paths.
- **Limitations:** role strings are data assertions only; they do not authenticate the user or prove that the signed-in identity holds that authority. No production pre-drawdown acceptance is enabled. Trusted authentication and role-to-user authorisation remain outstanding.

## CR-08 implementation evidence — 2 January 2027

- **Implementation commits:** `31a076446667293b1b84c9e84aa7ab7aebf95724`, `ae2a229e08f0a2a451050fa3a28aae77b5ca5204`.
- **Change:** financial input records marked independently verified now require source reference, reviewer identity, reviewer timestamp, an authorised reviewer role (`credit_risk_reviewer` or `independent_verifier`) and a recorded human review state. Reviewer role is preserved in the record.
- **Tests:** added accepted-record case and rejection for missing/unsupported reviewer role.
- **Limitations:** these are data-level assertions, not identity authentication, source-document authenticity checks or role-to-user access control. Source sufficiency, reviewer competence and audit evidence remain independently reviewable.

## CR-10 implementation evidence — 2 January 2027

- **Implementation commits:** `06dbb26e677411e94e8fb4ee5692a1ea83ceef9d`, `6bd1c7bc838a4d6be016021cc57c2dc8e2209517`.
- **Change:** added an explicit state-transition validator for covenant, mitigation and monitoring-alert lifecycles. It rejects unpermitted state jumps and requires actor, role, evidence reference, reason and timestamp. Lender-only and Credit & Risk reviewer transitions have separate role checks. Transition output explicitly records `automatedDecision: false`.
- **Tests:** valid/invalid covenant approval, mitigation closure, monitoring escalation and alert closure role paths are covered.
- **Limitations:** transition validation creates a proposed audit record only. It does not apply/persist state changes, authenticate the actor, verify authority against an account, implement a durable event history or integrate with a lender's operational monitoring process. CR-10 remains partially implemented and open.

## CR-11 implementation evidence — 2 January 2027

- **Implementation commits:** `8efd5aee426a42eef3c7aaaa6a944791c3401132`, `3e872dd8fa019d3ad74c13a9a46818a2af65f542`.
- **Change:** added a browser-printable HTML renderer for the integrated synthetic assessment. It validates the 16-section report, renders all sections, carries a prominent internal-only/no-credit-decision warning and escapes untrusted section content.
- **Tests:** asserts exactly 16 rendered sections, required restricted-use disclaimer and HTML escaping.
- **Limitations:** this is a synthetic HTML rendering path only. It is not an application-generated PDF, has not undergone browser/print pagination QA, and does not prove all 16 sections are complete and traceable in a production assessment. CR-11 remains open pending actual rendered artefact inspection and independent Credit & Risk review.

## CR-04 additional implementation evidence — 2 January 2027

- **Implementation commits:** `72c13b7c5ee5bc49e679f22ed546deaafa94c73d`, `dc11debcd84b11b80c713286872bc4c6ffa8b61d`.
- **Change:** CFADS adjustments marked independently verified now require a reviewer identity, timestamp and explicit reviewer role of `credit_risk_reviewer` or `independent_verifier`; unsupported or missing roles are rejected and reviewer role is preserved.
- **Tests:** added accepted role-path and missing/unsupported role rejection cases. Integrated CI runs 53270857137 (push) and 53270858221 (pull request) passed on code commit `a6028a0be1d61679cad11b2581591d0f7047e41b`: 181 tests passed, 0 failed.
- **Limitations:** role metadata is not authentication or role-to-user authorisation. Broader reconciliation of tax, working-capital movements, maintenance capex, non-recurring items and existing debt obligations remains outstanding. CR-04 remains partially implemented and open.

## CR-08 additional implementation evidence — 2 January 2027\n\n- **Implementation commits:** `25172d9e050578766e7cea63fb864da551675ed9`, `3eea23a35476e3cedfc5ebca903d37677d445b4e`, `cecf01f8b201df89f4fa6e52f50c14a58b9c114e`, `635dadaf2e873d60ddff367084d74d0e74605330`, `e04bbdefc674f5840968ca39eea949287f4fda2f`, `5e3a06e951a6164f10f87ad6667d68bb33893119`.\n- **Change:** financial observations and risk evidence marked independently verified now require source reference (financial observations), reviewer identity, timestamp, authorised reviewer role and recorded human review state where applicable. Reviewer role is retained in the record.\n- **Tests:** accepted and rejected reviewer-role paths added; fixtures now carry provenance for independently verified synthetic records.\n- **Limitations:** these are metadata-level assertions only. They do not authenticate the reviewer, prove competence, verify source authenticity or enforce permissions. CR-08 remains open pending end-to-end evidence verification and independent review.\n\n## Evidence record required for each finding

Deployment must complete the following fields for every row before requesting closure:

1. Technical owner and role.
2. Proposed and agreed target date.
3. Relevant source files and exact commit SHA.
4. Corrective implementation summary.
5. Test case IDs and scenario descriptions.
6. Expected result and rationale/tolerance.
7. Actual result and pass/fail outcome.
8. Negative, exception and regression coverage where relevant.
9. Evidence links: calculations, screenshots, rendered reports and workpapers.
10. Defects, limitations, dependencies and safe interim controls.
11. Deployment proposed disposition.
12. Credit & Risk reviewer disposition and review date.

## Independent Credit & Risk disposition

Each finding must receive one of the following individual outcomes:

- Validated and accepted.
- Accepted subject to specified conditions.
- Not validated — corrective action required.
- Unable to validate — evidence insufficient.

Deployment internal QA does not replace independent recalculation and review.

## Release boundary

All work under this register remains limited to controlled development, synthetic data and non-production testing. This register does not authorise PR merge, production deployment, production Supabase changes, genuine client document ingestion, OCR/AI processing of genuine client records, autonomous credit decisions, production lending recommendations, automated covenant approval/waiver or automated pre-drawdown acceptance.

**Current overall status:** Corrective-action framework approved with conditions. CR-02, CR-04 and other items have partial implementation evidence; all findings remain open pending complete corrective evidence and independent Credit & Risk acceptance.


## Hasibu Lite period-alignment correction — 2 January 2027

- **Implementation commits:** `676d9d1578b1b9641863352a392ead7a1ae68383`, `d4dfcfef931f17058b18bbe1c7d11aba75ef175b`.
- **Change:** Hasibu Lite now passes the user's declared reporting-period start and end dates into the working-capital calculation engine. The report displays the exact period and actual day count. Its five-day amounts are sourced from engine-derived throughput equivalents and are labelled as run-rate illustrations, not cash released or supplier credit created.
- **Tests:** added source regression tests for period propagation, period display, use of engine throughput outputs and removal of hard-coded 365-day/cash-release wording.
- **Limitations:** the report remains a browser-generated HTML/print artefact. Official first-page/continuation letterhead artwork and actual one-page/multi-page PDF pagination acceptance remain outstanding.


## CR-012 no-cost static regression evidence — 2 January 2027

- **Implementation commit:** `e05d72212ea04caa268ca144c25d34c9671281d9`; test corrections: `1e9fd0a1a2800f39ba713bfce67d42a7008c17b8`, `570e5ac248ab12746850da9f85a54c0cbfadf9e7`.
- **Change:** added source-level tests confirming the authenticated browser RPC caller remains present, the existing database-side `private.is_admin()` check is documented as the server-side authorisation control, and the no-cost staging plan continues to prohibit production changes and does not claim S01–S10 were executed.
- **Tests:** GitHub Actions runs 53271394168 (push) and 53271398020 (pull request) succeeded; 186 tests passed, 0 failed on commit `570e5ac248ab12746850da9f85a54c0cbfadf9e7`.
- **Limitations:** these are static repository tests only. No anonymous, non-admin or admin RPC call was made; no staging project exists; S01–S10 remain not executed; no SQL/grant/Auth/function/production configuration was changed. CR-012 remains open.


## CR-03 additional implementation evidence — 2 January 2027

- **Implementation commits:** `115f4ff1d25a407046d65462952340f25d8f16c5`, `78c8870782ba157cbf8465dde1e975d2a383b292`, `12c7140ecb2396994e2786efdea16ef979e8957b`, `6918fdfb4f9ee4df6c7a50d198c3f2292a7ad912`, `4dd1eefcf32537c5000d9345d51b49d5337c5dbd`, `af15145bd047f19260dc79298d743c357c659fb4`, `8f56426ab838007839992e49310cfe1a00837e5d`, `aabb110ecd124b4622b0b73ca26ab6ed8e8144ea`, `85b3b97ccf967b032fee8dff124613d79dd60152`.
- **Change:** added an explicit income-statement reconciliation helper requiring other operating income/expenses, non-operating income/expenses, signed exceptional items and explicit exceptional-item classification, D&A inclusion basis, and reported operating-profit/profit-before-tax subtotals. It calculates EBIT, EBITDA, profit before tax and net profit; reports exact variances; and flags any non-zero subtotal variance for human review. The integrated synthetic assessment includes the reconciliation in sections 2 and 4 and validates that the record is present.
- **Tests:** added positive/negative exceptional classification, D&A basis, missing-input rejection, exact subtotal reconciliation and variance-review cases; added integrated report assertions. CI runs 53271752320 (push) and 53271757368 (pull request) passed on code commit `4dd1eefcf32537c5000d9345d51b49d5337c5dbd`: 191 tests passed, 0 failed. A subsequent runtime Hasibu regression test and financial-analysis version alignment passed in the full suite: 192 tests passed, 0 failed on commit `aabb110ecd124b4622b0b73ca26ab6ed8e8144ea` (runs 53272057745 and 53272061343).
- **Limitations:** this is a controlled calculation and reconciliation helper. It does not authenticate source statements, determine accounting-policy compliance or close CR-03. Independent Credit & Risk review remains required.


## CR-05 average-balance return calculation evidence — 2 January 2027

- **Implementation commits:** `2bbf0a45cc21d43540f12d86817690c4c8352797`, `06c89fed3bbeeb9871cc9a5a1fe20e7562da77bf`, `09b7582215335e408aac8da9e1db7a0f12bfd476`, `c46fb2f32ae092a54aa51639c9b4bcf3e3434842`.
- **Change:** financial analysis methodology v0.5.0 now separately exposes closing-balance return on assets/equity and average-balance return on assets/equity. Average returns are only calculated when opening total assets/equity are explicitly supplied; otherwise the metrics remain unavailable and the engine does not substitute closing balances.
- **Tests:** added synthetic opening-balance calculations, explicit formula assertions, missing-opening-balance unavailability checks and negative-opening-asset rejection. Integrated CI runs 53272227249 (push) and 53272228896 (pull request) passed on code commit `c46fb2f32ae092a54aa51639c9b4bcf3e3434842`: 194 tests passed, 0 failed.
- **Limitations:** average opening balances are optional and have not been added to the integrated synthetic traceability register. Source-level verification and independent Credit & Risk acceptance remain outstanding. CR-05 remains partially implemented and open.


## CR-04 CFADS basis and double-count controls — 2 January 2027

- **Implementation commits:** `e494fa6672b6c3bfa3d8717953013e92d2126b24`, `0892fd1fd4542ef64f5cc01f158cd49b5af8b668`, `8a95d9331810375c462109a004615929b66fbab3`, `13f0b0232d01239753b220e1fa22772c1c3bce61`, `c6cf2cf228a198223ca2160435ff1bb51f24838c`.
- **Change:** CFADS methodology v1.2.0 requires an explicit definition reference, definition owner and starting cash-flow basis. Tax-paid adjustments are rejected when the starting basis is already after tax; a pre-tax basis requires an explicit subtracting tax-paid adjustment, including an explicit zero where applicable. Existing debt service is rejected as a CFADS adjustment and remains in the debt-service denominator.
- **Tests:** added explicit definition/basis requirements, tax double-count rejection, pre-tax tax adjustment requirement/direction, and existing-debt-service exclusion. CI runs 53272448688/53272453346 passed on commit `429fafbfaad4aedebb74ad2199f32d57f82b49dc`; the latest full suite runs 53272555743 (push) and 53272561268 (pull request) passed on commit `c3b7f19058d72f2c530d350c471b4c7b06c2a4f0`: 197 tests passed, 0 failed.
- **Limitations:** other adjustment categories and amounts still require lender-definition-specific completeness checks and source verification. The new fields are data-level controls, not proof that the definition is authoritative. CR-04 remains partially implemented and open.


## CR-06 seasonal repayment scenario evidence — 2 January 2027

- **Implementation commits:** `832a7f58dc278138dd098320080276dfdb724945`, `e2654b675e12333cf1560d766ed8bda9ab8029a0`, `c194d88bea419690800d9a7c630d660f043dd5ea`, `ce90c2b9d6f16400fb45e43dffbffa6865d0bb9c`, `9af9a8bb20afa8a977fb6227ae80262db3a53e63`, `9a86e13ef30897c18e87edef886d9a6d15f8b027`, `7c115c22d584f812ec34a9d5467c9ec6724d09b3`, `1d13747a03f0b7c596fb0b33a1a1ce6c55805343`.
- **Change:** facility-scenarios methodology v0.2.0 adds a seasonal repayment scenario using user-supplied irregular period payments, period-specific CFADS and existing debt service, and an explicit actual/365 or actual/360 day-count basis. It rejects non-contiguous periods, payments below accrued interest and payments exceeding the outstanding balance plus interest. The integrated synthetic report includes a three-period example.
- **Tests:** added irregular repayment, period day-count, continuity, negative-amortisation and overpayment tests; integrated report asserts that the scenario remains repayment-only and does not size a facility. CI runs 53272905389 (push) and 53272911272 (pull request) passed on commit `1d13747a03f0b7c596fb0b33a1a1ce6c55805343`: 201 tests passed, 0 failed.
- **Limitations:** this is still a user-supplied repayment scenario, not a cash-flow-based facility-sizing methodology or financing recommendation. It excludes fees, insurance, grace periods, balloon structures and lender-specific interest conventions. CR-06 remains partially implemented and open.


## CR-06 parameterised cash-flow ceiling prototype — 2 January 2027

- **Implementation commits:** `6d153574bf73aec5005f3a1e27a28b489a1d8b19`, `219981cb3a9929bed80a5d802a877a1f52331ded`, `bdfb7ccc7ed588c83d33f9c494360964ea6a9d8b`, `15a5fca036afc1941634cbc55b71d47911799e2d`, `bfbdf59945fe184ea497eb3b5d5dc911c4cc4741`, `fa7cf276abf1e27d2839f91ab26801bf6d00253e`, `588613aadac6cdc1c7c4d5bfd48e19cb64d05668`.
- **Change:** facility-scenarios methodology v0.2.0 now includes an indicative cash-flow ceiling calculation. It requires currency, a user-supplied target DSCR with source and owner, an explicit CFADS definition with owner, a day-count basis, period CFADS/existing debt service, and principal repayment weights summing to 1. It returns an explicit status when no positive principal is supported. It calculates the maximum principal consistent with the supplied schedule and labels the result as a mathematical ceiling only; it explicitly sets `automatedDecision: false` and `recommendation: null`. The integrated synthetic report includes a synthetic-only example. The output also records currency and an explicit status when no positive principal is supported.
- **Tests:** added binding-period, DSCR coverage, missing provenance, invalid repayment-weight and insufficient-CFADS cases; integrated report asserts no financing recommendation. CI runs 53273283136/53273292393 passed with 205 tests; the latest full suite runs 53274164254 (push) and 53274168233 (pull request) passed on commit `62841c828d0dc1c6430adcce9109b887f0f000f0`: 208 tests passed, 0 failed. CI runs 53273173431/53273178511 passed with 205 tests; the latest expanded suite runs 53273923976 (push) and 53273927355 (pull request) passed on commit `932b27e2a09ce21f2b42a63c554f389f422cf0ed`: 207 tests passed, 0 failed.
- **Methodology documentation:** `docs/facility-scenarios-methodology.md` records the formulas, inputs, day-count conventions and interpretation limits.
- **Limitations:** this is a prototype, not a validated facility-sizing methodology. The target DSCR is not calibrated or endorsed; repayment weights, cash flows, fees, seasonality, liquidity buffers and lender policy require independent review. No production sizing or lending recommendation is enabled. CR-06 remains open pending methodology validation and independent Credit & Risk acceptance.


## CR-11 official logo placement — 2 January 2027

- **Implementation commits:** `1f2a3e4d46d1ff38cbd553cce0ec28326182d9a3`, `a3c618256caf68d985b9a41764bd98b4d5ead2e1`.
- **Change:** the first-page synthetic report header now references the exact official logo master asset; the header is not repeated on continuation pages.
- **Tests:** renderer test asserts the exact logo asset path and existing 16-section/HTML-escaping guardrails. CI runs 53273565667/53273569355 passed with 205 tests. A byte-integrity test now checks the official logo master SHA-256 against the approved source. CI runs 53273751232 (push) and 53273754528 (pull request) passed on commit `534586a8e8d08bd8fca1cd09ccd858a026eef058`: 206 tests passed, 0 failed.
- **Limitations:** this does not integrate the official page-one/continuation letterhead backgrounds and does not constitute actual PDF pagination or visual acceptance. CR-11 remains open.


## CR-12 preview deployment quota gate — 2 January 2027

A manual preview deployment request for the current PR head was rejected by Vercel with HTTP 402 because the Hobby team's free API deployment allowance had exceeded 100 deployments for the day. No upgrade, paid action or production deployment was attempted. Exact-current-head preview verification is deferred until the free quota resets; static CI and source checks continue independently. This does not alter the production security restrictions.


## CR-06 scope reconciliation — 2 January 2027

A review of the current branch confirms that `facility-scenarios.js` contains both `calculateIndicativeCashFlowCeiling` and `calculateSeasonalRepaymentScenario`. The earlier register wording that no separate cash-flow ceiling helper existed was incomplete. The ceiling helper returns `facilitySizingPerformed: true`, but its output is explicitly an indicative mathematical ceiling under user-supplied assumptions, with no financing recommendation and no automatic decision. Its target DSCR is user-supplied and uncalibrated. The helper and seasonal repayment path have not received independent methodology validation or Credit & Risk acceptance. CR-06 therefore remains open; neither helper is cleared for client-facing facility sizing or production lending recommendations.


## CR-03 integrated reconciliation evidence — 2 January 2027

- **Implementation commits:** `4b11e1fdc4c2d9a24e24230e4aaa5d59a2cf455c` (financial-analysis module) and `4f9f3fff1b26ae15349584ed2f531316284b866e` (regression tests).
- **Files:** `financial-analysis.js`, `tests/financial-analysis.test.js`, `docs/financial-engine-methodology.md`.
- **Change:** financial-analysis version 0.6.0 now accepts an optional explicit `incomeStatement.reconciliation` object and attaches the separate arithmetic reconciliation result to the financial analysis record. The helper requires all other operating, non-operating and exceptional line items, an explicit exceptional-item classification and reported operating-profit/PBT subtotals. A variance is flagged for human review; it does not silently overwrite the core financial-analysis values. Omission is represented as `null`, not assumed zero.
- **Tests:** new integrated tests cover exact match, non-zero reported-subtotal variance requiring human review, exceptional-item classification and omitted reconciliation. Existing standalone helper tests remain in place.
- **Limitations:** this is an optional arithmetic cross-check. It does not authenticate source statements, verify accounting-policy comparability, or ensure every assessment supplies the reconciliation object. Source-level reconciliation and independent Credit & Risk review remain outstanding; CR-03 remains open.
- **CI:** GitHub Actions push run `53276775041` and pull-request run `53276779707` both completed successfully on code commit `e50789cfb7c319bf9507baa1e93962404bcee93b`; **210 tests passed, 0 failed**. This is synthetic development evidence only, not independent Credit & Risk acceptance.


## Evidence register reconciliation — 2 January 2027

- The current branch head at the time of this reconciliation is `601b5fbc178f59f8dabacb037b31a7e7c265cb66`. The latest full synthetic CI run `53295674667` executed against its code parent `27f982b5687a0923cbfc7a53b64a3e7748418079`: 211 tests passed, 0 failed. The subsequent branch-head change is documentation-only; no application code changed after the successful run.
- Historical implementation notes below retain their original test-run statements as contemporaneous evidence. Where an older section says final CI is pending or describes a prior narrower scope, use the consolidated finding status above and this dated reconciliation as the current register position.
- CR-03's later implementation includes `reconcileIncomeStatementItems` in `financial-analysis.js`. It explicitly requires other operating income/expenses, non-operating income/expenses, signed exceptional items and exceptional-item classification, compares calculated operating profit and profit before tax with reported subtotals, and returns `variance_requires_human_review` for non-zero variance. This remains an optional reconciliation helper; the main analysis does not require or automatically consume a source reconciliation. Source evidence and accounting-policy review remain outstanding.
- CR-04's duplicate detection is exact-key equivalence over category, amount, direction, source reference, currency and period. It does not detect all economically overlapping adjustments across different source references or categories. Do not interpret this check as comprehensive double-counting prevention.
- CR-05's reporting context checks declared currency, statement dates and accounting basis, but does not itself establish that source documents share a currency, accounting basis or comparable periods. This remains an evidence-level reconciliation requirement.
- CR-06 includes an indicative cash-flow ceiling prototype and seasonal repayment scenario, but neither has independent methodology validation or production-use clearance. User-supplied target DSCR and repayment weights remain uncalibrated inputs; no client-facing facility sizing or recommendation is authorised.
- No historical test count, implementation note or earlier status entry should be read as Credit & Risk closure. All CR-02 to CR-12 findings remain subject to their listed outstanding acceptance evidence and independent Credit & Risk disposition.


## Current-head CI reconciliation — 2 January 2027

- Exact PR #31 head: `8b440d7c017f5e29a0faccd9f324e58d2c3793ed`.
- GitHub Actions push run `53320486155`: SUCCESS; pull-request run `53320493270`: SUCCESS.
- Both runs executed the full Node synthetic suite: 211 tests passed, 0 failed.
- The run is synthetic development evidence. It does not close CR-02 to CR-12, verify real client source documents, establish reviewer identity, validate facility-sizing assumptions, or grant production clearance.
- Hasibu official first-page and continuation backgrounds remain local-only and are not committed. The Hasibu renderer remains unchanged with respect to approved page-background integration; CR-010/Hasibu print acceptance remains open. Do not treat local image derivation as application integration or PDF QA.
- PR #31 remains draft, open and unmerged. No production deployment or Supabase change was made.


## CR-12 no-cost local regression and security recheck — 2 January 2027

- Added an ephemeral PostgreSQL 16 GitHub Actions service and SQL fixture; no Supabase project connection, production credential, production DDL or grant change is involved.
- The SQL fixture mirrors the read-only captured `public.admin_create_invoice(uuid)` and `private.is_admin()` definitions and uses synthetic roles, rows and IDs only.
- Push run `53320805606` on commit `53a3d96dd507e998afcd69b03912db8bcfd37b45` completed successfully. The local regression reports **S01–S09 PASS; S10 not covered**. This validates the reproduced local grant boundary and invoice idempotency only; it is not staging evidence and does not close CR-12.
- Current read-only Supabase security check returned warnings for anonymous and authenticated execution of the SECURITY DEFINER invoice RPC, plus disabled leaked-password protection. The internal admin predicate rejects non-admins, but the exposed RPC remains an advisor finding. Keep authenticated EXECUTE while the browser portal calls the RPC; do not revoke it until a trusted backend replacement is implemented and separately tested.
- Leaked-password protection is a separate Auth configuration change. It remains disabled and unmodified pending explicit Founder approval.
- S10 portal list/payment-schedule read behaviour, exact deployed grant remediation, staging evidence, trusted backend migration and independent acceptance remain open.


## Auth security warning cost disposition — 2 January 2027

Supabase's current password-security documentation states that leaked-password protection is available on the Pro plan and above. The connected Amanzi organisation is on the Free plan. Under the standing no-budget direction, do not upgrade the organisation or attempt to enable this feature. Record the disabled setting as a known plan-level security limitation; revisit only if the organisation's plan changes through a separately approved funding decision. No Auth configuration was changed.
