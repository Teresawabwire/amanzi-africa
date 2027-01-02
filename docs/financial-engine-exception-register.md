# Financial engine exception and validation register

**Reference:** AA-CR-MC-001 v1.0  
**Status:** Open validation register for controlled development; not a production defect certificate.  
**Last updated:** 29 December 2026

## Register

| ID | Type | Item / exposure | Current treatment | Owner | Closure / acceptance evidence | Status |
|---|---|---|---|---|---|---|
| EX-001 | Independent review | Material formulas have synthetic automated checks but not a signed independent Credit & Risk recalculation workpaper for every formula. | Sixteen independently derived synthetic expected values are asserted by tests. | Credit & Risk | Formula-by-formula reviewer workpaper, named reviewer, date, exceptions and sign-off. | Open |
| EX-002 | Coverage gap | Sixteen cases do not cover every formula, input combination, accounting treatment or exception branch. | Current test register identifies the selected 16 cases; other module tests cover selected validation and zero-denominator behaviour. | Development + Credit & Risk | Expanded edge-case matrix, expected outputs, actual outputs and defect disposition. | Open |
| EX-003 | Methodology decision | DSO and DPO depend on credit sales and credit purchases respectively; complete source data may not always be available. | Preferred inputs and proxy limitations are documented; proxy choice is not automatically inferred. | Credit & Risk | Approved proxy hierarchy, evidence requirements and disclosure wording. | Open |
| EX-004 | Methodology decision | CFADS can vary by lender definition and transaction structure. | Explicit signed reconciliation bridge; no default adjustments are inferred. | Credit & Risk | Approved CFADS definition(s), adjustment treatment, source requirements and double-counting controls. | Open |
| EX-005 | Calibration dependency | Five-level likelihood and impact scales are not yet calibrated into an approved matrix or risk appetite. | Descriptive scales only; no aggregate risk score or automatic rating. | Credit & Risk; Founder for reserved policy decisions | Approved matrix, calibration evidence and separate Founder policy decisions where required. | Open |
| EX-006 | Policy dependency | No universal minimum DSCR, leverage, liquidity, facility limit or residual-risk tolerance has been approved. | No lending thresholds or automated pass/fail rules implemented. | Founder / Credit & Risk | Explicit written policy decisions and controlled versioned implementation approval. | Open |
| EX-007 | Model limitation | Facility scenario model assumes equal monthly amortisation, nominal annual rate divided by 12, and constant existing monthly debt service. | Assumptions and exclusions are disclosed in output and methodology. | Credit & Risk + Development | Confirm acceptable use cases and define handling for fees, grace periods, balloon payments, irregular dates and changing existing debt service. | Open |
| EX-008 | Interpretation validation | Metric interpretation prompts are initial generic prompts, not sector-calibrated policy or automated conclusions. | Human-review prompts only; unknown metrics receive generic prompts. | Credit & Risk | Review and approve metric definitions, prompts, sector additions and evidence requirements. | Open |
| EX-009 | Data governance | Client document uploads, extraction and third-party OCR/AI processing are outside the current clearance. | No client upload/OCR/AI processing introduced by these modules; synthetic inputs only. | Credit & Risk + Privacy / Deployment | Separate written governance approval, security/privacy assessment and controlled testing before implementation. | Open |
| EX-010 | Production clearance | No live credit assessment or production lending recommendation is authorised under the current conditional clearance. | Modules remain on development branch and preview; report is marked not for client or lender use. | Credit & Risk + Founder | Separate written validation and production-use clearance; Founder release approval. | Open |
| EX-011 | QA gap | Preview deployment readiness is not equivalent to rendered browser QA or end-to-end acceptance. | Automated Node tests are available; browser QA remains a separate activity. | Deployment | Desktop/mobile rendered checks, relevant workflow regression evidence and recorded acceptance. | Open |

## Resolved during development

| Item | Observation | Resolution |
|---|---|---|
| RES-001 | Initial CI run identified an incorrect assertion in the new interpretation comparison test: the test expected a missing-basis flag when the supplied current and comparison accounting bases actually differed. | Corrected the assertion to expect accounting_basis_mismatch. This was a test expectation correction, not a change to financial methodology. |
| RES-002 | Initial interpretation date validation relied on date parsing that could accept some invalid calendar dates. | Hardened the validator to check year, month and day components against the actual calendar date; added a synthetic invalid-date test. |
| RES-003 | Working-capital numeric coercion could treat null, blank and boolean values as zero; CFADS date parsing could accept impossible calendar dates and arbitrary verification labels. | Working-capital inputs now reject missing/blank/boolean values; CFADS now validates strict ISO calendar dates and an explicit verification-state allowlist. Added synthetic regression tests. |

## Operating rule

An open item is not silently waived by a passing CI run, a preview deployment, silence or elapsed time. Credit & Risk must record the disposition and supporting evidence. Founder-reserved policy matters require explicit Founder decisions. Production use remains prohibited until all required independent validation, governance approvals and release gates are met.
