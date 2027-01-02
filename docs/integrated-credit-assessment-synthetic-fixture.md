# Integrated Credit Assessment — synthetic development fixture

**Status:** Internal synthetic sample only; not for client or lender use  
**Clearance:** AA-CR-MC-001 v1.0 — controlled development and integration testing only

## Purpose

This fixture demonstrates how the shared financial engine, financial analysis, source-aware financial interpretation library, facility scenario calculator, assessment evidence lineage, risk taxonomy, covenant controls and pre-drawdown controls can be assembled into one traceable assessment object.

## Integrated sections

1. Business and financing overview — synthetic case reference only.
2. Financial performance and position — calculated from synthetic income statement and balance sheet inputs.
3. Financial computations and explanations — ratios, reconciliations and four source-aware analyst interpretation records (revenue, CCC, CFADS and DSCR). The records retain synthetic source classifications, verification states, comparison context and human-review flags; they are not automated conclusions.
4. Working-capital trends and reconciliation — CCC, DIO, DSO, DPO and operating working capital.
5. Short- and long-term credit analysis — deliberately not concluded by this fixture.
6. Cash flow and repayment — CFADS and debt-service inputs are explicitly synthetic.
7. Facility sizing and repayment — illustrative equal-amortising scenario with explicit downside assumptions.
8. Risk register — one synthetic risk, evidence-linked, human review pending.
9. Mitigation and residual exposure — proposed mitigations only; ratings are not calibrated.
10. Proposed covenants — not approved and no default threshold supplied.
11. Pre-drawdown conditions — unverified; evidence receipt does not satisfy a condition.
12. Stress tests — named illustrative cases, not policy calibration.
13. Monitoring and early warning — indicator design remains subject to lender terms and separate operational validation.
14. Outstanding information, assumptions and limitations — included in report object.
15. Analyst observations and recommendation — no credit recommendation or decision is generated.
16. Independent human review and decision records — required before any operational use.

## Governance and limitations

- All inputs and evidence references are synthetic.
- No client data, uploads, OCR or AI extraction are used.
- Interpretation outputs are human-review prompts only; no credit score, threshold, pass/fail or automated lending recommendation is generated.
- The fixture does not approve, reject, score or recommend a real credit facility.
- No universal DSCR, leverage, liquidity, covenant or risk appetite threshold is introduced.
- Risk ratings remain uncalibrated; the fixture does not calculate an aggregate risk score.
- Covenant and pre-drawdown statuses remain proposed and unverified respectively.
- Production use remains blocked pending independent calculation verification, the 16-case test pack, full methodology registers, Credit & Risk validation and separate written production-use clearance.


## Synthetic HTML report renderer — 2 January 2027

The integrated assessment module now exposes `renderSyntheticReportHtml(report)`. It validates the synthetic-only report guardrails, renders all 16 ordered sections, includes the internal-only/no-credit-decision disclaimer, and HTML-escapes section titles and JSON content. The output is a browser-printable HTML representation, not a PDF acceptance artefact. It remains synthetic-only and must not be used for client or lender decisions.


## Official logo in first-page report header — 2 January 2027

The synthetic HTML report renderer now references the exact repository master asset `assets/AMANZI_AFRICA_OFFICIAL_LOGO_MASTER.webp` in its first-page header. The image is not redrawn, recoloured or cropped. The header is not repeated on continuation pages. This is a logo placement improvement only; official letterhead background integration and actual PDF pagination acceptance remain outstanding.
