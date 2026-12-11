# Amanzi Africa — Hasibu Credit & Commercial Assessment Framework v1.0 (Draft)

**Status:** Working draft for named Credit & Risk reviewer validation and Founder approval.  
**Authority:** Derived from the analytical Credit & Risk handover recorded in GitHub Issue #16.  
**Use restriction:** Internal assessment support only. Not a lender scorecard, probability-of-default model, automated approval/decline tool, or production release clearance.

## 1. Purpose and assessment principles

This framework organises business, financial, transaction and operating evidence into a traceable assessment. It supports human Credit & Risk judgement and preparation of a Hasibu Business and Impact Intelligence Passport.

Apply these principles:
- Repayment capacity and the credible source of repayment take precedence over a headline score.
- Missing, unknown, not supplied, not applicable, unverified, estimated and conflicting information are distinct states.
- A missing document must never improve a score or be silently treated as zero.
- Every material conclusion must trace to evidence, method, date, analyst and limitations.
- AI may assist extraction, comparison and issue flagging; it may not approve/decline, certify facts, or issue an approved Passport.
- Credit assessment, commercial opportunity, impact and sustainability are separate analytical dimensions.
- A financier retains its independent underwriting and credit decision.

## 2. Assessment record — case header

| Field | Entry |
|---|---|
| Hasibu case ID | |
| Client ID (Supabase reference only) | |
| Client / legal entity | |
| Trading name | |
| Country / sector / value chain | |
| Assessment purpose | |
| Proposed facility / financing need | |
| Amount and currency | |
| Proposed use of funds | |
| Primary repayment source | |
| Secondary repayment / mitigants | |
| Assessment cut-off date | |
| Analyst / reviewer | |
| Framework version | 1.0 draft |
| Passport version | |
| Current status | Draft / Evidence pending / Under review / Submitted for approval / Approved / Declined / Superseded |

Do not place identity documents, bank statements, account numbers, confidential source files or unnecessary personal data in this assessment document or GitHub. Use authorised internal document IDs and protected storage references.

## 3. Evidence register and classification

Create one register entry for each material source or item of evidence.

| Evidence ID | Category | Document/reference ID | Source / provider | Period covered | Received date | Verification status | Evidence grade | Limitations / gaps | Reviewer |
|---|---|---|---|---|---|---|---|---|---|
| | | | | | | | | | |

### Required information labels

- **Verified fact:** checked against identified evidence; record verifier, method and date.
- **Client declaration:** supplied by the client and not independently corroborated.
- **Internal record:** present in Amanzi records but not independently corroborated.
- **Estimate:** calculated approximation; disclose method, assumptions and period.
- **Projection:** forward-looking scenario; disclose assumptions and period.
- **Analyst judgement:** interpretation with rationale and limitations.
- **AI-generated inference:** hypothesis requiring human review and, where material, corroboration.
- **Unknown / not supplied / not applicable:** separate states; do not convert to zero.

### Evidence grades

| Grade | Meaning |
|---|---|
| A | Independent verification from a reliable source |
| B | Primary records with corroboration |
| C | Internal records only |
| D | Unverified assertion or estimate |
| U | Insufficient evidence / unknown |

Evidence grade measures evidential support, not the quality of the business or its creditworthiness.

## 4. Internal 100-point screening framework

The following weights reproduce the proposed Credit & Risk baseline in Issue #16. They are provisional internal screening weights and must be validated by a named human Credit & Risk reviewer before operational use.

| Dimension | Weight | Assessment focus | Score |
|---|---:|---|---:|
| Repayment capacity and cash flow | 25 | Cash generation, cash conversion, repayment source, debt service and downside resilience | |
| Financial strength and leverage | 15 | Liquidity, solvency, debt burden, working-capital position and financial trend | |
| Business model and operating performance | 15 | Operating history, capacity, margins, controls and execution | |
| Market access and commercial contracts | 10 | Buyers, suppliers, contract quality, order fulfilment and collections | |
| Management and governance | 10 | Ownership clarity, management capability, controls and governance | |
| Industry and agribusiness exposure | 10 | Seasonality, production, climate, logistics, storage and value-chain risks | |
| Security and risk mitigants | 10 | Enforceability and quality of security, insurance, guarantees and other mitigants | |
| Documentation and information integrity | 5 | Completeness, consistency, provenance, freshness and reliability | |
| **Total** | **100** | | |

Score each dimension only where sufficient evidence exists. Record the basis and evidence IDs. If a dimension cannot be assessed, mark it **Not assessed** and explain the effect; do not automatically award zero or reallocate its weight without an approved methodology.

### Indicative screening bands (not calibrated)

| Score | Indicative band | Required interpretation |
|---:|---|---|
| 80–100 | Lower risk | Still subject to critical risk gates and human review |
| 70–79 | Moderate | Identify mitigants and unresolved weaknesses |
| 55–69 | Elevated | Detailed review and conditions likely required |
| 40–54 | High | Material concerns require escalation |
| Below 40 | Very high | Do not infer suitability; document reasons and escalation |

These bands are not probabilities of default, lender ratings or automated approval thresholds. Do not use as automated decision cut-offs until validated against a representative outcome dataset and formally approved.

## 5. Mandatory risk gates and overrides

A numerical score cannot override a critical concern. Record each gate as **Clear / Concern / Not assessed**, with evidence and rationale.

| Gate | Status | Evidence / rationale | Required action / owner |
|---|---|---|---|
| Repayment source identifiable and reasonably supportable | | | |
| Material fraud, integrity or misrepresentation concern | | | |
| Material unresolved financial or transaction inconsistency | | | |
| Legal, regulatory or eligibility restriction identified | | | |
| Ownership / authority sufficiently understood for the assessment | | | |
| Material debt and contingent liabilities considered | | | |
| Facility purpose and use of funds sufficiently clear | | | |
| Data processing and evidence use appropriately authorised | | | |
| Critical third-party personal data concerns addressed | | | |

