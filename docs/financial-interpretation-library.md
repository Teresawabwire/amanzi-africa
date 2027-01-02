# Financial Interpretation Library — development baseline

**Module:** `financial-interpretation.js`  
**Version:** 1.0.0  
**Status:** Controlled development and synthetic testing only; Credit & Risk validation outstanding.

## Purpose

The library provides structured, source-aware prompts for a human analyst reviewing a financial observation. It does not generate a credit score, approve or reject an applicant, recommend a facility, apply lending thresholds or decide that a business is low risk.

## Supported source classifications

The module recognises the source classes already used by the assessment evidence model:

- Audited financial statements
- Management accounts
- Bank-verified transaction
- Client-declared information
- Analyst adjustment
- Analyst estimate
- Forecast or projection
- Extracted-unverified information
- AI-generated observation
- Other (with an explanation recorded by the case workflow)

A source label is not proof of verification. For example, an audited-statement source label does not infer the audit opinion or scope; a bank-verified transaction does not verify the entire business; and AI-generated observations remain prompts for human review.

## Metric guidance

The initial library provides contextual review prompts for revenue, gross profit, gross profit margin, EBITDA, EBITDA margin, operating cash flow, current ratio, quick ratio, DIO, DSO, DPO, CCC, CFADS, DSCR and equity.

Prompts direct the analyst to examine definitions, accounting treatment, period alignment, seasonality, business model, source quality, working-capital drivers, reconciliations and supporting evidence. They are not automated findings or policy rules.

## Data quality and comparison controls

- Missing values remain unavailable; they are never silently converted to zero.
- Zero and negative values are preserved and flagged for contextual review.
- Independently verified status requires a source reference.
- Any review state other than `not_reviewed` requires a reviewer identifier.
- Comparisons flag currency and period-length mismatches. Accounting-basis differences are flagged when both bases are supplied and differ.
- A comparable period length does not establish that accounting policies, business activity or seasonal conditions are comparable.
- Unknown metrics receive generic definition and evidence prompts rather than an invented interpretation.

## Output and limitations

Each observation returns its metric, value, currency, unit, reporting period, source classification, verification and review state, contextual prompts, comparison status, flags and guardrails.

The module is an application-level development component. It does not persist records, access client files, extract documents, call an AI provider or change any database or production workflow.

## Validation still required

Credit & Risk must review the metric definitions and prompts, source classifications, comparison logic, edge cases and the adequacy of analyst review controls. Further metrics and sector-specific interpretation may be added only through controlled, versioned methodology changes.

**Release restriction:** Not approved for live client assessments or production credit decisions. Use synthetic test data only until separate written validation and production-use clearance are issued.


## Independent verification reviewer provenance — 2 January 2027

A financial observation marked `independently_verified` now requires a source reference, reviewer identity, reviewer timestamp, a reviewer role of `credit_risk_reviewer` or `independent_verifier`, and a recorded human review state. Reviewer role is retained in the source record. These are data-level assertions and do not authenticate the source, reviewer identity or authority assignment.
