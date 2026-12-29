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
