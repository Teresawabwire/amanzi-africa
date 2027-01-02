# Credit & Risk Corrective-Action Execution Register

**Reference:** AA-CR-VAL-003  
**Related determination:** AA-CR-VAL-002  
**Methodology:** AA-CR-MC-001 v1.0  
**Implementation:** PR #31  
**Register status:** Baseline established; implementation evidence and Deployment owner/date assignments pending.  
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
| CR-02 | Enforce consistent reporting periods, flow periods and average/closing balance treatment. Correct five-day inventory and receivables release calculations/terminology so illustrative throughput is not represented as actual cash released. Provide independent synthetic tests across different periods and balance bases. | Deployment to assign | Deployment to propose | Approved to proceed; implementation/evidence not yet recorded here |
| CR-03 | Define income-statement items and sign conventions; prevent D&A double counting; address operating/non-operating income and expenses and exceptional items; reconcile calculated subtotals to reported statement figures with synthetic examples. | Deployment to assign | Deployment to propose | Approved to proceed; implementation/evidence not yet recorded here |
| CR-04 | Control CFADS adjustment categories, period/currency matching and duplicate/equivalent adjustments; require reviewer sign-off. Reconcile tax, working-capital movements, maintenance capex, non-recurring items and existing debt obligations. | Deployment to assign | Deployment to propose | Approved to proceed; implementation/evidence not yet recorded here |
| CR-05 | Enforce period, currency and accounting-basis consistency. Distinguish interest-bearing debt from total liabilities; separately identify debt/equity and debt/EBITDA; label closing- and average-balance return calculations. | Deployment to assign | Deployment to propose | Approved to proceed; implementation/evidence not yet recorded here |
| CR-06 | Restrict existing amortisation calculator to indicative monthly repayment calculations; do not describe it as facility sizing. Separately develop and test cash-flow-based facility sizing, seasonal/irregular repayment structures and affordability scenarios before operational use. | Deployment to assign | Deployment to propose | Approved to proceed; implementation/evidence not yet recorded here |
| CR-07 | Retain descriptive, uncalibrated likelihood and impact classifications. Do not introduce unapproved severity calibration, aggregate ratings, lending thresholds or residual-risk acceptance rules. Formal calibration requires separate Credit & Risk review and Founder policy approval. | Deployment to assign | Deployment to propose | Interim descriptive classification approved; implementation/evidence not yet recorded here |
| CR-08 | Define acceptable source evidence, verification procedures, reviewer competence/authority, timestamps, outcomes and audit trail. Source classification alone must not imply independent verification. Cover client-declared, audited, management, bank-verified, third-party, estimated/forecast, extracted-unverified, independently verified, rejected and disputed information. | Deployment to assign | Deployment to propose | Approved to proceed; implementation/evidence not yet recorded here |
| CR-09 | Require supporting evidence, verifier identity, timestamp and review notes before a pre-drawdown condition can be marked satisfied. Require documented reason, authorised approval and audit record for waivers. Reject unsupported verified/waived states. Document submission alone must not satisfy a condition. | Deployment to assign | Deployment to propose | Approved to proceed; implementation/evidence not yet recorded here |
| CR-10 | Implement controlled covenant, monitoring and mitigation transitions. Demonstrate evidence-backed approval, execution, testing, breach, escalation, cure, authorised waiver and closure. Do not close a mitigation without completion evidence and authorised verification. Monitoring observations are not formal compliance decisions without review. | Deployment to assign | Deployment to propose | Approved to proceed; implementation/evidence not yet recorded here |
| CR-11 | Produce a rendered synthetic Integrated Credit Assessment Report covering all 16 sections. Trace source records through extracted information, calculations, interpretations, risks, mitigants, covenants, pre-drawdown requirements and human-review conclusions. Explicitly identify assumptions and unresolved information. | Deployment to assign | Deployment to propose | Approved to proceed; implementation/evidence not yet recorded here |
| CR-12 | Reconcile review pack to exact reviewed PR head. Identify successful CI run and preview deployment commit; ensure source, tests, documentation and rendered preview all refer to the same version. | Deployment to assign | Deployment to propose | Approved to proceed; implementation/evidence not yet recorded here |

## Evidence record required for each finding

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

**Current overall status:** Corrective-action framework approved with conditions. CR-02 to CR-12 remain open pending implementation, reproducible evidence and independent Credit & Risk acceptance.
