# Independent calculation verification register — v1.2

**Repository:** Amanzi Africa Agritech  
**Reference methodology:** AA-CR-MC-001 v1.0  
**Status:** Expanded synthetic verification pack; independent Credit & Risk sign-off still required  
**Test file:** `tests/independent-calculation-verification.test.js`

## Verification design

The expected values below are independently derived from the stated formulas and fixed synthetic inputs, rather than read from the module's returned values. The automated tests then compare the module's actual outputs against these reference values with a numerical tolerance of 0.00000001 for floating-point results.

All monetary values are KES. Working-capital inputs are annual flows and average balances for one consistent 365-day period. Financial statement values are one synthetic reporting period. The facility scenario assumes equal monthly amortisation, 12% nominal annual interest, 12 months, KES 1,200,000 principal, KES 180,000 monthly CFADS and KES 20,000 existing monthly debt service.

## 34-case expected-output register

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
| V15 | Total interest = payment × 12 − principal | KES 79,422.55696812 | Numeric tolerance |
| V16 | Downside DSCR = 144,000 / (108,309.97481419 + 20,000) | 1.1222821936x | Numeric tolerance |


| V17 | EBIT = gross profit − operating expenses = 4,000,000 − 2,000,000 | KES 2,000,000 | Exact |
| V18 | Profit before tax = EBIT − interest expense = 2,000,000 − 200,000 | KES 1,800,000 | Exact |
| V19 | Quick assets = cash + trade receivables = 500,000 + 1,500,000 | KES 2,000,000 | Exact |
| V20 | Quick ratio = 2,000,000 / 1,800,000 | 1.1111111111x | Numeric tolerance |
| V21 | Total liabilities to equity = 4,300,000 / 3,700,000 | 1.1621621622x | Numeric tolerance |
| V22 | Total liabilities to assets = 4,300,000 / 8,000,000 × 100 | 53.75% | Exact |
| V23 | Interest coverage = EBIT / interest expense = 2,000,000 / 200,000 | 10.0x | Exact |
| V24 | Return on assets = net profit / closing total assets × 100 = 1,350,000 / 8,000,000 × 100 | 16.875% | Exact |
| V25 | Return on equity = net profit / closing equity × 100 = 1,350,000 / 3,700,000 × 100 | 36.4864864865% | Numeric tolerance |
| V26 | Five-day inventory throughput equivalent = 24,000,000 / 365 × 5 | KES 328,767.12328767 | Numeric tolerance |
| V27 | Five-day receivables throughput equivalent = 36,000,000 / 365 × 5 | KES 493,150.68493151 | Numeric tolerance |
| V28 | Five-day purchases throughput equivalent = 20,000,000 / 365 × 5 | KES 273,972.60273973 | Numeric tolerance |


| V29 | CFADS = KES 950,000 starting operating cash flow − KES 250,000 explicit capex adjustment | KES 700,000 | Exact |
| V30 | Zero-rate monthly payment = KES 1,200,000 ÷ 12 months | KES 100,000 | Exact |
| V31 | Zero-rate total repayments = KES 100,000 × 12 | KES 1,200,000 | Exact |
| V32 | Zero-rate total interest = KES 1,200,000 total repayments − KES 1,200,000 principal | KES 0 | Exact |
| V33 | Stressed CFADS = KES 180,000 × (1 − 20%) | KES 144,000 | Exact |
| V34 | Stressed monthly payment at 15% nominal annual rate, 12 months, KES 1.2m principal | KES 108,309.97481419 | Numeric tolerance |

## Actual-result recording

The Node test suite asserts all 34 cases against the expected results. CI run status is the execution evidence; a passing run confirms all 34 automated synthetic test cases executed successfully on the tested commit. It does not replace a separately documented independent reviewer sign-off. Reviewer name, date, recalculation workpaper reference and disposition must be completed by Credit & Risk before any production-use clearance.

## Boundaries

- The pack is synthetic and does not validate source data, accounting classifications or borrower-specific assumptions.
- It verifies an expanded selection of material calculations, including additional profitability, liquidity, leverage, return and working-capital sensitivity measures. It still does not cover every ratio, every exception branch or every possible input combination.
- It does not establish credit appetite, DSCR or leverage thresholds, covenant terms or automated decisions.
- Five-day throughput equivalents are run-rate arithmetic illustrations, not realised cash releases, savings, forecasts or supplier credit. Actual cash impact requires evidence of operational change and timing.\n- Flow periods, currency and balance bases must be explicitly aligned and evidenced; this calculation function does not itself validate period consistency.\n- CFADS methodology, DSO credit-sales input and DPO credit-purchases input remain subject to source-specific reconciliation and review.
- The equal-amortisation formula is not a substitute for lender-specific repayment schedules, fees, grace periods, irregular dates or balloon structures.
- Production reliance remains prohibited pending full independent formula review, expanded edge-case coverage and separate written Credit & Risk production-use clearance.
