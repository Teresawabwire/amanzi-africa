# Amanzi financial computation methodology — development baseline

**Status:** Development baseline; Credit & Risk methodology validation outstanding.  
**Financial analysis module:** 0.6.0  
**Working-capital engine:** 1.0.0

## Working-capital calculations

- Inventory days = average inventory / annual cost of sales × 365.
- Receivable days = average trade receivables / annual credit sales × 365.
- Payable days = average trade payables / annual credit purchases × 365.
- Cash Conversion Cycle = inventory days + receivable days − payable days.
- Net operating working capital = average inventory + average trade receivables − average trade payables.

The credit sales and credit purchases inputs must be credit-based for receivable and payable days. The caller must provide a valid period start/end spanning 360–366 inclusive days; the engine derives the day count and uses it consistently for all three turnover-day calculations and five-day throughput equivalents. Source-period alignment and currency are not independently authenticated by the function. Cost of sales, credit sales and credit purchases must be greater than zero. Zero average balances are allowed.

## Financial statement analysis inputs

The `calculateFinancialAnalysis` function accepts four objects:

- `incomeStatement`: revenue, costOfSales, operatingExpenses, depreciationAmortisation, an explicit Boolean `operatingExpensesIncludeDepreciationAmortisation`, interestExpense and taxExpense.
- `balanceSheet`: cash, tradeReceivables, inventory, otherCurrentAssets, nonCurrentAssets, currentLiabilities, nonCurrentLiabilities and equity.
- `cashFlow`: netCashFromOperatingActivities, capitalExpenditure, netCashFromInvestingActivities, netCashFromFinancingActivities, openingCash and closingCash.
- `debtService`: cashAvailableForDebtService, scheduledPrincipal and scheduledInterest.

Every field is required. Missing values are rejected; the engine does not assume that missing values are zero. Cash-flow values and equity may be negative. Capital expenditure is entered as a non-negative amount; free cash flow is calculated as operating cash flow less capital expenditure.

## Financial statement formulas

- Gross profit = revenue − cost of sales.
- EBIT = gross profit − operating expenses.
- EBITDA = EBIT + depreciation and amortisation.
- Profit before tax = EBIT − interest expense.
- Net profit = profit before tax − tax expense.
- Current assets = cash + trade receivables + inventory + other current assets.
- Total assets = current assets + non-current assets.
- Total liabilities = current liabilities + non-current liabilities.
- Net working capital = current assets − current liabilities.
- Free cash flow = net cash from operating activities − capital expenditure.
- Net cash movement = operating + investing + financing cash flows.
- Cash reconciliation difference = (closing cash − opening cash) − net cash movement.

## Ratios

- Gross profit margin = gross profit / revenue × 100.
- Operating profit margin = EBIT / revenue × 100.
- EBITDA margin = EBITDA / revenue × 100.
- Net profit margin = net profit / revenue × 100.
- Current ratio = current assets / current liabilities.
- Quick ratio = (cash + trade receivables) / current liabilities.
- Total liabilities to equity = total liabilities / equity.
- Total liabilities to assets = total liabilities / total assets × 100.
- Interest coverage = EBIT / interest expense.
- Return on assets = net profit / closing total assets × 100.
- Return on equity = net profit / closing equity × 100.
- DSCR = cash available for debt service / (scheduled principal + scheduled interest).

A zero denominator returns `null` and an explanatory unavailable status, not infinity or an assumed result.

## Interpretation and control limitations

1. Ratios are descriptive measures, not universal pass/fail thresholds or credit decisions.
2. Total liabilities are not the same as interest-bearing debt.
3. DSCR depends on a separately defined and reconciled cash-available-for-debt-service figure; it must not be assumed to equal EBITDA or operating cash flow.
4. Return on assets and return on equity currently use closing balances. Average balances are preferable for period-return analysis.
5. A cash reconciliation difference must be investigated for non-cash movements, FX, acquisitions, disposals and classification differences.
6. All figures must use a consistent reporting period, currency and accounting basis.
7. Source provenance, reporting period, verification status, preparer, reviewer and audit history must be captured in the wider assessment workflow before operational credit reliance.
8. No lending thresholds, automated credit decisions or production use are authorised by this development baseline.

## Synthetic tests

The tests are written using Node's built-in test runner. From the repository root, run:

`node --test tests/*.test.js`

