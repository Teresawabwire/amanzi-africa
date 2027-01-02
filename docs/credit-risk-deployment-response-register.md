# Deployment response register — AA-CR-MC-001 v1.0

**Related validation request:** [Issue #33](https://github.com/Teresawabwire/amanzi-africa/issues/33)  
**Implementation PR:** [PR #31](https://github.com/Teresawabwire/amanzi-africa/pull/31)  
**Status:** Formal validation request issued; Founder governance resolutions AA-CR-FR-001 approved on 29 December 2026. Deployment lead acknowledgement, named owners, target dates and independent validation remain pending.

## Instructions

Deployment must replace role placeholders with the accepting person's name/role and propose realistic target dates. Do not backdate or infer completion. Every closure requires commit SHA, reproducible test result, supporting evidence and any residual limitation. Credit & Risk findings require independent reviewer disposition.

| Finding | Requirement / gap | Initial disposition | Corrective action / evidence | Owner | Target date | Acceptance / remaining dependency |
|---|---|---|---|---|---|---|
| CR-001 | Hasibu Lite used fixed DSO/DIO cut-offs to select facility pathways and working-capital actions; CCC diagnostic used a fixed 90-day interpretation band. These thresholds were not approved by AA-CR-MC-001. | **Implemented — validation pending** | Added purpose-led guidance helper `hasibu-guidance.js`; facility pathway now follows the user's stated purpose, not DSO/DIO cut-offs; no fixed tenor is prescribed. Removed fixed CCC/DSO/DIO action bands from `ccc-diagnostic.js`. Added `tests/hasibu-guidance.test.js`. Commits: `4a59b77347826675a887f09cef4e05150079d990`, `17da333b607efee747a4db0ea4989c2fdf6c04cc`, `42d75adaeb29873e6af37e29b74f053f39263a05`, `67e862eec988b006bb5942a6e39819feb0dade42`, `a355a26cf8f86269901918d1dbc64e40d9bb4266`. | Deployment Lead (name pending) | TBD by Deployment | CI for latest head; preview QA; synthetic tests; Credit & Risk review of revised wording. |
| CR-002 | Risk mitigation, covenant, pre-drawdown and monitoring documentation required fuller operational field definitions and lifecycle controls. | **Implemented — validation pending** | Expanded `docs/credit-controls-registers.md` to v1.1.0 with fields, lifecycle, synthetic templates, owner/evidence/verification requirements and explicit exclusions. Commit: `71548a2df7dd5f52ba4fee84936de6505a919457`. | Deployment Lead (name pending) | TBD by Deployment | Review document against `credit-controls.js` and tests; Credit & Risk acceptance. |
| CR-003 | Independent calculation verification remains outstanding for all material formulas. | **Open — independent review required** | The selected synthetic expected-output suite contains 34 cases V01–V34, including working-capital, financial-statement, selected ratios, CFADS and facility stress calculations. Automated assertions are not independent review. Credit & Risk must independently recalculate each material formula, identify any additional formulas requiring coverage, and record workpapers, variances, reviewer and date. The workpaper template remains unsigned. | Credit & Risk Reviewer | TBD by reviewer | Signed formula-by-formula workpapers, coverage decision for remaining material formulas and defect disposition. |
| CR-004 | Latest calculation changes and new guidance tests need CI evidence on the current calculation-code baseline. | **Automated test gate passed on current PR head — independent review pending** | GitHub Actions run `52567315265` completed SUCCESS on PR head `0269b118738157bd03da3150398e5744b6cb00b6`. Job `node-tests` completed all steps successfully, including `node --test tests/*.test.js`. This includes strict assessment-record calendar-date validation, three-letter reporting-currency validation, and source-page reference validation with regression cases. This confirms the automated test gate on the current PR head; it does not replace independent recalculation or Credit & Risk validation. | Deployment / CI owner | CI completed 29 Dec 2026 | [Workflow run 52563465738](https://github.com/Teresawabwire/amanzi-africa/actions/runs/52563465738). Credit & Risk must still independently review formula workpapers, test coverage and material assumptions. |
| CR-005 | Rendered desktop/mobile and interactive browser QA remain distinct from deployment READY status. | **Open — execution evidence required** | The connected browser available to this session is read-only and interactive QA has not been evidenced. Deployment must run the CCC form validation, calculations, result rendering, reset, Hasibu report generation, pop-up behaviour, PDF/print layout, navigation and mobile layout on current preview `dpl_FYnRSegAFfkxUxK3sHo1kozCCsAZ` using synthetic values. Record browser/device, steps, expected/actual results, screenshots and defects. | Deployment QA owner (name pending) | Deployment to confirm | Signed QA checklist and screenshot evidence; no live client data or real payment. |
| CR-006 | Integrated synthetic Credit Assessment report requires output-level QA and traceability review. | **Open — output review required** | The source fixture and automated tests assert all 16 sections and non-client-use guardrails, but a rendered/exported sample has not been visually inspected. Generate the synthetic report in the preview, verify all 16 sections, labels, assumptions, source lineage, calculations, risk/covenant/condition statuses, limitations and non-client-use marking; attach the output and completed checklist. | Deployment QA owner (name pending) | Deployment to confirm | Synthetic fixture output and expected/actual checklist; Credit & Risk reviewer sign-off. |
| CR-007 | Risk appetite, credit thresholds, exposure/concentration monitoring, delegated authority and residual-risk governance. | **Founder policy resolutions approved — implementation and calibration remain subject to separate review** | Founder approved all five resolutions in AA-CR-FR-001 on 29 Dec 2026. The approved record is `docs/founder-risk-governance-resolutions.md`, commit `50d0ce63ad7bd11ac001457e498aa87ab783c84d`. Maintain descriptive scales and no universal numeric thresholds until a calibrated proposal is separately approved. | Credit & Risk to implement controlled policy documentation; Founder retains reserved approvals | Approved 29 Dec 2026; implementation dates to be proposed | Founder decision dependency closed for the five resolutions; operationalisation, calibrated numeric limits and any later policy changes still require documented review and approval. |
| CR-008 | Real client document ingestion, OCR/AI, live assessments and production lending recommendations are outside the current clearance. | **Excluded — no implementation authorised** | The CCC page currently displays a disabled PDF file input with an explicit preparation notice. Keep the input disabled and do not accept or process real client files. The future drag-and-drop upload workflow is tracked separately under CR-011; no server-side ingestion, OCR/AI, extraction or live assessment is authorised by this register update. | Deployment + Credit & Risk | Not applicable until separate approval | Separate security, privacy, data-retention, processing-methodology and Credit & Risk approvals plus Founder release required before activation. |
| CR-009 | Review pack metadata must match the current PR head, CI run and preview deployment. | **Updated — latest branch and CI evidence recorded** | Latest PR code head: `0269b118738157bd03da3150398e5744b6cb00b6`; GitHub Actions run `52567315265` completed SUCCESS on that exact commit. Job `node-tests` and the full `node --test tests/*.test.js` command completed successfully. This is automated test evidence only; no current-head preview rebuild or rendered browser QA is evidenced. The previously recorded Vercel preview `dpl_FYnRSegAFfkxUxK3sHo1kozCCsAZ` was READY for an earlier code head; no current-head preview rebuild or rendered browser QA is evidenced. | Deployment documentation owner | Updated 29 Dec 2026 | CI rerun requirement is satisfied for current head. Preview rebuild and interactive desktop/mobile QA remain outstanding. |
| CR-011 / AA-CR-CCC-001 | CCC financial-document drag-and-drop upload requires controlled development and synthetic QA approval, with live document processing and activation prohibited. | **Approved with conditions — controlled development and synthetic QA only** | Founder decision recorded on Issue #32 and PR #31: development and synthetic QA only in non-production environments. Technical design updated at `docs/ccc-financial-accounts-upload-technical-design.md`, commit `7d5d7083bbecd52bfb5c3677b4c24c5a46efbae9`. Current public page retains a disabled PDF input and manual entry; automated guardrail test confirms no file processing/storage handler. CI run `52784160747` completed SUCCESS on the recorded documentation commit; Vercel preview `dpl_BMKULJBWgqWuXamfpJt2CoL812Gx` is READY for that commit. No bucket, schema, RLS, Auth or production settings were changed. | Deployment engineering + Security/Privacy/Records + Credit & Risk | To be proposed by Deployment | Continue synthetic-only non-production implementation/QA. Before any real client documents: separate Security, Privacy/records, extraction-methodology and independent Credit & Risk clearance; tested client isolation, consent, retention/deletion, human confirmation and audit controls; then separate Founder activation approval. Upload remains disabled in client-facing environments. |
| CR-010 | Hasibu Lite PDF/print output currently uses a custom HTML header/footer rather than the exact official Amanzi letterhead supplied in the Library. | **Implementation specification committed; application correction remains open** | Founder approved the continuation-page treatment on 29 Dec 2026. Specification is in `docs/hasibu-letterhead-implementation-spec.md`. The original three-page source PDF has now been located in the ChatGPT Library and visually inspected. Its first-page and continuation-page artwork can be derived; the approved master logo is available as a separate Library asset (SHA-256 `0be999ab035185b0f9c442c5dfda1d5080bbbd33fa299abd38b8e997a1b6b86f`). The repository logo asset was compared by Git blob SHA and does not match the approved master; it must not be used as a substitute. Source-derived first-page and continuation PNGs have now been generated locally at 1654 × 2339 px / 200 DPI and visually inspected; only the continuation page's preprinted numeral was omitted. Their SHA-256 values and source comparison method are recorded in `docs/hasibu-letterhead-implementation-spec.md`. The exact official master logo has now been committed at `assets/AMANZI_AFRICA_OFFICIAL_LOGO_MASTER.webp`; its Git blob SHA `550614c20c0307c760105d5b30117df725471f75` matches the source file's Git blob hash. Founder confirmed top-right placement on page one and Garamond 12 pt. `hasibu-lite.js` now references the exact master asset at the top right and uses Garamond for the base report typography, headings, metrics, tables and list text. Automated source-contract tests were added. The derived stationery backgrounds are still local-only and not integrated; the report still uses its HTML header/footer. No current application-rendered PDF or browser print QA is claimed. | Deployment document-output owner (name pending) | Pending page-aware stationery integration, renderer output QA and independent Credit & Risk disposition | Complete page-aware first-page/continuation stationery integration using the derived source assets; generate one-page and at least three-page synthetic outputs; verify wrapping, numbering and print/PDF; obtain independent Credit & Risk disposition. |

## Evidence rules

- A Vercel deployment state of READY proves build/deployment readiness only; it does not prove interactive QA.
- A passing automated test run proves only the assertions executed on that commit.
- A completed code change is not independently validated until Credit & Risk has reviewed its evidence and recorded a disposition.
- A preview is non-production; do not merge or promote it.

## Release restriction

**NOT APPROVED FOR PRODUCTION USE.** No live client assessments, client financial document ingestion, OCR/AI processing, autonomous credit decisions, production lending recommendations, covenant approvals or pre-drawdown acceptance. No production merge/deployment or production configuration changes. Separate written Credit & Risk production-use clearance and separate Founder release approval remain mandatory.


## Founder approval record — AA-CR-FR-001

On 29 December 2026, the Founder expressly approved all five governance resolutions. This closes the Founder policy-decision dependency for those five resolutions only. It does not close technical QA, independent Credit & Risk validation, or production release. The approval record is committed at `docs/founder-risk-governance-resolutions.md` (commit `50d0ce63ad7bd11ac001457e498aa87ab783c84d`).


## Additional derived-value overflow hardening — 29 December 2026

The shared financial computation, statement analysis and facility scenario modules now reject non-finite derived outputs rather than allowing overflow results to flow into downstream reports.

- Working-capital engine safeguard and regression test: commits `b2a909e` and `7d9ff5a`; CI run `52565429662` — SUCCESS.
- Financial statement analysis safeguard and regression test: commits `e54918b` and `22db873`; CI run `52565777754` — SUCCESS.
- Facility scenario safeguard and corrected boundary regression test: commits `d1c3e76` and `7b91d83`; CI run `52566143557` — SUCCESS.

These are automated synthetic regression results. They do not replace independent formula verification, rendered report inspection, interactive browser QA, or independent Credit & Risk validation. PR #31 remains draft and unmerged; no production clearance is implied.


## CFADS derived-value overflow hardening — 29 December 2026

The CFADS reconciliation now rejects non-finite derived adjustment totals and cash-available-for-debt-service outputs. A synthetic regression test covers overflow from individually finite adjustments.

- Implementation commit: `98eb44e222e3cc0972973d9699cafd539bd082e7`.
- Regression test commit: `9c08ce9d7c6a8d82c70d6ef2687028f2cb99ab6e`.
- GitHub Actions run `52566462138` — SUCCESS; job `node-tests` completed successfully.

This is automated regression evidence only; it does not replace independent calculation verification or Credit & Risk sign-off.


## Current-head verification — 29 December 2026, 19:43 EAT

PR #31 head `efb697de5b3bc5dab3b9c8db08661ad10c2c12b0` was checked directly. GitHub Actions run `52566551017` completed SUCCESS; job `node-tests` completed the checkout, Node.js setup and full `node --test tests/*.test.js` step successfully. This updates the automated-test evidence only. The preview has not been verified at this head, and rendered browser/PDF QA, official stationery integration, independent formula workpapers and signed Credit & Risk validation remain outstanding. PR #31 remains open, draft and unmerged.


## Assessment-record date validation hardening — 29 December 2026

Review identified that the assessment-record date validator relied on `Date.parse`, which can normalise impossible calendar dates instead of rejecting them. The validator now checks the year, month and day components against the resulting UTC calendar date. Regression coverage rejects impossible dates in both financial reporting periods and assessment dates.

- Initial implementation/test commit `c219e56227afa9686472267f9a6ab40cb269705a` failed CI run `52566957893` because the first regex was over-escaped; the failure was diagnosed from the workflow log and was not treated as a pass.
- Corrected implementation commit `fa075f96353e38b3756a3acafb419cb1e68cf383`.
- GitHub Actions run `52567067042` — SUCCESS; full `node --test tests/*.test.js` completed successfully.

This is input-validation hardening for synthetic/non-production assessment records. It is not independent Credit & Risk validation or production clearance.


## Assessment record metadata validation — 29 December 2026

The assessment-record model now validates the reporting currency as a three-letter code and validates source document page references as positive whole numbers. Regression tests cover malformed currency codes and missing/non-numeric, zero and fractional page numbers. The full synthetic test suite passed on code head `0269b118738157bd03da3150398e5744b6` (GitHub Actions run `52567315265` — SUCCESS). These checks strengthen record traceability and input integrity only; independent validation and production clearance remain outstanding.


## Assessment register identifier integrity — 29 December 2026

The assessment-record constructor now rejects duplicate identifiers in each of the four registers: financial input records, risks, covenants and pre-drawdown conditions. This prevents ambiguous evidence links and register references within a case. Regression tests cover duplicate identifiers in all four registers. GitHub Actions run `52567785683` completed SUCCESS on code head `f1194a7cd8acf3d58f9ace536e0c0fa2f642a10f`; the full `node --test tests/*.test.js` suite passed. This remains synthetic/non-production input integrity work and does not constitute independent Credit & Risk validation or production clearance.


## Assessment collection and evidence-link integrity — 29 December 2026

Assessment-case inputs now reject malformed collection shapes for financial records, risks, covenants, pre-drawdown conditions, and financial adjustments. Risk evidence references must be supplied as an array, must not contain duplicate record IDs, and continue to be checked against existing financial-record IDs. Regression tests cover malformed collections and duplicate evidence references. GitHub Actions run `52568134702` completed SUCCESS on code head `1817210552745114b8c3d9d28553f516f491dfba`; the full `node --test tests/*.test.js` suite passed. This is synthetic/non-production input validation only; independent Credit & Risk validation and production clearance remain outstanding.


## Assessment timestamp and metadata type validation — 29 December 2026

Assessment records now require explicit-timezone ISO 8601 timestamps for capture, adjustment, review (when supplied), and case creation metadata. Validation rejects malformed dates, impossible calendar dates, invalid clock times and invalid timezone offsets. Optional text metadata is no longer silently coerced from objects or other non-text values. Regression tests cover malformed timestamps and non-text optional metadata. GitHub Actions run `52568548259` completed SUCCESS on code head `cefd61eede11b2e675e944285e153cbb68bd680c`; the full `node --test tests/*.test.js` suite passed. These are synthetic input-integrity controls only; they do not constitute independent Credit & Risk validation or production clearance.


## Assessment timestamp boundaries and scalar-input validation — 29 December 2026

Additional synthetic regression tests cover timezone offset boundaries (including offsets beyond the supported ISO 8601 maximum and invalid offset minutes), review timestamp validation, and rejection of object/array coercion for financial values or source page references. Financial values now accept only numeric primitives or numeric text; source page references accept numeric primitives or digit-only text and must remain positive safe integers. The full `node --test tests/*.test.js` suite passed on code head `3492ae5d4492880d36780406eeb623dfe0c95b51`; GitHub Actions run `52569126188` completed SUCCESS. The timezone-boundary test commit `397d0094af7b085b0402b17e1eaa24121c3b4f6c` also passed full CI run `52569040170`. These are input-integrity safeguards in synthetic/non-production development only; independent Credit & Risk validation and production clearance remain outstanding.


## Assessment record object-shape validation — 29 December 2026

The assessment-record constructors now reject arrays and malformed top-level or nested metadata values where object records are required. Source and reviewer metadata must be objects; the assessment case and financial input record must also be objects. Invalid falsey review-status values are no longer silently replaced by the default `not_reviewed` state. Regression tests cover array-shaped case/financial records, array and scalar source/reviewer metadata, invalid Boolean review status, and a valid source-page control case.

- Implementation and regression-test head: `7e2b3e49f3129e44d6ff57653a2ec4f6a7a1bf63`.
- GitHub Actions run `52569657250` — SUCCESS; workflow `Financial engine tests` completed on the exact current PR head.
- PR #31 remains open, draft and unmerged.

This confirms automated synthetic regression tests only. It does not constitute independent formula verification, rendered report inspection, interactive browser QA, independent Credit & Risk validation or production clearance.


## Fractional ISO timestamp validation correction — 29 December 2026

A focused review of the assessment-record timestamp validator found that the fractional-second separator was over-escaped, so otherwise valid timestamps containing fractional seconds were not accepted. The pattern now accepts the ISO decimal point and permits one to nine fractional digits. Regression tests confirm acceptance of a nine-digit fractional timestamp and rejection of excess precision.

- Corrective implementation commit: `c8f03b74214386f66ebdbb954aa77311e51cd52e`.
- Regression test commit / current PR head: `8e8bd3615a02c90fd087a21a95557da41f1a8247`.
- GitHub Actions push run `52570651078` — SUCCESS.
- GitHub Actions pull-request run `52570661914` — SUCCESS; job `node-tests` completed the full `node --test tests/*.test.js` step successfully.

This correction is limited to synthetic/non-production assessment-record timestamp validation. It does not constitute independent Credit & Risk validation or production clearance.


## Current-head CI and preview lookup — 29 December 2026

The current PR head is `c3a4622a1d426fdb671ae43867a97340f25bbd67`. GitHub Actions push run `52570787874` and pull-request run `52570799219` both completed SUCCESS; the `node-tests` job completed the full synthetic test command. A Vercel preview lookup for this exact commit returned no deployment record at the time checked. No preview URL or rendered browser QA is therefore claimed for this head. PR #31 remains open, draft and unmerged.


## Current PR-head CI verification — 29 December 2026, 20:06 EAT

PR #31 was checked directly and remains open, draft and unmerged. Its current head is `fa85bf14799d74bde2f6d19427b396ecb31b4bc6`. GitHub Actions pull-request run `52570912490` completed SUCCESS on that exact head; the `node-tests` job completed checkout, Node.js setup and the full `node --test tests/*.test.js` step successfully. This supersedes the earlier current-head entry above for the present PR state. It confirms automated synthetic test execution only. The current-head preview rebuild, interactive desktop/mobile QA, rendered Hasibu Lite letterhead output, independent formula workpapers, Deployment technical acceptance and independent Credit & Risk validation remain unverified/open. PR #31 remains draft and unmerged; no production clearance is implied.


## Assessment register entry-shape validation — 29 December 2026

Assessment-case validation now rejects non-object entries within risk, covenant, pre-drawdown and financial-adjustment collections before reading their fields. Risk origin and human-review status now default only when omitted; supplied falsey or malformed values are rejected rather than silently replaced. Regression tests cover null/array/string entries, malformed adjustments, invalid risk-origin and review states, and valid omitted defaults.

- Implementation commit: `b46cd77e5fec548762836e9b1f9cca8d1f502390`.
- Regression-test / PR head: `3c5749766f79e81d5400f5da7f1a7d1536c64b32`.
- GitHub Actions push run `52571286275` — SUCCESS; `node-tests` completed the full `node --test tests/*.test.js` step.
- PR #31 remains open, draft and unmerged.

This confirms synthetic input-validation tests only. It does not establish independent formula verification, rendered report correctness, interactive browser QA, Deployment technical acceptance, independent Credit & Risk validation or production clearance.


## Integrated synthetic report validator hardening — 29 December 2026

The integrated report validator now checks that the report remains explicitly not for client/lender use, contains no real client data, makes no automated credit decision, blocks production use, and requires human review. It also enforces the 16 ordered report sections and the unverified pre-drawdown / proposed covenant states. Regression tests attempt to tamper with each of these guardrails and confirm rejection.

- Validator implementation commit: `2c82ca1a014ab87a59417e3e3b3e58024c6ffa0b`.
- Regression tests / current PR head: `898986cfc5064cf9a23995b026c7869295f3af6d`.
- GitHub Actions push run `52572102698` — SUCCESS.
- GitHub Actions pull-request run `52572114965` — SUCCESS; `node-tests` completed the full `node --test tests/*.test.js` step.
- PR #31 remains open, draft and unmerged.

Vercel preview lookup for this head returned no deployment. The PR also contains Vercel bot notices that the project's deployment API quota has been exceeded (more than 100 deployments in the daily period); preview rebuild is blocked by that platform limit at present. No current-head preview or rendered browser QA is claimed.

These tests strengthen the synthetic report validator only. They do not constitute independent Credit & Risk validation, independent formula sign-off, Deployment acceptance or production clearance.

## Cross-register integrity and control-state audit hardening — 29 December 2026

The assessment workflow now rejects identifier collisions across financial, risk, covenant and pre-drawdown registers. The integrated synthetic report validator checks that case-level and report-level risk, covenant and pre-drawdown records agree; mitigation actions must reference a risk in the same case; monitoring events must reference the same case and known risks. Required register arrays and synthetic fixture completeness are enforced.

Control lifecycle validation now requires:
- Evidence, reviewer and timestamp before a pre-drawdown condition can be marked verified.
- Lender authority evidence, authorised reviewer, timestamp and audit note before a pre-drawdown condition can be recorded as waived.
- Completion evidence, reviewer and timestamp before mitigation can be marked verified-closed.
- Reviewer, timestamp and resolution note before a monitoring alert can be marked resolved or closed-no-action.
- Unique monitoring risk links and reviewer identity for timestamped reviews.

Regression tests cover cross-register ID collisions, orphaned mitigation, cross-case monitoring, report/case register mismatches, missing registers, unaudited waivers and alert closures.

- Cross-register assessment identifier implementation: `1a20ab532eb8eb6656dd8943608727e93c0f16b0`.
- Integrated report validator and synthetic fixture: `aa18a1067c866dbac4cace9bd62ca8468f603579`, with register ID alignment `d80c6b6ded8da8bf6bfac98e3aa59de0bfa7318d` and completeness checks `5d6ae332b1faa4947b1176f017cdced6ec43b83e`.
- Cross-register regression tests: `040fed86668c9abb0ff7d9d79b998ce8205b4056`, `c6974ab2f46508e8bf7471fe5b9407985096881a`, `f7662d66cb05d0439b4f563222a8645e3ff510cd`.
- Waiver and alert-closure audit controls: `bffbb964c565d98721acd5a58201cfd2232a3e52`; tests: `a0b5f31999d02d27231902e5d9b57a9700a59326`.
- GitHub Actions push run `52573858820` — SUCCESS.
- GitHub Actions pull-request run `52573870460` — SUCCESS; full `node --test tests/*.test.js` step completed successfully on the exact tested head `a0b5f31999d02d27231902e5d9b57a9700a59326`.

This is automated synthetic validation only. It does not confirm source evidence, independent reviewer credentials, lender authority, business effectiveness, rendered report quality, browser QA, independent Credit & Risk acceptance or production clearance. PR #31 remains draft and unmerged.
## Financial observation and CFADS provenance validation — 29 December 2026

The financial interpretation module now rejects Boolean/array/object numeric coercion and non-text source metadata. Review status defaults only when omitted; a supplied review state requires both reviewer identity and a valid ISO 8601 timestamp with explicit timezone. CFADS reconciliation rejects malformed top-level/adjustment objects and array/object amount coercion; supplied falsey verification states are not silently replaced by `unverified`.

- Financial interpretation implementation and tests: `700468c742dd83de2572ce16481590cc6afe7b3b`, timestamp-expression correction `596784906ea44b56a3f29dad4fb7fbfea6bb3453`, tests `c7c0054adcee482c78dc32160288ebd6ed8ea49b` and Boolean-input correction/test `54b2dc257e807c3f520567b314b8223e0315012a`, `0757dd03623334489c81deaa263781a9118fdcdd`, assertion correction `a9e3851d32b1fffb5cadbc83130a8bcc8bbe2e23`.
- CFADS validation implementation: `5185bb6a2b6241b578f6796a757b1fe00ec281d3`; regression tests: `acb58221d1612a9b783dc8dfad3b8e4eb4ba030a`.
- Initial CI on `0757dd03623334489c81deaa263781a9118fdcdd` failed because one existing test still expected the former reviewer-only error text after the control was strengthened to require reviewer and timestamp. The test assertion was corrected; this failure was not treated as a pass.
- GitHub Actions push run `52574655633` — SUCCESS.
- GitHub Actions pull-request run `52574666892` — SUCCESS; full `node --test tests/*.test.js` completed successfully on exact tested head `a9e3851d32b1fffb5cadbc83130a8bcc8bbe2e23`.

This is automated synthetic input validation only. It does not prove source authenticity, independent formula verification, rendered report correctness, browser QA, independent Credit & Risk acceptance or production clearance.

## Calculation-to-source traceability — 29 December 2026

**Status: synthetic implementation and automated tests completed; independent validation remains open.** Added a calculation-to-source traceability validator and connected it to the integrated synthetic assessment. Material calculation fields link to financial record IDs; currency, period, source-reference presence and verification status are checked. CFADS opening cash flow and individual adjustments are traced to source records, with amount/reference conflicts, missing sources and period/currency mismatches flagged.

The synthetic test fixture deliberately retains management-declared and analyst-estimated evidence, so the result is **linked pending independent verification**, not independently verified. The validator does not authenticate source documents or replace signed reviewer workpapers.

- Implementation and integration: commits `5ba092c`, `ae2a08c`, `ebcc84d`, `8e2a613`, `dc6f3b8`, `9820699`.
- Regression tests: commit `7af4b18222dd2c86c66fd2ade4e002c07d4a3b5c`.
- Push run `52576213574` — SUCCESS.
- Pull-request run `52576222578` — SUCCESS.

This closes the code/test portion of this batch only. Independent Credit & Risk validation, rendered report inspection, browser QA, Deployment acceptance and separate Founder production release remain outstanding. PR #31 remains draft and unmerged.


## Full financial-statement input traceability — 29 December 2026

**Status: synthetic implementation and automated tests completed; independent validation remains open.** The integrated synthetic case now maps all 23 raw financial inputs consumed by the analysis: six income-statement, eight balance-sheet, six cash-flow and three debt-service inputs. Each mapping checks the source record ID, exact input amount, reporting currency, relevant period, source-reference presence and verification status. CFADS opening cash flow and each CFADS adjustment retain their additional source/amount/reference/period/currency checks.

The validator now reports source-value conflicts as blocking issues. Regression tests verify all 23 mappings and deliberately inconsistent source amounts. The synthetic fixture has 23 source records and remains **linked pending independent verification**; management-declared and analyst-estimated records have not been promoted to independently verified.

- Validator source-value check: commit `778c68f7662660e6f39679d3ff9dfc698ba69a0e`.
- Integrated mapping and statement input wiring: commits `969cb3cf4b2267f46a5217a2637260dbd800da19`, `2533a5f918a0e93d02977f515dd153218ab89878`, `7ab412db6f7cd92f5a621bdec6b6df5d3c3794ae`, `ebc717869fd3b8efe7d2bb591928712aa51e96f6`.
- Source-value regression test: commit `c6f917a592b1993ef5a0e00bd4866977f60532ac`.
- Push run `52577094546` — SUCCESS.
- Pull-request run `52577102149` — SUCCESS.

This completes only the controlled synthetic code/test work. It does not establish authenticity or completeness of real financial statements, accounting-policy comparability, independent formula verification, rendered report QA, browser QA, Deployment acceptance or production clearance. PR #31 remains draft, open and unmerged.


## Evidence refresh — 30 December 2026

PR #31 was checked directly before this update and remains **open, draft and unmerged**. The latest PR head at the time of review was `4870fd64977ed37dc33574ae987844cd26fc76d7`.

- The latest calculation-code/test head is `c6f917a592b1993ef5a0e00bd4866977f60532ac`. Push CI run `52577094546` and pull-request CI run `52577102149` both completed SUCCESS.
- The documentation-only head `4870fd64977ed37dc33574ae987844cd26fc76d7` passed push run `52577253701` and pull-request run `52577262545`, both SUCCESS.
- The synthetic integrated assessment now maps all 23 raw financial inputs (six income-statement, eight balance-sheet, six cash-flow and three debt-service inputs) to source records and checks source identity, amount, currency, period, source reference and verification status. The synthetic evidence remains **linked pending independent verification**.
- The methodology review pack has been refreshed to identify the current PR head and latest CI evidence. Its prior preview reference was superseded: Vercel bot notices report the daily deployment API quota was exceeded, and no current-head preview or rendered browser QA is evidenced.

### Outstanding acceptance gates (unchanged)

| Gate | Current evidence/status | Required closure evidence |
|---|---|---|
| CR-003 — independent calculations | Open; automated 16-case assertions are not independent sign-off | Credit & Risk reviewer workpapers, independent recalculation, variance and disposition for each material formula |
| CR-005/009 — browser QA and preview | Open; current-head preview unavailable at last check; browser session is read-only | Deployment-provided current-preview URL, dated desktop/mobile screenshots, test steps and expected/actual results |
| CR-006 — integrated report output | Open; 16-section structure is tested in code, not visually accepted as a rendered output | Synthetic rendered/exported report and completed output checklist |
| CR-010 — Hasibu Lite letterhead | Open; implementation specification exists, but app still uses custom header/footer and actual stationery assets are not integrated | Exact approved first-page and continuation stationery assets, application integration, one-page and multi-page output inspection |
| Deployment technical acceptance | Open; no named Deployment owner acknowledgement or signed completion pack recorded | Named owner, target dates, issue-by-issue evidence and signed technical completion |
| Independent Credit & Risk validation | Open; no independent reviewer conclusion/signature recorded | Reviewer identity, completed methodology/formula review, finding dispositions and written validation conclusion |

No work in this evidence refresh authorises production use, merge, production deployment, production configuration changes, live client-data processing or automated credit decisions. Separate written Credit & Risk production-use clearance and a separate Founder release decision remain mandatory.


## Two-hour evidence batch — 30 December 2026

PR #31 current head at this evidence check: `ae5230f4e1c5ad3d867048f2f1e47a993acd8ebe`; status remains open, draft and unmerged.

- The latest documentation commit `ae5230f4e1c5ad3d867048f2f1e47a993acd8ebe` passed push run `52683033391` and pull-request run `52683038985`, both SUCCESS.
- Added `docs/credit-risk-independent-review-workpaper-template.md` (commit `ddb63d101cc041cb7aa162debfc76b826552c3e7`). It provides blank independent-review fields for V01–V16, variance/tolerance and disposition, plus a reviewer challenge list for formulas outside the 16 selected cases. No reviewer work has been performed or signed by this template.
- Updated `docs/credit-risk-methodology-review-pack.md` to link the template, identify the 23 synthetic input mappings and refresh the preview limitation. Documentation commit: `bf1d96c26f7718d2f9dee1890cee1493a9cc36dc`.
- Code/test evidence remains calculation-code head `c6f917a592b1993ef5a0e00bd4866977f60532ac`, push run `52577094546` and PR run `52577102149`, both SUCCESS. Documentation head `4870fd64977ed37dc33574ae987844cd26fc76d7`, push run `52577253701` and PR run `52577262545`, both SUCCESS.

### Formula coverage limitation identified

The 16 independent expected-output cases cover selected core calculations only. The broader master register also lists EBIT, profit before tax, additional profitability and liquidity ratios, leverage/coverage ratios, return ratios, additional cash-flow calculations and facility scenario branches. Existing module tests assert several of these behaviours, but they are not all separately represented as independent expected-output workpapers. Credit & Risk must decide which additional material formulas require independent recalculation and record any exclusions. Do not describe the 16-case pack as complete independent verification of every formula.

### CR-010 implementation boundary

Current `hasibu-lite.js` still emits its custom logo header and custom footer. The current print-layout test checks general CSS wrapping/page-break safeguards only; it does not assert official stationery use, first-page/continuation backgrounds or sequential page numbering. The official letterhead integration and rendered one-page/multi-page acceptance remain open. No substitute asset or unverified rendering has been committed.

The newly added review template and updated pack are documentation aids only. No independent reviewer, Deployment owner or production approver has signed off. Production restrictions and separate Founder release gate remain unchanged.


### CI completion confirmation — 30 December 2026

The evidence-batch head `d488687582a343612a3288ccfaa671ad724d00b9` completed the full workflow command `node --test tests/*.test.js` successfully in both event contexts:

- Push run `52686240455`: SUCCESS; job `node-tests`; 132 passed, 0 failed.
- Pull-request run `52686246653`: SUCCESS; job `node-tests`; 132 passed, 0 failed.

These are automated repository tests, including the newly added documentation-only changes. They do not close independent formula review, CR-010 official letterhead integration, rendered report inspection, browser QA, Deployment acceptance or production release.


## Expanded independent calculation batch — 30 December 2026

The selected synthetic expected-output suite has been expanded from 16 to 28 cases (V01–V28).

- V17–V18: EBIT and profit before tax.
- V19–V20: quick assets and quick ratio.
- V21–V22: total liabilities to equity and total liabilities to assets.
- V23–V25: interest coverage, return on assets using closing assets and return on equity using closing equity.
- V26–V28: five-day inventory release, receivables release and payables preservation illustrations.

Code/test commit: `36a4919d9d4d2426723e9a44e92fda8987be82ba`. Updated register: `docs/independent-calculation-verification-register.md`; reviewer workpaper: `docs/credit-risk-independent-review-workpaper-template.md`; master mapping: `docs/master-financial-computation-register.md`; methodology change log: `docs/financial-methodology-change-log.md`.

The new expected values are asserted by automated tests against fixed synthetic inputs. They have not been independently signed off by a Credit & Risk reviewer. The selected set still does not cover every formula, proxy, accounting classification, stress branch or exception path.


### Expanded calculation batch — CI evidence confirmation

The expanded test/code head `90ef626c097c77be04516a8ea6c6376daa9d9577` completed the full workflow `node --test tests/*.test.js` in both event contexts:

- Push run `52686974281`: SUCCESS; 144 tests passed, 0 failed.
- Pull-request run `52686977379`: SUCCESS; 144 tests passed, 0 failed.

The 12 new assertions V17–V28 therefore executed successfully in CI. The latest follow-on documentation-only commit normalises review-pack line breaks; its own CI status is tracked separately. This evidence remains automated synthetic testing, not independent Credit & Risk recalculation or sign-off.


## CFADS and facility stress verification expansion — 30 December 2026

The selected synthetic expected-output suite has been expanded from 28 to 34 cases (V01–V34). New cases:

- V29: explicit CFADS bridge from KES 950,000 starting operating cash flow less KES 250,000 stated capital expenditure.
- V30–V32: zero-rate monthly payment, total repayments and total interest for KES 1.2 million over 12 months.
- V33: stressed monthly CFADS after an explicit 20% reduction.
- V34: stressed monthly repayment after a three-percentage-point annual rate increase.

Test commit: `a9f8a5f57cab9572733c71cb1afabfd00ff6ff94`. Supporting documentation and reviewer template updated. CI for this latest test commit must be checked before acceptance. The independent reviewer template remains blank; no Credit & Risk sign-off is implied.


### 34-case CFADS/facility expansion — CI confirmation

The expanded calculation test commit `a9f8a5f57cab9572733c71cb1afabfd00ff6ff94` passed the full Node test suite in both workflow contexts:

- Push run `52687323099`: SUCCESS; 150 passed, 0 failed.
- Pull-request run `52687329570`: SUCCESS; 150 passed, 0 failed.

The six new cases V29–V34 executed successfully. This is automated synthetic evidence only. Independent reviewer recalculation and sign-off remain outstanding. The latest documentation-only commits are subject to their own CI checks; no production clearance is implied.

| CR-011 | The CCC diagnostic must provide a secure drag-and-drop PDF accounts workflow while preserving manual entry. | **Design and safe-state guardrail test committed; implementation/activation open** | Read-only Supabase inspection confirms the project is ACTIVE_HEALTHY, the existing client-documents bucket is private with a 10 MiB limit but permits multiple document MIME types, and client-scoped Storage INSERT/SELECT policies exist. Existing general portal upload code is separate from the public CCC page. The CCC input remains disabled and has no processing handler. A separate safe usability correction now wraps the calculation callback in error recovery: if calculation throws, the error is shown and the Calculate button/progress indicator are restored for retry. A regression test covers this recovery. This does not enable file upload or change the document-processing boundary. Added `docs/ccc-financial-accounts-upload-technical-design.md` (commit `51f5fb8ce519e4d2287dd0c718f929b4c93f2428`) recommending a dedicated private PDF-only bucket, authenticated active-client mapping, separate use/retention consent, human confirmation of any later extracted values, and 20 negative/positive acceptance tests. Added `tests/ccc-upload-guardrails.test.js` (commit `957c65ac47f54680f41bace444442518ab096e30`) to ensure the CCC upload remains disabled and manual entry stays available until approval. No bucket, schema, RLS, Auth or production configuration was changed. Both CI workflows passed on register head `362ef1351985aca4f51f136054107d5b24b156c2`: push run `52706394638` and PR run `52706400319`, each reporting 152 passed, 0 failed. This validates the automated guardrails and existing tests only; it is not upload-functionality, security-penetration or production acceptance. | Deployment security owner, Privacy/records owner and Credit & Risk reviewer (names pending) | To be proposed after design review | Approve data flow, bucket and metadata design; verify authenticated client isolation, PDF content validation, size limit, consent, retention/deletion and audit; complete synthetic-only end-to-end tests; Credit & Risk written clearance; separate Founder activation approval. Manual CCC entry remains available. |

| CR-012 | Supabase Security Advisor identifies two platform security warnings outside the CCC upload scope. | **Open — separate security review required** | Read-only Security Advisor check on 30 Dec 2026 reported `public.admin_create_invoice(p_payment_schedule_id uuid)` as SECURITY DEFINER and executable by `anon` and `authenticated`, and reported leaked-password protection disabled. No changes were made. Review the function body, intended caller, EXECUTE grants and admin authorization; then decide whether to revoke public execution or move/harden the function. Review and enable leaked-password protection through the approved Auth settings change process. | Deployment security owner / Supabase administrator (name pending) | To be assigned | Written risk assessment, least-privilege grant verification, negative anon/client tests, Auth setting verification and separate approval before any change. Do not alter invoice functionality or Auth settings without reviewed change plan. |

### CR-012 — detailed read-only security review (30 December 2026)

Added `docs/supabase-security-review-2026-12-30.md`. The review reconfirmed the live Security Advisor findings and inspected the current function definitions and effective privileges:

- `public.admin_create_invoice(uuid)` is owned by `postgres`, marked `SECURITY DEFINER`, and has effective EXECUTE for `PUBLIC`, `anon` and `authenticated`. Its body checks `private.is_admin()` before invoice operations.
- `private.is_admin()` is a `SECURITY DEFINER` predicate with an empty search path. It checks `public.profiles.id = auth.uid()` and `role = 'admin'`; direct EXECUTE is not granted to `anon`.
- The inspected body provides a substantive authorization control, so the Advisor finding is not, by itself, proof of unauthorised invoice creation. However, the RPC is callable more broadly than necessary and needs least-privilege hardening and negative-call tests.
- The actual application/server caller could not be established from the available repository search result. Deployment must map the caller before any authenticated grant is revoked or the function is moved out of the exposed schema.
- Proposed sequence: verify caller; preserve the internal admin check and invoice behaviour; revoke `PUBLIC`/`anon` execution first if compatible; consider removing direct authenticated RPC access only after moving the workflow to a trusted backend; regression-test admin/non-admin/anonymous/idempotency paths; review empty search path hardening.
- Leaked-password protection remains disabled. Confirm plan eligibility, approve the Auth configuration change, enable through the dashboard, and verify using controlled test accounts.

**No change was applied** to database grants, function definitions, invoice logic, Auth settings or production configuration. CR-012 remains open. The detailed proposal is not implementation approval.


**CR-012 caller trace update (30 December 2026):** Repository inspection identified the live application call in `portal.js` lines 1328–1342: the administrator payment workspace invokes `client.rpc("admin_create_invoice", { p_payment_schedule_id })` directly from the browser's authenticated Supabase client. The portal UI checks `profiles.role = 'admin'` in `verifyAdministrator()` (lines 390–416), but this browser-side check is not the security boundary; the PostgreSQL `private.is_admin()` check is. Proposed safe sequence is now specific: revoke `PUBLIC`/`anon` execution only after staging validation, retain `authenticated` while this direct browser RPC remains, and consider eliminating authenticated RPC access only after moving invoice creation behind a trusted backend route and regression-testing it. This resolves the caller-identification dependency; no permission/function/Auth change has been applied.


### CR-012 evidence correction and staging test boundary — 30 December 2026

This addendum supersedes the earlier sentence in the CR-012 review narrative stating that the application caller could not be established. The later repository trace is definitive for the current implementation:

- `portal.js` lines 1328–1342 call `client.rpc("admin_create_invoice", { p_payment_schedule_id })` directly from the signed-in administrator browser workspace.
- `verifyAdministrator()` (lines 390–416) is a client-side workspace gate only. The database-side `private.is_admin()` predicate remains the effective authorization check inside the SECURITY DEFINER function.
- **Grant decision boundary:** do not revoke `authenticated` EXECUTE while this browser-side RPC remains the active caller. A minimal `PUBLIC`/`anon` revoke may be tested only in an isolated staging/test project after confirming the test environment, preserving the authenticated grant and validating anonymous denial, authenticated non-admin denial, admin invoice creation and idempotent repeat behaviour.
- No isolated staging project or staging test evidence has been supplied in this work session. Therefore no SQL grant change, migration, live negative-call test, invoice regression test or Auth setting change has been performed. The production Supabase project remains unchanged.
- The stronger removal of authenticated direct RPC access is deferred until a trusted backend replacement is implemented and tested. The leaked-password protection setting remains a separate approved-change item.

### Latest repository CI evidence — 30 December 2026

PR #31 head `f6ef7193d1c1121ce2e23110279b337e73acbb73` completed both GitHub Actions workflows successfully:

- Push run `52708860623`: `node-tests` SUCCESS; `node --test tests/*.test.js` completed.
- Pull-request run `52708863849`: `node-tests` SUCCESS; `node --test tests/*.test.js` completed.

These are automated repository tests. They do not constitute staging permission tests, independent Credit & Risk validation, interactive browser QA, Hasibu rendered-output acceptance or production clearance. PR #31 remains open, draft and unmerged.


## CR-012 staging environment discovery — 30 December 2026

A read-only Supabase inventory found one connected project, `amanzi-africa-client-portal` (`ycerajvpuvhesmoigmms`), in `eu-central-1`, status `ACTIVE_HEALTHY`, and **zero development branches**. No separate staging project was identified in the connected account. This confirms that the staging permission regression plan cannot yet be executed against an identified non-production target.

- Discovery method: connected Supabase project and development-branch inventory; read-only.
- Result: no staging project/branch identified.
- No project or branch was created because creating a branch may incur additional compute charges and requires cost review/confirmation.
- No SQL, grants, function, Auth, Storage, RLS or production settings were changed.
- **Disposition: BLOCKED — staging target and cost/approval decision required.**
- Evidence comment recorded on Issue #33, 30 December 2026.



### CR-010 source-artwork recovery and current acceptance boundary — 30 December 2026

The original `Amanzi_Africa_Letterhead_Designs.pdf` has been recovered from the Library into the working environment. Its source PDF remains unchanged. Source-derived first-page and continuation-page SVG renderings have been generated locally from the original PDF and visually inspected against the source. The first-page design retains the curved green header and footer; the continuation design retains the full-width green header and gold footer rule. The official logo remains a separate exact master asset and is to appear top-right on page one only. The continuation page must use sequential report pagination without a second logo.

The SVG derivatives are still local working assets and are **not committed**. The current `hasibu-lite.js` still uses its custom HTML header/footer; no page-aware stationery renderer has been integrated. No application-generated one-page or three-page PDF has been accepted, and no live browser print QA is claimed.

Latest source-level CI evidence on PR head `83ec3eef676d08f2c29f304763ab63ca5a4efadb`:
- Push run `52773426264`: SUCCESS; `node-tests` completed.
- Pull-request run `52773435929`: SUCCESS; `node-tests` completed.

These CI results cover automated repository tests only. CR-010 remains open pending committed approved artwork, page-aware renderer integration, real application-generated PDF inspection and independent Credit & Risk disposition.


### PR #31 CI refresh — 30 December 2026

The latest PR head at this refresh is `be13363d483d3013b25244abaa82c7e437e76186`. Both workflows were re-queried against this exact SHA and completed successfully:

- Push run `52774874385`: workflow `Financial engine tests`; job `node-tests` SUCCESS; step `Run synthetic calculation tests` SUCCESS.
- Pull-request run `52774883736`: workflow `Financial engine tests`; job `node-tests` SUCCESS; step `Run synthetic calculation tests` SUCCESS.

This corrects the older CR-010 note above, which recorded the earlier CI lookup as empty. The CI refresh establishes the automated test gate on the current PR head; it does not establish a new assertion count, browser QA, app-generated PDF acceptance, independent Credit & Risk validation, staging security testing or production clearance. PR #31 remains open, draft and unmerged.


## CCC diagnostic signed working-capital correction — 30 December 2026

- Source review found the public CCC diagnostic still clamped negative net operating working capital to zero in the indicative funding read and in the working-capital value passed to the enquiry handoff.
- Corrected both uses to preserve the signed value in `ccc-diagnostic.js`.
- Added regression coverage to `tests/ccc-upload-guardrails.test.js` to assert signed output and prevent reintroduction of `Math.max(0, net)`.
- Renderer commit: `b165149e288c6f3e984fd73982b492d704521f7d`.
- Test commit: `8be34e9313b0871f83035cd202b1f8a3a13e33d3`.
- Latest PR head at time of this register update: `8be34e9313b0871f83035cd202b1f8a3a13e33d3`.
- Workflow lookup for that head returned no workflow runs. Automated CI verification is therefore **pending**, not passed.
- This is a source correction and regression assertion only. It does not constitute browser QA, independent Credit & Risk validation or production clearance.


## CI re-test — signed CCC working-capital correction — 30 December 2026

The regression assertion was corrected in commit `73cdcd79347b0824fc2a29d8f2e819dd20e60d05`. GitHub Actions push run `52781395327` completed **SUCCESS** on this commit. Job `node-tests` completed all steps successfully: **165 tests passed, 0 failed**, including the signed-NOWC diagnostic and enquiry-handoff regression test. This verifies the automated Node suite on this commit only. It does not constitute browser QA, rendered PDF acceptance, independent Credit & Risk validation or production clearance.


## Current-head evidence refresh — 31 December 2026

This addendum supersedes earlier head-specific CI and preview references above where they differ. It records the latest verified state without changing the underlying Credit & Risk dispositions.

- PR #31 head: `c3c5c6dc89efc832a4903429e3fa539f0a24f723`.
- GitHub Actions push run `52912555453` and pull-request run `52912558744` both completed SUCCESS on this exact head. Both `node-tests` jobs ran `node --test tests/*.test.js`; the repository currently contains 16 test files.
- The Hasibu report-privacy suite now asserts that generated report HTML sets the site origin as its base URL, supporting resolution of relative assets in the report window. This is a source-level regression assertion, not browser proof that every asset loads.
- The Hasibu print-layout suite checks source/CSS contracts (including Garamond 12 pt, logo placement, wrapping and page-break rules). It does not generate or visually inspect an application PDF. Therefore one-page and three-page PDF output, page-aware stationery fidelity, pagination and print/Save-as-PDF acceptance remain open.
- Exact-head Vercel preview deployment `dpl_A1xrLJDcCSEixmTTy8M5Vb256J7k` is READY at `https://amanzi-africa-f161h45qa-teresagaudensiaabongowabwire-1496.vercel.app`. READY is not interactive browser acceptance; desktop/mobile interaction remains untested.
- The recovered original letterhead PDF remains unchanged. Its available page-two artwork contains a preprinted numeral `1`, which conflicts with the approved continuation-page requirement. The separately inspected `Amanzi Africa Letterhead Template.png` is a one-page template and is not a valid substitute. No artwork was altered or committed; exact approved continuation artwork remains unresolved.
- CR-003 remains open: no independent Credit & Risk reviewer workpaper has been completed or signed. Automated tests are not independent recalculation.
- CR-012 remains open under the zero-budget constraint: no isolated staging target or branch has been identified, so S01–S10 remain not executed. No SQL, grants, function, Auth, Storage, RLS or production configuration was changed.

**Current conclusion:** the automated source test gate and exact-head preview build are verified. Interactive QA, rendered PDF acceptance, independent calculation validation, exact continuation stationery, and isolated security regression testing are not complete. PR #31 remains draft, open and unmerged; no production clearance is implied.
