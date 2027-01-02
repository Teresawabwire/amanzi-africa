# AMANZI AFRICA AGRITECH LIMITED

## FORMAL DEVELOPMENT, QA AND INDEPENDENT VALIDATION SIGN-OFF REQUEST

**Reference:** AA-CR-VAL-002  
**Date:** 29 December 2026  
**Related methodology:** AA-CR-MC-001 Version 1.0  
**Related Founder resolutions:** AA-CR-FR-001 — approved 29 December 2026  
**Implementation:** GitHub PR #31  
**Validation tracking:** GitHub Issue #33  
**Issuing authority:** CEO / Founder  
**Status:** ISSUED — controlled development and independent validation only

## 1. Authority and purpose

The Founder has authorised issuance of this formal request for technical completion, QA evidence and independent Credit & Risk validation.

The request authorises Deployment to complete the approved controlled development and QA scope and requires Credit & Risk to conduct an independent validation review of the resulting evidence.

This is not production clearance, lender credit approval or authority to activate live credit decisions.

## 2. Part A — Formal request to Deployment

Deployment is requested to complete the following activities and submit a consolidated, evidence-backed Technical Completion and QA Sign-off Pack.

### 2.1 Desktop, mobile and interactive browser QA

Test the current non-production preview using synthetic data. Cover at minimum:
- Navigation and core user journeys.
- CCC diagnostic inputs, validation, calculations and result rendering.
- Reset and error/exception handling.
- Hasibu Lite report generation and pop-up behaviour.
- PDF and print layout.
- Responsive desktop and mobile presentation.

Record browser/device, preview deployment identifier, test steps, expected and actual results, screenshots and defects. A deployment marked READY or a passing automated test run is not a substitute for interactive QA evidence.

### 2.2 Official Amanzi letterhead integration

Correct HASIBU Lite report generation so that it uses the exact official Amanzi stationery supplied for the project. Preserve its original artwork, proportions, colours, layout and footer without redesign, cropping, recolouring or approximation.

Define first-page and continuation-page handling. Submit synthetic multi-page PDF and print samples, page-by-page visual comparison against the source stationery, and evidence of page numbering and print fidelity.

### 2.3 Integrated Credit Assessment Report

Generate a complete synthetic report and verify all 16 approved sections. Confirm accurate presentation of source classifications, assumptions, limitations, calculations, risk observations, proposed covenants, conditions, monitoring and human review records.

Submit the rendered/exported report and a completed expected-versus-actual checklist. Automated assertions that 16 sections exist do not replace output-level review.

### 2.4 Calculation and exception testing

Submit the calculation test results and independent calculation verification register. Demonstrate handling of missing, invalid, inconsistent, unsupported and boundary inputs. Record every unresolved defect, variance, limitation and workaround.

### 2.5 Finding-by-finding response

For every open Credit & Risk finding, Deployment must identify:
- Named accountable owner and role.
- Corrective action and current disposition.
- Target completion date.
- Relevant file, commit SHA or deployment identifier.
- Reproducible test result and supporting evidence.
- Dependencies, exceptions and residual limitations.

Do not backdate or infer completion. Mark items as implemented, tested, awaiting independent validation or unresolved as appropriate.

### 2.6 Deployment sign-off

The Deployment Lead must sign the consolidated completion pack, confirming the scope tested, evidence supplied, defects remaining, exclusions and known limitations. A code change alone is not sign-off.

## 3. Part B — Formal request to Credit & Risk

Credit & Risk is requested to independently validate the implementation against AA-CR-MC-001 Version 1.0 and the Founder governance resolutions AA-CR-FR-001.

The review must cover:
1. Financial computation methodology and independent formula verification.
2. Financial interpretation and source-data classification.
3. Facility structuring and repayment analysis.
4. Risk taxonomy, classification and mitigation.
5. Covenant design and pre-drawdown controls.
6. Monitoring and early-warning arrangements.
7. Integrated Credit Assessment Report completeness and traceability.
8. Exceptions, limitations and unresolved defects.
9. HASIBU Lite output presentation and official stationery compliance.
10. Consistency with the approved Founder governance framework.

The independent reviewer must not be the person responsible for implementing the work being assessed. Deployment testing does not replace independent Credit & Risk validation.

For each finding, record one of:
- Validated and accepted.
- Accepted subject to specified conditions.
- Not validated — corrective action required.
- Unable to validate — evidence insufficient.

The reviewer must provide signed formula workpapers where applicable, supporting evidence references, findings and corrective actions, outstanding conditions, and a reasoned written validation conclusion.

## 4. Part C — Founder governance resolutions

The five resolutions under AA-CR-FR-001 have been approved by the Founder on 29 December 2026:
- Conditional, evidence-led risk appetite.
- Transaction-specific financial assessment; no universal DSCR, leverage, liquidity or facility-size thresholds pending a calibrated proposal and separate approval.
- Provisional exposure and concentration monitoring; numerical limits remain reserved.
- Separation of Sales/Origination, Deployment, Credit & Risk, Founder and external lender authority.
- Documented residual-risk acceptance; no automated acceptance or waiver of material risk.

These approvals establish the governance framework. They do not constitute technical completion, independent validation or production release.

## 5. Sign-off sequence

| Stage | Accountable authority | Required record |
|---|---|---|
| Technical completion and QA | Deployment Lead | Signed completion pack, test evidence and defect register |
| Independent methodology and report validation | Independent Credit & Risk reviewer | Signed validation report and supporting workpapers |
| Resolution of validation conditions | Deployment, reviewed by Credit & Risk | Corrective evidence and reviewer disposition |
| Production release | CEO / Founder | Separate written production release decision |

## 6. Non-production and release restrictions

All work under this request remains limited to synthetic data, non-production environments and the previously approved controlled-development scope.

This request does not authorise:
- Production merge, promotion or deployment.
- Live client assessments or production lending recommendations.
- Upload or processing of real client financial documents.
- OCR/AI processing of client financial records.
- Autonomous credit decisions or automated credit approvals.
- Production covenant approvals or pre-drawdown acceptance.
- Acceptance or waiver of material residual risk by an automated system.

Any future production use requires completed technical QA, independent written Credit & Risk validation, closure or explicit disposition of all material conditions, and a separate written Founder production release. External lenders retain their own credit decision authority.

**Issued by authority of the CEO / Founder under the approvals recorded on 29 December 2026.**
