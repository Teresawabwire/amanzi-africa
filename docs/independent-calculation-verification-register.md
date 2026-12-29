# Independent calculation verification register — v1.0

**Repository:** Amanzi Africa Agritech  
**Reference methodology:** AA-CR-MC-001 v1.0  
**Status:** Synthetic verification pack; independent Credit & Risk sign-off still required  
**Test file:** `tests/independent-calculation-verification.test.js`

## Verification design

The expected values below are independently derived from the stated formulas and fixed synthetic inputs, rather than read from the module's returned values. The automated tests then compare the module's actual outputs against these reference values with a numerical tolerance of 0.00000001 for floating-point results.

All monetary values are KES. Working-capital inputs are annual flows and average balances for one consistent 365-day period. Financial statement values are one synthetic reporting period. The facility scenario assumes equal monthly amortisation, 12% nominal annual interest, 12 months, KES 1,200,000 principal, KES 180,000 monthly CFADS and KES 20,000 existing monthly debt service.

## 16-case expected-output register

| ID | Formula / check | Independent expected result | Automated assertion |
|---|---|---:|---|
| V01 | DIO = 3,500,000 / 24,000,000 × 365 | 53.2291666667 days | Numeric tolerance |
| V02 | DSO = 4,000,000 / 36,000,000 × 365 | 40.5555555556 days | Numeric tolerance |
| V03 | DPO = 2,000,000 / 20,000,000 × 365 | 36.5 days | Numeric tolerance |
| V04 | CCC = DIO + DSO − DPO | 57.2847222222 days | Numeric tolerance |
| V05 | NOWC = 3,500,000 + 4,000,000 − 2,000,000 | KES 5,500,000 | Exact |
| V06 | Gross profit = 10,000,000 − 6,000,000 | KES 4,000,000 | Exact |
| V07 | EBITDA = 4,000,000 − 2,000,000 + 300,000 | KES 2,300,000 | Exact |
| V08 | Net profit = 2,000,000 − 200,000 − 450,000 | KES 1,350,000 | Exact |
| V09 | Current ratio = 4,100,000 / 1,800,000 | 2.2777777778x | Numeric tolerance |
| V10 | DSCR = 1,500,000 / (600,000 + 200,000) | 1.875x | Numeric tolerance |
| V11 | Assets − liabilities − equity = 8,000,000 − 4,300,000 − 3,700,000 | KES 0 | Exact |
| V12 | Closing cash − opening cash − net cash movement = 1,800,000 − 900,000 − 900,000 | KES 0 | Exact |
| V13 | Free cash flow = 1,200,000 − 400,000 | KES 800,000 | Exact |
| V14 | Monthly amortising payment, KES 1.2m, 12%, 12 months | KES 106,618.54641401 | Numeric tolerance |
| V15 | Total interest = payment × 12 − principal | KES 79,942.55696812 | Numeric tolerance |
| V16 | Downside DSCR = 144,000 / (108,309.97481419 + 20,000) | 1.1222821936x | Numeric tolerance |

## Actual-result recording

The Node test suite asserts every case against the expected result. CI run status is the execution evidence; a passing run confirms these 16 assertions executed successfully on the tested commit. It does not replace a separately documented independent reviewer sign-off. Reviewer name, date, recalculation workpaper reference and disposition must be completed by Credit & Risk before any production-use clearance.

## Boundaries

- The pack is synthetic and does not validate source data, accounting classifications or borrower-specific assumptions.
- It verifies selected material calculations, not every ratio, every exception branch or every possible input combination.
- It does not establish credit appetite, DSCR or leverage thresholds, covenant terms or automated decisions.
- CFADS methodology, DSO credit-sales input and DPO credit-purchases input remain subject to source-specific reconciliation and review.
- The equal-amortisation formula is not a substitute for lender-specific repayment schedules, fees, grace periods, irregular dates or balloon structures.
- Production reliance remains prohibited pending full independent formula review, expanded edge-case coverage and separate written Credit & Risk production-use clearance.
