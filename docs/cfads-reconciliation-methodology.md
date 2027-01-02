# CFADS reconciliation methodology

**Version:** 1.0.0  
**Status:** Controlled development and synthetic testing only  
**Governance:** AA-CR-MC-001 v1.0

## Purpose

The CFADS bridge records how a defined starting cash-flow figure is reconciled to cash available for debt service. It requires explicit, source-referenced adjustments rather than assuming CFADS equals EBITDA, operating cash flow or free cash flow.

## Calculation

`CFADS = starting operating cash flow + sum(explicit signed adjustments)`

Each adjustment must contain a unique identifier, category, description, non-negative amount, add/subtract direction, rationale, source reference and verification status. The calculation preserves reporting currency and period.

## Controls

- At least one explicit adjustment is required; no default bridge is imposed.
- No tax, capital expenditure, working-capital, non-recurring or other adjustment is inferred.
- Every adjustment requires rationale and source reference.
- Period and currency must be explicit.
- Duplicate adjustment identifiers are rejected.
- Verification status is preserved and is not promoted by calculation.
- Analysts must assess double counting and confirm that adjustments match the applicable lender/transaction CFADS definition.
- The result is a calculation only, not a credit decision or affordability conclusion.

## Synthetic example

Starting operating cash flow: KES 950,000  
Explicit adjustment: subtract cash capital expenditure of KES 250,000  
Calculated CFADS: KES 700,000

Both values are synthetic. The bridge remains subject to independent source verification and Credit & Risk review.


## Adjustment-level controls — 2 January 2027

Version 1.1.0 requires every adjustment to state its currency and reporting-period start/end, which must exactly match the CFADS bridge. Economically equivalent duplicate adjustments are rejected where category, amount, direction, source reference, currency and period match, even if their identifiers differ. An adjustment marked independently verified must include reviewer identity and a timezone-qualified ISO 8601 review timestamp. These controls validate metadata consistency and reduce obvious duplicate/double-counting risk; they do not authenticate source documents or establish reviewer competence. The bridge remains case-specific, and independent Credit & Risk review is still required.


## Independent reviewer role control — 2 January 2027

When an adjustment is marked `independently_verified`, the record must include reviewer identity, reviewer role and timestamp. Permitted role values are `credit_risk_reviewer` and `independent_verifier`. Missing or other role values are rejected. These are data-level assertions only; they do not authenticate the reviewer, verify role assignment or establish source-document authenticity. Those controls remain a separate security and operational requirement.


## Explicit CFADS definition and cash-flow basis — 2 January 2027

CFADS methodology v1.2.0 requires a definition reference, definition owner and explicit starting cash-flow basis. When starting from reported after-tax operating cash flow, tax paid cannot be deducted again. When starting from pre-tax operating cash flow, an explicit tax-paid adjustment is required (including an explicit zero where applicable) and must be subtracting. Existing debt service is not accepted as a CFADS adjustment; it belongs in the debt-service denominator. This prevents two common double-counting paths while retaining lender-defined treatment for other adjustments. These checks do not establish the completeness or correctness of the supplied CFADS definition or source inputs.