Any unresolved critical concern may require escalation, restricted conclusions, deferral or withholding of a recommendation regardless of score.

## 6. Financial and transaction analysis

Record calculations with formula, source period, currency, assumptions and reviewer. Use deterministic calculations and preserve source values.

| Analysis | Result | Period / formula | Evidence IDs | Confidence / limitations |
|---|---|---|---|---|
| Revenue trend | | | | |
| Gross margin / operating margin | | | | |
| Operating cash flow | | | | |
| Debt service / repayment capacity | | | | |
| Existing debt and obligations | | | | |
| Receivables ageing / concentration | | | | |
| Payables / working-capital cycle | | | | |
| Contract / order-backed cash gap | | | | |
| Buyer and supplier concentration | | | | |
| Downside scenario | | | | |

Do not infer repayment capacity from revenue, collateral or contract value alone. State the expected source and timing of repayment, key dependencies and downside assumptions.

## 7. Information weakness treatment

| Condition | Required treatment |
|---|---|
| Missing | Mark missing/not supplied; identify decision impact, follow-up owner and due date |
| Inconsistent | Preserve both values and sources; investigate and document reconciliation |
| Outdated | Record source date and assess relevance to the current decision |
| Unverified | Label the claim and restrict conclusions accordingly |
| Estimated / projected | Disclose method, assumptions, period and preparer |
| Suspected manipulation | Preserve evidence, restrict access where appropriate and escalate for human review |
| Not applicable | Record why it does not apply; do not treat as missing |

## 8. Commercial opportunity — separate from credit risk

| Dimension | Assessment | Evidence / limitations |
|---|---|---|
| Customer demand / buyer need | | |
| Contract or order strength | | |
| Delivery capacity | | |
| Working-capital gap and timing | | |
| Gross margin and transaction economics | | |
| Buyer payment behaviour / collection path | | |
| Supplier / producer reliability | | |
| Financing structure potentially relevant | | |

A strong commercial opportunity does not by itself establish repayment capacity or acceptable risk.

## 9. Impact and sustainability — separate assessment

Record only indicators relevant to the case and supported by an identified method. Distinguish measured results, client-reported data, estimates and projections. Do not convert impact performance into a credit score unless a separately approved methodology explicitly provides for it.

| Indicator | Value | Unit / period | Source | Measurement status | Limitations |
|---|---|---|---|---|---|
| Producers / farmers reached | | | | | |
| Jobs supported | | | | | |
| Women / youth participation | | | | | |
| Production / volume supported | | | | | |
| Market access / offtake | | | | | |
| Environmental / resilience indicator | | | | | |

## 10. Analyst assessment and recommendation

**Assessment summary:**  
[Record the evidence-supported position, not promotional language.]

**Strengths supported by evidence:**  
- 

**Material risks and weaknesses:**  
- 

**Information gaps and conditions:**  
- 

**Repayment source and downside view:**  
- 

**Commercial opportunity (separate view):**  
- 

**Impact / sustainability view (separate view):**  
- 

**Recommended next step:** Further information / Further analysis / Structure options / Refer to financing partner for its independent assessment / Defer / Do not proceed.

**Credit & Risk recommendation:**  
[Analyst recommendation only; not a lender decision.]

**Prepared by / date:**  
**Reviewed by / date:**  
**Founder approval where required / date:**  

## 11. Hasibu Passport controls

Each Passport version must record:
- Unique Passport ID, client/case ID, version and assessment cut-off date.
- Intended audience and purpose.
- Source/evidence IDs, source dates, evidence grades and verification status.
- Methodology/framework version and material assumptions.
- Verified facts, client declarations, estimates, projections, analyst judgements and AI inferences distinctly labelled.
- Completeness and evidence confidence separately from scores.
- Outstanding gaps, limitations, conditions and next review date.
- Preparer, human reviewer, approval status and approval timestamp.
- Superseded version reference and change history.

Only an expressly authorised human approval may set Passport status to **Approved**. A draft, generated report or AI output is not an approved Passport. External extracts must be recipient- and purpose-specific, minimised, approved and logged. Never disclose raw source files or internal analyst notes by default.

## 12. Minimum quality and release checks

| Test | Expected result | Evidence reference | Result |
|---|---|---|---|
| Unknown and missing remain distinct from zero | No favourable default or silent imputation | | |
| Every material score traces to evidence and rationale | Complete evidence linkage | | |
| AI extraction and inference are labelled | No AI output presented as verified fact without review | | |
| Credit, commercial and impact views remain separate | No blended or misleading composite | | |
| Critical gates override score | Escalation / deferral recorded | | |
| Passport versions and approvals are traceable | No implicit approval | | |
| Funder extract is purpose- and recipient-limited | Only authorised minimum fields | | |
| Client A cannot access Client B information | Access denied and logged | | |

The 14 mandatory Credit & Risk tests and their full acceptance criteria remain governed by Issue #16. This document does not replace technical security testing, privacy/legal review or the independent Credit & Risk release recommendation.

## 13. Reviewer validation required before operational adoption

The named human Credit & Risk reviewer must explicitly:
1. Confirm or amend the eight dimensions and weights.
2. Confirm or amend the indicative bands and their limitations.
3. Approve the evidence labels and grades.
4. Validate the mandatory risk gates and override rules.
5. Confirm minimum evidence is proportionate and case-specific.
6. Review calculation definitions and any proposed ratios.
7. Confirm Passport status, reviewer and approval controls.
8. Identify exceptions and conditions for pilot use.

**Current disposition:** Draft for review. Not an approved policy, calibrated scorecard, production control or release clearance.
