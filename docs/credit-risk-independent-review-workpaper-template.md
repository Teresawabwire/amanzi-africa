# Independent Credit & Risk calculation review workpaper — template

**Reference:** AA-CR-MC-001 v1.0  
**Related pack:** `docs/credit-risk-methodology-review-pack.md`  
**Synthetic case:** `SYN-AA-2026-001`  
**Status:** Blank reviewer template — no independent review has been performed by this document.  
**Use restriction:** Controlled development and synthetic evidence only; not a production clearance.

## 1. Reviewer declaration

| Field | Reviewer completion |
|---|---|
| Lead independent reviewer | |
| Role / department | |
| Confirmation reviewer did not implement the calculation under review | |
| Review date and timezone | |
| Workpaper reference / storage location | |
| Methodology version and code commit reviewed | |
| Test run IDs reviewed | |
| Scope limitations / conflicts of interest | |

## 2. Required procedure for each calculation

For each row in section 3, the reviewer must independently calculate the result from the stated formula and input values without relying on the implementation output as the calculation method. Record the independent result, then compare it with the actual module output from the same code commit and synthetic inputs.

Record the variance as **actual minus independent expected**. State the tolerance and justify it. For exact monetary/integer outputs, use exact comparison unless the reviewer documents a defensible rounding convention. For floating-point ratios/days, record full precision and the chosen tolerance.

A passing automated test is not reviewer sign-off. Do not mark an item accepted solely because CI passed.

## 3. Thirty-four synthetic calculation workpapers

All monetary values are KES. The input set and expected reference values are in `docs/independent-calculation-verification-register.md`. Reviewer must independently reproduce them and verify the actual output from the reviewed code head.

| ID | Calculation | Independent expected result | Actual implementation output | Variance (actual − expected) | Tolerance / basis | Reviewer disposition / evidence ref |
|---|---|---:|---:|---:|---|---|
| V01 | DIO | 53.2291666667 days | | | | |
| V02 | DSO | 40.5555555556 days | | | | |
| V03 | DPO | 36.5 days | | | | |
| V04 | CCC | 57.2847222222 days | | | | |
| V05 | NOWC | KES 5,500,000 | | | | |
| V06 | Gross profit | KES 4,000,000 | | | | |
| V07 | EBITDA | KES 2,300,000 | | | | |
| V08 | Net profit | KES 1,350,000 | | | | |
| V09 | Current ratio | 2.2777777778x | | | | |
| V10 | DSCR | 1.875x | | | | |
| V11 | Balance-sheet reconciliation difference | KES 0 | | | | |
| V12 | Cash reconciliation difference | KES 0 | | | | |
| V13 | Free cash flow | KES 800,000 | | | | |
| V14 | Monthly amortising payment | KES 106,618.54641401 | | | | |
| V15 | Total interest over tenor | KES 79,422.55696812 | | | | |
| V16 | Combined downside DSCR | 1.1222821936x | | | | |
| V17 | EBIT | KES 2,000,000 | | | | |
| V18 | Profit before tax | KES 1,800,000 | | | | |
| V19 | Quick assets | KES 2,000,000 | | | | |
| V20 | Quick ratio | 1.1111111111x | | | | |
| V21 | Total liabilities to equity | 1.1621621622x | | | | |
| V22 | Total liabilities to assets | 53.75% | | | | |
| V23 | Interest coverage | 10.0x | | | | |
| V24 | Return on assets (closing assets) | 16.875% | | | | |
| V25 | Return on equity (closing equity) | 36.4864864865% | | | | |
| V26 | Five-day inventory release illustration | KES 328,767.12328767 | | | | |
| V27 | Five-day receivables release illustration | KES 493,150.68493151 | | | | |
| V28 | Five-day payables preservation illustration | KES 273,972.60273973 | | | | |
| V29 | CFADS bridge | KES 700,000 | | | | |
| V30 | Zero-rate monthly facility payment | KES 100,000 | | | | |
| V31 | Zero-rate total repayments | KES 1,200,000 | | | | |
| V32 | Zero-rate total interest | KES 0 | | | | |
| V33 | Stressed CFADS after 20% reduction | KES 144,000 | | | | |
| V34 | Stressed monthly payment at 15% annual rate | KES 108,309.97481419 | | | | |

## 4. Additional material formula coverage — required reviewer decision

The 34-case pack is an expanded selected verification set, not proof that every formula and ratio has been independently recalculated. The reviewer must decide and document whether to extend workpapers to the following items before recommending any further acceptance:

- **Working capital:** five-day inventory release, five-day receivables release, five-day payables preservation; applicability of inventory/receivables/payables measures to the business model; proxy inputs for credit sales and credit purchases.
- **Income statement:** EBIT, profit before tax, all profitability margins and the treatment of signed tax/interest inputs.
- **Balance sheet and liquidity:** quick assets, quick ratio, total liabilities/equity, total liabilities/assets, interest coverage, return on assets and return on equity; zero/negative denominator handling and closing-versus-average balance limitations.
- **Cash flow:** net cash movement, all component classifications, free cash flow definition and cash reconciliation differences where non-cash/FX movements exist.
- **CFADS:** independently assess the applicable definition, every signed adjustment, period alignment, source evidence, double-counting and reconciliation to lender-specific definitions.
- **Facility scenarios:** zero-rate and non-zero-rate repayment, rate-shock and CFADS-shock scenarios, total repayment, total interest, negative CFADS, and exclusions for fees, grace periods, balloon payments and irregular dates.
- **Traceability:** confirm all 23 synthetic raw financial input mappings point to the intended source records and match source values, currency, periods and references. This validates mapping consistency only, not source authenticity.

Record each extension as a separate workpaper reference. If not tested, state the limitation; do not infer coverage.

## 5. Methodology and input challenge

For each reviewed calculation, record findings on:
- Correct formula, sign convention, unit and day-count.
- Input definition and accounting classification.
- Currency and reporting-period alignment.
- Average versus closing balance choice.
- Credit sales / credit purchases availability and any proxy.
- Seasonality and business-model applicability.
- Missing, zero, negative, extreme and inconsistent input behaviour.
- Source verification status and whether evidence is authentic, complete and independently checked.
- Rounding, precision and output labelling.
- Any material limitation or assumption not adequately disclosed.

## 6. Findings and remediation log

| Finding ID | Calculation / control | Severity | Evidence / workpaper | Required correction | Owner | Retest evidence | Reviewer disposition |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

Use explicit dispositions: **Accepted**, **Accepted with conditions**, **Rejected / correction required**, or **Not reviewed**. Identify any unresolved material finding and explain its impact.

## 7. Reviewer conclusion

| Question | Reviewer response |
|---|---|
| Were all 34 reference cases independently recalculated? | |
| Were additional material formulas reviewed or explicitly excluded? | |
| Were all material variances explained and dispositioned? | |
| Were input definitions, proxies, periods and assumptions challenged? | |
| Are traceability checks sufficient for controlled synthetic testing? | |
| Is further controlled development testing supported? | |
| Are any findings production-critical or unresolved? | |
| Does this workpaper issue production-use clearance? | **No. This template cannot issue production-use clearance.** |

**Independent reviewer name:**  
**Date:**  
**Signature / controlled approval reference:**  

## 8. Governance boundary

This workpaper supports independent technical review only. It does not approve client-data processing, OCR/AI, live assessments, automated credit decisions, lending recommendations, production deployment or production use. Any production-use clearance requires a separate explicit written Credit & Risk decision and a separate Founder release decision.
