# Master Financial Computation Register — development baseline

**Reference:** AA-CR-MC-001 v1.0  
**Status:** Controlled development and synthetic testing only; independent Credit & Risk review outstanding.  
**Currency convention:** All amounts in a calculation must use one consistently identified currency.  
**Period convention:** Flow and balance inputs must be period-aligned and their dates/source basis recorded.  
**Important:** This register documents implemented formulas and required review controls. It does not approve methodology for production use.

## A. Working-capital computation engine

**Module:** `financial-engine.js` — methodology version 1.0.2  
**Day-count:** actual inclusive reporting-period day count (360–366 days), derived from declared period start/end dates.  
**Period:** Annual flow inputs and average balance inputs must represent a consistent period.

| ID | Computation | Formula | Required inputs | Key controls / limitations | Test |
|---|---|---|---|---|---|
| WC-01 | Days inventory outstanding (DIO) | Average inventory ÷ period cost of sales × actual period days | Average inventory; annual cost of sales | Cost of sales must be greater than zero; use average inventory where available; confirm cost of sales is appropriate | V01 |
| WC-02 | Days sales outstanding (DSO) | Average trade receivables ÷ period credit sales × actual period days | Average trade receivables; annual credit sales | Credit sales preferred; total revenue proxy must be disclosed and justified; denominator must be greater than zero | V02 |
| WC-03 | Days payable outstanding (DPO) | Average trade payables ÷ period credit purchases × actual period days | Average trade payables; annual credit purchases | Credit purchases preferred; cost of sales proxy must be disclosed and justified; denominator must be greater than zero | V03 |
| WC-04 | Cash conversion cycle (CCC) | DIO + DSO − DPO | DIO; DSO; DPO | Do not force CCC on business models where inventory, receivables or payables are not meaningful; assess seasonality | V04 |
| WC-05 | Net operating working capital (NOWC) | Average inventory + average trade receivables − average trade payables | Three average balances | Scope must be consistent; distinguish operating balances from other current assets/liabilities | V05 |
| WC-06 | Five-day inventory throughput equivalent | Period cost of sales ÷ actual period days × 5 | Annual cost of sales | Run-rate arithmetic only; not a cash release, forecast or realised saving. Actual cash conversion depends on operational change and timing. | V26 |
| WC-07 | Five-day receivables throughput equivalent | Period credit sales ÷ actual period days × 5 | Annual credit sales | Run-rate arithmetic only; does not establish collectability or cash received. | V27 |
| WC-08 | Five-day purchases throughput equivalent | Period credit purchases ÷ actual period days × 5 | Annual credit purchases | Does not establish additional supplier credit or permission to pay outside agreed terms. | V28 |

## B. Financial statement computations

**Module:** `financial-analysis.js` — methodology version 0.5.0  
**Required statement inputs:** income statement, balance sheet, cash flow statement and debt-service inputs. The module rejects missing required values rather than assuming zero. Reporting currency, flow period, balance-sheet as-of date and accounting basis must be declared and internally aligned. Operating expenses must explicitly declare whether they include depreciation and amortisation; D&A is added back exactly once in EBITDA. A separate reconciliation helper requires other operating/non-operating and exceptional items, explicit classification and reported EBIT/PBT subtotals. Interest-bearing debt is separately required and is not substituted with total liabilities.