Test files cover calculation outputs, zero denominators, invalid and missing inputs, signed cash-flow/equity cases, cash reconciliation and methodology explanations. Writing tests is not the same as executing them; record actual execution output before marking the test gate passed.

## Facility repayment and stress scenarios (development module 0.1.0)

The `calculateFacilityScenarios` function is an illustrative equal-monthly-amortisation calculator. Inputs include proposed principal, nominal annual interest rate, tenor in months, monthly cash available for debt service (CFADS), existing monthly debt service and an explicit list of stress scenarios.

- Monthly interest rate = nominal annual rate / 12.
- Monthly repayment = principal × monthly rate × (1 + monthly rate)^months / ((1 + monthly rate)^months − 1).
- At a zero interest rate, monthly repayment = principal / months.
- Total monthly debt service = proposed monthly repayment + existing monthly debt service.
- DSCR = monthly CFADS / total monthly debt service.
- Each stress case applies a user-supplied CFADS reduction percentage and annual interest-rate increase in percentage points.

No stress assumptions are silently applied. A scenario must be explicitly supplied. This model excludes fees, insurance premiums, taxes, balloon payments, grace periods and irregular repayment dates. Existing debt service is held constant under stress. CFADS and debt service must use the same monthly period. Lender-specific repayment conventions must be checked before use. No DSCR threshold or pass/fail decision is embedded.

## Source metadata and review provenance hardening — 29 December 2026

The financial interpretation module now rejects Boolean, array and object values where a numeric observation is expected; it accepts only finite numeric primitives or numeric text, while genuinely missing values remain unavailable. Optional source/reviewer metadata must be text and is no longer coerced from arbitrary values. Supplied falsey review states are rejected instead of silently defaulting. Any observation marked reviewed, accepted, queried or rejected requires both reviewer identity and an ISO 8601 timestamp with an explicit timezone. The timestamp validator checks calendar date, clock time, fractional-second precision and timezone bounds.

The CFADS reconciliation module now rejects array-shaped top-level or adjustment records, rejects array/object amount coercion, and defaults verification status only when the field is omitted. A supplied falsey or unsupported status is rejected. Every adjustment continues to require its own identifier, rationale, source reference and verification status.

Regression tests cover malformed values, falsey review/verification states, invalid review timestamps, and valid timestamped reviews. These controls improve input provenance and audit integrity; they do not prove that a cited source exists, that source data is authentic, or that an analyst's interpretation is correct.

## Calculation-to-source traceability controls — 29 December 2026

A dedicated calculation traceability validator has been added for controlled synthetic assessment records. It links material calculation fields to financial source-record identifiers and checks reporting currency, supplied calculation periods, source-reference presence, and verification status. Missing links and period/currency/reference/value conflicts are reported as blocking issues; records not independently verified are separately flagged for human review.

CFADS traceability checks now cover the opening operating-cash-flow source and each adjustment source. The validator checks source-record existence, currency, period, source-reference consistency, amount consistency, and independent-verification status. The synthetic integrated assessment includes source links for revenue, closing inventory, CFADS, operating cash flow and capital expenditure.

The validator explicitly does not authenticate documents, establish accounting-policy comparability, or replace independent reviewer workpapers. A traceable record can remain unverified. No credit decision or production-use clearance is generated.

- Implementation: `calculation-traceability.js`.
- Regression tests: `tests/calculation-traceability.test.js` and integrated assessment tests.
- Full synthetic Node test suite: push run `52576213574` — SUCCESS; pull-request run `52576222578` — SUCCESS, on tested commit `7af4b18222dd2c86c66fd2ade4e002c07d4a3b5c`.


## Full financial-statement input traceability — 29 December 2026

The synthetic integrated assessment now maps all 24 material raw inputs consumed by its financial analysis: six income-statement inputs, eight balance-sheet inputs, six cash-flow inputs and three debt-service inputs. Each link carries a source-record ID, expected input amount, reporting currency and relevant statement period. The validator now flags a source-record amount that differs from the value passed to the calculation, in addition to missing links/references and period or currency mismatches.

The synthetic case has 24 financial source records. The records remain management-declared or analyst-estimated; the 26 review flags include the 24 calculation links plus the separately traced CFADS opening cash flow and adjustment. The result therefore remains linked pending independent verification.

Regression coverage includes the full 23-input map and a deliberate source-value conflict. This is a synthetic fixture, not evidence that real borrower statements have been reconciled or authenticated.
- Tested code head: `c6f917a592b1993ef5a0e00bd4866977f60532ac`.
- Push run `52577094546` — SUCCESS.
- Pull-request run `52577102149` — SUCCESS.


