# Facility repayment and cash-flow ceiling methodology

**Module:** `facility-scenarios.js`  
**Methodology version:** 0.2.0  
**Control status:** Controlled development and synthetic testing only. Not approved for production sizing or lending recommendations.

## 1. Scope

The module provides three distinct calculations:

1. Equal-monthly amortisation repayment scenarios for a user-supplied principal.
2. Seasonal/irregular repayment scenarios using user-supplied period payments.
3. An indicative mathematical cash-flow ceiling using user-supplied period CFADS, existing debt service, target DSCR and principal repayment weights.

The outputs are not financing recommendations, credit decisions, lender offers or approvals. The module does not infer a facility amount, interest rate, tenor, target DSCR, repayment profile or stress threshold.

## 2. Seasonal repayment scenario

For each contiguous period:

- Interest = opening principal × annual nominal rate × period days ÷ declared day-count denominator.
- Principal repaid = user-supplied payment − accrued interest.
- Closing principal = opening principal − principal repaid.
- Total debt service = proposed payment + existing debt service.
- DSCR = period CFADS ÷ total debt service.

The user must explicitly select actual/365 or actual/360. The function rejects payments below accrued interest, payments above the outstanding balance plus interest, and non-contiguous periods. It does not model capitalised interest, grace periods, balloon payments, fees, insurance or lender-specific conventions.

## 3. Indicative cash-flow ceiling

Inputs required:

- Currency.
- Single reporting currency for all CFADS and debt-service amounts.
- Annual interest rate.
- User-supplied minimum DSCR, its source reference and owner.
- CFADS definition reference and owner.
- Actual/365 or actual/360 day-count basis.
- Contiguous periods with period CFADS, existing debt service and principal repayment weight.
- Principal repayment weights that sum to 1.

For each period (t):

[
C_t = rac{CFADS_t}{DSCR_{target}} - ExistingDebtService_t
]

For a unit of original principal, the period interest factor is:

[
I_t = OpeningBalancePerUnit_t 	imes AnnualRate 	imes rac{PeriodDays_t}{DayCountDenominator}
]

The period payment factor is:

[
P_t = PrincipalRepaymentWeight_t + I_t
]

The calculated ceiling is:

[
PrincipalCeiling = maxleft(0,min_trac{C_t}{P_t}ight)
]

This calculation assumes interest is paid in each period and principal is repaid according to the supplied weights. A non-positive period payment capacity results in a zero ceiling. The binding period is the period that constrains the result.

## 4. Required interpretation

- The target DSCR is an input, not an Amanzi-calibrated threshold.
- The ceiling is conditional on the supplied cash flows, existing debt service, repayment weights, rate, day-count convention and definition.
- It does not account for liquidity reserves, working-capital peaks outside the supplied periods, fees, insurance, tax not already reflected in CFADS, collateral, covenants, legal constraints or lender policy.
- The output records whether an indicative ceiling was calculated or no positive principal was supported by the supplied inputs. The calculated ceiling is not an amount to offer, borrow, approve or recommend.
- Independent Credit & Risk validation and a separate production-use clearance are required before operational use.

## 5. Synthetic testing

Tests cover:
- Equal monthly amortisation and stress calculations.
- Irregular seasonal payments and actual period day counts.
- Non-contiguous period rejection.
- Negative-amortisation and overpayment rejection.
- Cash-flow ceiling calculation and binding-period DSCR.
- Missing target DSCR provenance, invalid repayment weights and insufficient CFADS.
- Explicit no-recommendation and no-automated-decision outputs.

All test fixtures are synthetic. No live borrower data or production lending decisions are used.