| ID | Computation | Formula | Key controls / limitations | Test coverage |
|---|---|---|---|---|
| FS-01 | Gross profit | Revenue − cost of sales | Confirm revenue and cost-of-sales classifications and matching period | V06 |
| FS-02 | EBIT | Gross profit − operating expenses, less D&A separately only when the declared operating-expense basis excludes D&A | Explicit Boolean inclusion basis required; other operating/non-operating/exceptional items are separately reconciled by `reconcileIncomeStatementItems`; any subtotal variance requires human review | V17 plus D&A-basis regression tests |
| FS-03 | EBITDA | EBIT + depreciation and amortisation | D&A added back exactly once; EBITDA is not operating cash flow or CFADS | V07 plus D&A-basis regression tests |
| FS-04 | Profit before tax | EBIT − interest expense | Depends on supplied interest and EBIT classifications | V18 |
| FS-05 | Net profit | Profit before tax − tax expense | Tax expense may be signed; accounting/tax basis requires review | V08 |
| FS-06 | Current assets | Cash + trade receivables + inventory + other current assets | Assess asset quality, ageing, restrictions and realisability | Financial-analysis tests |
| FS-07 | Total assets | Current assets + non-current assets | Check completeness and classification | Financial-analysis tests |
| FS-08 | Total liabilities | Current liabilities + non-current liabilities | Total liabilities are not equivalent to interest-bearing debt | Financial-analysis tests |
| FS-09 | Net working capital (balance-sheet measure) | Current assets − current liabilities | Distinct from operating NOWC | Financial-analysis tests |
| FS-10 | Balance-sheet reconciliation difference | Total assets − total liabilities − equity | A non-zero difference requires investigation; not automatically adjusted | V11 |
| FS-11 | Quick assets | Cash + trade receivables | Review restrictions, ageing and collectability | V19 |
| FS-12 | Total debt service | Scheduled principal + scheduled interest | Match the same period and include relevant debt obligations in the case definition | V10 inputs |
| FS-13 | Net cash movement | Operating cash flow + investing cash flow + financing cash flow | Review classification and non-cash movements | V12 |
| FS-14 | Cash reconciliation difference | Closing cash − opening cash − net cash movement | Differences require investigation, including FX and non-cash movements | V12 |
| FS-15 | Free cash flow | Operating cash flow − capital expenditure | Definition is the module's simple FCF measure; further adjustments require explicit methodology | V13 |
| FS-16 | Income-statement subtotal reconciliation | Explicit line items calculate EBIT, EBITDA, profit before tax and net profit; compare calculated EBIT/PBT with reported subtotals | Requires other operating/non-operating income and expenses, signed exceptional items, explicit exceptional classification, D&A inclusion basis and reported subtotals; any non-zero variance is flagged for human review | CR-03 tests |

## C. Financial ratios

**Module:** `financial-analysis.js`  
Ratios are descriptive calculations only. A zero denominator returns unavailable (`null`); no automatic pass/fail thresholds are applied.

| ID | Ratio | Formula | Interpretation / limitations |
|---|---|---|---|
| FR-01 | Gross profit margin | Gross profit ÷ revenue × 100 | Review product/customer mix, pricing, input costs and accounting consistency |
| FR-02 | Operating profit margin | EBIT ÷ revenue × 100 | Review operating expense classification and scale |
| FR-03 | EBITDA margin | EBITDA ÷ revenue × 100 | EBITDA adjustments must be transparent; not a cash measure |
| FR-04 | Net profit margin | Net profit ÷ revenue × 100 | Consider finance costs, tax and one-off items |
| FR-05 | Current ratio | Current assets ÷ current liabilities | Asset quality and liability timing matter; zero denominator unavailable |
| FR-06 | Quick ratio | (Cash + trade receivables) ÷ current liabilities | Review cash restrictions and receivable quality | V20
| FR-07 | Total liabilities to equity | Total liabilities ÷ equity | Negative or near-zero equity makes the ratio difficult to interpret | V21
| FR-08 | Total liabilities to assets | Total liabilities ÷ total assets × 100 | Broad solvency measure; not interest-bearing debt alone | V22
| FR-09 | Interest coverage | EBIT ÷ interest expense | Zero interest expense returns unavailable; confirm interest completeness | V23
| FR-10 | Return on assets | Net profit ÷ closing total assets × 100 | Closing balances are used; average assets are preferable for period return | V24
| FR-11 | Return on equity | Net profit ÷ closing equity × 100 | Closing balance used; consider average and negative equity | V25
| FR-12 | Debt service coverage | CFADS ÷ (scheduled principal + scheduled interest) | Periods must match; CFADS must be explicitly defined and reconciled; no threshold is approved |

## D. CFADS reconciliation

**Module:** `cfads-reconciliation.js` — methodology version 1.2.0

| ID | Computation | Formula | Required controls |
|---|---|---|---|
| CF-01 | Signed adjustment | Add = +amount; subtract = −amount | Unique ID, category, description, rationale, source reference, matching currency and exact matching period required; independent verification requires reviewer, authorised reviewer role and timestamp |
| CF-02 | Total adjustments | Sum of signed adjustments | Duplicate IDs and equivalent adjustments with matching category, amount, direction, source, currency and period are rejected; review for other forms of economic double counting |
| CF-03 | CFADS | Starting operating cash flow + total signed adjustments | No default bridge or inferred tax, capex, working-capital or non-recurring adjustments; source verification is not automatic | V29

