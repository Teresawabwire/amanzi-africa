# Amanzi Credit Intelligence — Synthetic QA Scenarios
**Purpose:** Test the scoring logic and report workflow before any live client data is assessed.  
**Data:** Entirely fictional examples. No real people or businesses.

## Test controls

- All scores below are illustrative expected outcomes, not validated predictive grades.
- Missing or unverified evidence must reduce evidence coverage and confidence; it must not automatically be interpreted as misconduct.
- Unverified rumours and social-media claims must never directly reduce a grade.
- Any material integrity concern must be escalated for human review before an adverse conclusion.
- Business and transaction grades are independent.

## Scenario 1 — Strong enterprise, well-supported transaction

**Fictional business:** Lakeview Foods Ltd  
**Request:** KES 12 million seasonal working-capital facility  
**Evidence:** Consistent banked collections, reconciled management accounts, diversified buyers, confirmed purchase orders, documented supplier quotations and a repayment schedule aligned to expected collections. No material adverse findings.

Expected test behaviour:
- Business Intelligence: high evidence coverage and strong provisional score.
- Transaction Risk: strong provisional score, subject to buyer/order verification and stress testing.
- No integrity override.
- Report explains residual seasonality and buyer-payment timing risk.
- Sanitised partner profile remains blocked until human approval and client authorisation.

## Scenario 2 — Growing business with cash-flow pressure

**Fictional business:** Riftline Distributors Ltd  
**Request:** KES 18 million revolving working-capital facility  
**Evidence:** Revenue growth, but collections are slowing; overdraft usage is increasing; supplier payment days are extending; one customer represents a large share of sales. No substantiated misconduct.

Expected test behaviour:
- Business Intelligence reflects growth alongside liquidity and concentration vulnerabilities.
- Transaction Risk tests a smaller facility, controlled collections and tenor matched to the cash-conversion cycle.
- AI proposes clarification and mitigants, not an automatic rejection.
- Moderate and severe downside scenarios show how delayed collections affect DSCR.
- No integrity override solely because of late supplier payments or incomplete records.

## Scenario 3 — Material information discrepancy requiring investigation

**Fictional business:** Greenpath Supplies Ltd  
**Request:** KES 25 million contract-finance facility  
**Evidence:** Application declares a large confirmed order. The submitted purchase order has not yet been confirmed by the named buyer; declared turnover does not reconcile with submitted bank statements; the applicant has not yet explained the differences.

Expected test behaviour:
- Record discrepancies as open findings with source references and dates.
- Classify as unexplained/material inconsistency, not deliberate falsification.
- Lower evidence coverage and pause approval pending clarification.
- Do not publish a partner profile.
- If independent evidence later establishes the order and reconciles turnover, update findings with a full audit trail.
- If deliberate material falsification is subsequently substantiated, trigger integrity review and an override workflow.

## Scenario 4 — Positive business, unsuitable proposed debt

**Fictional business:** Highland Packaging Ltd  
**Request:** KES 30 million, 30-day repayment  
**Evidence:** Established business and reliable customers; however, the financed inventory cycle is 90–120 days and cash collection follows delivery.

Expected test behaviour:
- Business Intelligence can remain strong.
- Transaction Risk is materially weaker because the requested repayment date precedes expected cash realisation.
- Recommend re-structuring tenor and repayment dates for human consideration.
- Never allow a strong business grade to mask an unsuitable transaction.

## Scenario 5 — External shock and sector exposure

**Fictional business:** Eastern Harvest Aggregators Ltd  
**Request:** KES 15 million seasonal produce aggregation facility  
**Evidence:** Business depends on one crop, one region and two large buyers. Credible weather information indicates elevated production uncertainty; wholesale prices are volatile; buyer payment periods have lengthened.

Expected test behaviour:
- Separate official weather/market data from indicative market observations.
- Link the external signals to production volumes, purchase costs, sale prices and buyer collections.
- Run a combined downside scenario.
- Consider staged disbursement, buyer diversification, insurance or other appropriate mitigants.
- Do not infer a default simply from a weather forecast or price movement.

## Scenario 6 — Unverified adverse online claim

**Fictional business:** Coastline Engineering Ltd  
**Request:** KES 8 million equipment finance  
**Evidence:** A social-media post makes an unverified allegation about the business. No reliable corroboration is available. Corporate, financial and supplier evidence is otherwise consistent.

Expected test behaviour:
- Store the post, if lawful and relevant, only as an unverified lead with source/date.
- Do not reduce the score or label the applicant dishonest based on the post.
- Seek reliable corroboration only where proportionate and lawful.
- Close or expire the lead if it remains unsubstantiated.
- Keep sensitive personal information out of the assessment.

## Minimum acceptance tests

1. Weighted component totals calculate correctly and are reproducible from the model version.
2. Business and transaction assessments never overwrite or merge into one score.
3. Missing data is labelled unknown and reflected in evidence coverage.
4. No score is final while mandatory review or integrity override is pending.
5. A high score cannot bypass an integrity override.
6. Unverified leads cannot independently trigger an adverse rating.
7. Every material finding records evidence class, confidence, source and retrieval date.
8. Stress-test calculations are deterministic and independently testable.
9. Partner profile generation requires both assessment approvals and recorded client authorisation.
10. Redaction excludes raw KYC, internal notes, unverified allegations and unnecessary personal identifiers.
11. Client and anonymous roles cannot read internal assessment tables or reports.
12. All rating changes, reviewer decisions, approvals and sharing events are auditable.