## Income-statement D&A basis control — 2 January 2027

The financial analysis input now requires `operatingExpensesIncludeDepreciationAmortisation` to be explicitly set to `true` or `false`. When true, D&A is assumed to be included in operating expenses and is added back once to EBIT to calculate EBITDA. When false, D&A is deducted separately in deriving EBIT and then added back once in EBITDA. Missing or non-Boolean basis declarations are rejected. This prevents an ambiguous operating-expense classification from silently producing EBITDA.

The `calculateFinancialAnalysis` function can now accept an explicit `incomeStatement.reconciliation` object. It invokes `reconcileIncomeStatementItems` to calculate other operating income/expenses, non-operating income/expenses and signed exceptional items, require an explicit operating/non-operating classification, and compare calculated operating profit and profit before tax with the supplied reported subtotals. The reconciliation result is attached to the financial analysis record. A non-zero variance is flagged for human review; it does not overwrite the core financial-analysis subtotals, and omission of the object leaves the separate items outside those core subtotals. This remains arithmetic-only and does not authenticate source statements, validate accounting policy or close CR-03.


## Reporting context and interest-bearing debt — 2 January 2027

Financial analysis version 0.5.0 requires a reporting context containing three-letter currency, reporting-period start/end, balance-sheet as-of date and an explicit accounting basis (`accrual`, `cash` or `mixed`). The reporting period must be ordered and the balance-sheet date must equal the period end. This is metadata validation, not independent source reconciliation.

The debt-service input separately requires interest-bearing debt. Two descriptive ratios are now returned: interest-bearing debt/equity and interest-bearing debt/EBITDA. Total liabilities remain a distinct balance-sheet measure and are not substituted for borrowings. The synthetic integrated assessment traces the additional interest-bearing-debt input to a source record. The ratios have no embedded thresholds and are not credit decisions.


## Explicit CCC reporting period — 2 January 2027

Working-capital methodology version 1.0.2 requires ISO reporting-period start and end dates. The period must be valid, ordered and 360–366 days inclusive. DIO, DSO and DPO use the actual inclusive day count for that period rather than silently applying 365 to every period. Five-day throughput equivalents use the same day count. Synthetic fixtures and the public manual-entry CCC diagnostic now capture the period dates. Average balance basis remains explicit in the UI. The function checks dates and arithmetic; it cannot independently verify that submitted source balances and flows truly belong to that period or currency.


## Explicit income-statement line-item reconciliation — 2 January 2027

The financial analysis module exposes `reconcileIncomeStatementItems` as a separate, explicit reconciliation path. It requires other operating income and expenses, non-operating income and expenses, signed exceptional items, an explicit operating/non-operating classification for exceptional items, the D&A inclusion basis, and reported operating-profit and profit-before-tax subtotals. It calculates EBIT, EBITDA, profit before tax and net profit, then compares calculated subtotals to the supplied reported figures. Any non-zero difference is flagged `variance_requires_human_review`; no tolerance, auto-adjustment or automatic acceptance is applied. The synthetic integrated assessment includes this reconciliation in its report. Source statement evidence and accounting-policy compliance still require independent review.


## Average-balance return metrics — 2 January 2027

Version 0.5.0 separately labels return on closing assets/equity and return on average assets/equity. Average-balance metrics are calculated only when opening balances are explicitly supplied; otherwise they remain unavailable and the engine does not assume opening balances equal closing balances. These are descriptive measures, not calibrated credit thresholds.


## Integrated income-statement reconciliation — 2 January 2027

Financial analysis version 0.6.0 now supports an optional, explicit `incomeStatement.reconciliation` object. When supplied, the object is passed to the strict reconciliation helper and the returned calculation, reported subtotals, variances, exceptional-item classification and review status are attached to the financial-analysis record. Missing line items or an unclassified exceptional item are rejected. A non-zero variance is flagged for human review and does not silently replace the core financial-analysis figures. When no reconciliation object is supplied, the result clearly records `null`; the user must not infer that omitted items were zero or reconciled.

Synthetic tests cover an exact match, a reported-subtotal variance and the omitted-reconciliation case. This is a controlled arithmetic and traceability improvement only. Source evidence authentication, accounting-policy review and independent Credit & Risk acceptance remain outstanding.