The CFADS definition is case-specific and must be reconciled to the applicable lender/analyst definition. A calculated bridge is not a credit decision or affordability conclusion. Version 1.2.0 requires explicit basis metadata and guards against tax/debt-service double counting.

## E. Facility repayment and stress scenarios

**Module:** `facility-scenarios.js` — methodology version 0.2.0

| ID | Computation | Formula | Required controls |
|---|---|---|---|
| FAC-01 | Monthly payment, zero rate | Principal ÷ tenor months | Positive principal; positive whole-month tenor | V30
| FAC-02 | Monthly payment, non-zero rate | (P × r × (1+r)^n ÷ ((1+r)^n − 1)), where monthly rate (r) = nominal annual rate ÷ 12 and (n) = months | Equal monthly amortisation assumption; fees, insurance, taxes, grace periods, balloon payments and irregular dates excluded |
| FAC-03 | Total proposed repayments | Monthly payment × tenor months | Illustrative equal instalments | V31
| FAC-04 | Total interest | Total proposed repayments − principal | Excludes fees and other charges | V32
| FAC-05 | Base DSCR | Monthly CFADS ÷ (proposed monthly payment + existing monthly debt service) | Inputs must be monthly and period-aligned |
| FAC-06 | Stressed CFADS | Base CFADS × (1 − CFADS reduction %) | Scenario reduction explicitly supplied; no silent stress assumption | V33
| FAC-07 | Stressed payment | FAC-02 using annual rate plus supplied rate increase | Scenario-specific rate shock explicitly supplied | V34
| FAC-08 | Stressed DSCR | Stressed CFADS ÷ (stressed proposed payment + existing monthly debt service) | Existing debt service is held constant by the current model; this assumption must be reviewed for each case |
| FAC-09 | Seasonal / irregular repayment scenario | User-supplied period payments; interest accrued on opening balance using actual/365 or actual/360 day count | Periods must be contiguous; payment must cover accrued interest and not exceed balance plus interest; CFADS, existing debt service and payment are period-specific; scenario only, not facility sizing | Facility-scenario tests |
| FAC-10 | Indicative cash-flow ceiling | Maximum principal under user-supplied period CFADS, existing debt service, target DSCR, rate and principal repayment weights | Requires currency, explicit CFADS definition, target DSCR source/owner and day-count basis; weights must sum to 1; outputs a mathematical ceiling only, with no financing recommendation or policy calibration | Facility-scenario tests |

The model has no default facility size, rate, tenor, DSCR threshold or policy limit. Results are scenarios, not a facility recommendation or lending approval.

## F. Evidence, interpretation and review requirements

- Every input used in a live assessment must retain metric, value, currency, unit, reporting period, source type, source reference, verification status, capture details and methodology version.
- Distinguish audited statements, management accounts, bank-verified transactions, client-declared information, analyst adjustments/estimates, forecasts, extracted-unverified data and AI-generated observations.
- An audited source label does not infer the audit opinion or scope. A bank-verified transaction does not verify the entire business.
- Disclose proxies, estimates, analyst adjustments and limitations.
- Compare like periods, currency and accounting basis; investigate seasonality and changes in business model.
- Missing values remain unavailable and cannot imply zero or low risk.
- Independently verified values require a source reference and human review.
- All calculations and interpretations remain subject to independent human review and Credit & Risk validation.

## G. Test and validation status

The current automated independent verification pack contains 34 selected synthetic cases V01–V34. Coverage remains selective and does not replace independent reviewer recalculation or review of every exception branch. It does not cover every formula, proxy, source class, period mismatch, accounting treatment or exception branch. Credit & Risk must independently recalculate material formulas, sign off the register, identify additional edge cases and document reviewer name/date/workpaper references.

**CR-05 partial correction:** financial analysis requires reporting currency, flow period, balance-sheet as-of date and accounting basis; it separately captures interest-bearing debt and reports debt/equity and debt/EBITDA. Metadata checks do not replace source-level period/currency validation. **CR-03 partial correction:** Explicit D&A inclusion basis is now required; other operating/non-operating/exceptional items remain outside the module and require documented reconciliation. **CR-04 partial correction:** CFADS adjustments now require matching currency and period, reject equivalent duplicate entries, and require reviewer identity/timestamp for independently verified status. Source authenticity and reviewer competence remain unproven. **Production status:** Not cleared. This register is an implementation inventory and review aid only.
