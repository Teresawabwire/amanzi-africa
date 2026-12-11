# Amanzi Africa — Hasibu Credit Assessment Operating Instructions v1.0 (Draft)

**Status:** Draft operating instructions for independent Credit & Risk validation and Founder approval.  
**Authority:** Derived from the Credit & Risk handover in GitHub Issue #16 and the Hasibu Assessment Framework v1.0 draft in this pull request.  
**Applies to:** Internal analysts preparing evidence-led business, credit and commercial assessments for Hasibu.  
**Use restriction:** Controlled development and synthetic-case testing only until the methodology, access controls, privacy safeguards and release gates are approved. These instructions are not a lender policy, calibrated scorecard, automated decision model or production release clearance.

## 1. Purpose and non-negotiable rules

The purpose is to convert authorised business and transaction information into a traceable assessment that supports human judgement and appropriate capital mobilisation.

Every analyst must apply these rules:

1. Assess the credible source, amount and timing of repayment before considering a headline score.
2. Preserve source records and trace every material conclusion to its evidence reference, period, method, preparer and limitations.
3. Distinguish verified facts, client declarations, internal records, estimates, projections, analyst judgements, AI-generated inferences, unknowns, missing items and not-applicable items.
4. Never convert missing or unknown information to zero, assume a favourable value, or improve a score because evidence was not supplied.
5. Do not silently reconcile conflicting figures. Preserve both sources and record the reconciliation process.
6. Keep credit risk, commercial opportunity, impact and sustainability as separate assessments.
7. AI may support extraction, comparison, calculation checks and issue flagging. It must not certify evidence, make an autonomous credit decision, approve a Passport or replace human review.
8. A Hasibu assessment is not a lender decision, credit-bureau report, guarantee of funding or guarantee of bankability.
9. Do not disclose client information to a funder or other third party without purpose-specific authority, recipient approval, minimisation and a recorded disclosure decision.
10. Do not place client documents, personal data, account numbers, bank statements, credentials or private storage links in GitHub.

## 2. Roles and decision authority

| Role | Required responsibility | Prohibited action |
|---|---|---|
| Intake / Sales | Confirm enquiry purpose, collect only authorised documents, record source and obtain the correct notices/authorisations | Must not score, approve, promise funding or override Credit & Risk |
| Assessment analyst | Check completeness, register evidence, analyse cash flow and risks, document gaps and prepare a recommendation | Must not certify unverified claims or approve own material exceptions |
| Credit & Risk reviewer | Independently challenge evidence, assumptions, calculations, gates, score rationale and proposed Passport content | Must not treat silence or non-response as approval |
| Hasibu / technical support | Maintain provenance, controlled extraction, versioning and approved workflow controls | Must not change assessment conclusions or approval status |
| Deployment | Implement and test technical controls using synthetic data until release gates permit otherwise | Must not self-certify Credit & Risk controls or release on silence |
| Founder | Provide applicable management approval and resolve escalated business decisions | Founder approval does not replace independent Credit & Risk clearance |
| Financing partner | Conduct its own underwriting and make its own credit decision | Amanzi must not represent its decision as guaranteed |

A named human reviewer must be recorded for each case before a final Credit & Risk recommendation is issued. The preparer and reviewer should be different people for material assessments.

## 3. Case opening and authority checks

Before reviewing substantive financial information, the analyst must:

- Assign a unique Hasibu case reference and link it to the authorised internal client reference.
- Record the legal entity, trading name, country, sector/value chain, assessment purpose, proposed facility or capital need, currency, amount if known, intended use of funds and assessment cut-off date.
- Identify who submitted the information and record the basis on which that person is authorised to submit it.
- Confirm the applicable privacy notice and lawful basis for the specific assessment purpose; record required consent or other authority.
- Identify personal information about directors, beneficial owners, employees, farmers, suppliers, customers, guarantors or other third parties in source records. Do not assume company-level authority automatically covers every individual.
- Confirm whether the assessment is internal, for a named financing partner, or for another specific purpose. A general enquiry does not authorise funder disclosure.
- Check for an existing case to avoid duplicate assessments. Do not create duplicate client or user records merely to open a new assessment.

If authority, identity, purpose or permitted use is unclear, pause the affected processing and escalate. Do not use the data first and regularise authority later.

## 4. Evidence intake and registration

Register each material source separately in the approved evidence register. Record at minimum:

- Evidence ID and internal document reference.
- Evidence category and document type.
- Source/provider and who supplied it.
- Date received, document date and period covered.
- Currency and unit where relevant.
- Completeness (complete, partial, missing pages, unreadable or other limitation).
- Verification status and method.
- Evidence grade (A, B, C, D or U).
- Related assessment dimension and conclusions.
- Access classification, authorisation purpose and any disclosure restriction.
- Analyst and reviewer actions.

### Evidence labels

- **Verified fact:** checked against identified evidence; verifier, method and date recorded.
- **Client declaration:** stated by the client and not independently corroborated.
- **Internal record:** present in Amanzi records but not independently corroborated.
- **Estimate:** calculated approximation with method, assumptions and period.
- **Projection:** forward-looking scenario with assumptions and period.
- **Analyst judgement:** interpretation with rationale and limitations.
- **AI-generated inference:** hypothesis requiring human review and corroboration where material.
- **Unknown / not supplied / not applicable:** distinct states, never interchangeable.

### Evidence grades

- **A:** independent verification from a reliable source.
- **B:** primary records with corroboration.
- **C:** internal records only.
- **D:** unverified assertion or estimate.
- **U:** insufficient evidence / unknown.

A grade measures strength of evidence, not the quality of the business or its creditworthiness. Do not award a higher grade solely because a document looks formal.

## 5. Completeness and quality review

Use a case-specific checklist. Request only information that is relevant, proportionate and authorised for the facility and business.

Potential evidence categories include:

- Registration, ownership, beneficial ownership, licences and signing authority.
- Historical financial statements and current management accounts.
- Bank statements covering a period appropriate to the operating and financing cycle.
- Existing borrowing, leases, guarantees, security and contingent liabilities.
- Buyer, supplier, producer and material counterparty information.
- Contracts, LPOs, invoices, delivery/acceptance evidence and collection records where relevant.
- Receivables, payables, inventory and working-capital schedules.
- Tax/statutory information where relevant and lawfully requested.
- Agribusiness production cycles, capacity, offtake, input costs, storage, logistics, insurance and climate exposure where material.
- Proposed use of funds, repayment source, cash-flow forecast and downside assumptions.

For every gap, record: what is missing; why it matters; whether the case can proceed; the impact on the analysis; the follow-up owner; and due date. Do not treat a generic document checklist as a reason to collect unnecessary personal data.

## 6. Financial and repayment analysis

The analyst must produce an evidence-led view of the primary repayment source, its timing and reliability. Revenue, collateral, contract value or business size alone do not establish repayment capacity.

At minimum, where evidence permits:

1. Reconcile reported revenue to bank credits, invoices, contracts and management accounts; explain material differences.
2. Review operating margins, cost structure and cash conversion over relevant periods.
3. Identify seasonality, working-capital cycles and timing gaps between procurement, delivery, invoicing and collection.
4. Analyse receivables ageing, buyer concentration, overdue balances, disputes, deductions and actual collection behaviour.
5. Analyse payables, supplier concentration, inventory exposure and other cash commitments.
6. Identify existing debt, leases, guarantees, contingent liabilities and repayment schedules.
7. Calculate available cash flow for debt service using a clearly stated formula and source period.
8. Compare proposed repayment obligations with available cash flow and the timing of expected receipts.
9. Test downside conditions that are material to the business, such as delayed buyer payment, lower volumes/prices, input-cost increases, production shortfall, logistics disruption or adverse seasonal conditions.
10. State the primary repayment source, secondary support or mitigants, key dependencies and the conditions under which repayment capacity would weaken.

For each calculation, retain source values, formula, units, period, currency, assumptions, rounding approach and reviewer. Do not invent a ratio definition or use a proxy without labelling it. If the source data does not support a reliable calculation, mark it not assessable and explain why.

## 7. Commercial and agribusiness analysis

Assess commercial opportunity separately from credit risk. Consider, where relevant:

- Buyer demand, buyer quality and concentration.
- Contract/order validity, enforceability, remaining performance and cancellation terms.
- Delivery capacity, production availability and fulfilment history.
- Supplier/producer reliability and input availability.
- Transaction economics, gross margin and operating costs.
- Working-capital gap, timing and amount.
- Delivery, quality acceptance, invoicing and collection pathway.
- Value-chain dependencies, logistics, storage, seasonality, climate and market-price exposure.
- Potential financing structure and appropriate risk mitigants.

A large order, strong buyer or attractive market opportunity does not by itself prove the applicant can fulfil the contract or repay financing.

## 8. Risk gates and overrides

Record each mandatory gate as **Clear / Concern / Not assessed**, with evidence, rationale, owner and required action:

- A credible repayment source can be identified and reasonably supported.
- Material fraud, integrity or misrepresentation concerns have been investigated or escalated.
- Material financial and transaction inconsistencies are reconciled or transparently unresolved.
- Legal, regulatory and eligibility restrictions have been considered.
- Ownership and authority are sufficiently understood for the assessment purpose.
- Material debt and contingent liabilities have been considered.
- Facility purpose and intended use of funds are sufficiently clear.
- Data processing and evidence use are appropriately authorised.
- Third-party personal information risks have been addressed.
- Any critical security, insurance, guarantee or counterparty dependency is understood.

A material unresolved concern may require restricted conclusions, further information, escalation, deferral or withholding of a recommendation regardless of the numerical score. Record why a gate is clear; do not mark it clear merely because no issue was noticed.

## 9. Scoring instructions

Use only the eight provisional dimensions and weights in the Hasibu Credit & Commercial Assessment Framework v1.0 draft:

- Repayment capacity and cash flow — 25.
- Financial strength and leverage — 15.
- Business model and operating performance — 15.
- Market access and commercial contracts — 10.
- Management and governance — 10.
- Industry and agribusiness exposure — 10.
- Security and risk mitigants — 10.
- Documentation and information integrity — 5.

These weights and indicative bands remain provisional pending named Credit & Risk reviewer validation. They are not calibrated probabilities of default, lender ratings or automated approval thresholds.

For each dimension:

- Cite the evidence IDs used.
- Explain the assessment rationale and material weaknesses.
- State confidence and limitations separately from the score.
- Mark the dimension **Not assessed** if evidence is insufficient.
- Do not silently award zero, redistribute weights or impute a favourable value for missing evidence.
- Record any proposed departure from the framework and obtain reviewer determination.

Indicative bands in the framework are screening descriptions only. A band never overrides a mandatory gate or replaces human judgement.

## 10. Impact and sustainability assessment

Keep impact and sustainability separate from credit scoring and commercial opportunity. For each indicator, record definition, unit, period, source, measurement status, methodology and limitations. Distinguish measured, client-reported, estimated and projected results. Do not claim that an impact indicator is verified unless the evidence and verification method support that statement.

## 11. Analyst recommendation and reviewer challenge

The analyst's written assessment must include:

- Purpose, scope, cut-off date and framework version.
- Evidence received, sources, periods, grades and material gaps.
- Financial performance and repayment analysis.
- Primary and secondary repayment sources.
- Key business, transaction, agribusiness and concentration risks.
- Mandatory gate results and overrides.
- Provisional score, dimension rationale and limitations, where assessable.
- Separate commercial opportunity and impact/sustainability views.
- Proposed mitigants, conditions, further information and responsible owners.
- Recommended next step: further information; further analysis; structure options; refer to a named financing partner for its independent assessment; defer; or do not proceed.
- Explicit statement that the assessment is not a lender decision or funding guarantee.

The independent reviewer must challenge source reliability, period coverage, reconciliations, calculations, assumptions, downside analysis, gate status, scoring rationale, data authority, proposed disclosure and Passport wording. The reviewer records **Accepted**, **Accepted with conditions**, or **Returned for revision** for the assessment pack, with reasons and actions. These are internal review outcomes, not release clearance.

## 12. Hasibu Passport preparation and approval

A Passport may be prepared only from a controlled assessment version. Each material statement must retain source/evidence references, date, grade, verification status, method and limitations.

The Passport must state its intended audience and purpose, cut-off date, methodology version, completeness and confidence limitations, unresolved gaps, conditions and next review date. Credit, commercial, impact and sustainability findings must remain distinguishable.

Use controlled states such as Draft, Evidence Pending, Under Review, Submitted for Approval, Approved, Declined and Superseded. Only an expressly authorised human approval may set status to **Approved**. Preserve version history; do not overwrite a previously approved version. Any material change to source evidence, methodology, assessment conclusion or recipient requires a new version and review.

An external extract must be created for a named recipient and purpose, contain only approved minimum fields, exclude raw KYC and internal analyst notes by default, and be reviewed and logged before release. No disclosure occurs without recorded purpose-specific authority.

## 13. Escalation and stop-work conditions

Pause the affected activity and escalate to Credit & Risk where there is:

- Unclear authority, purpose or lawful basis for processing.
- Suspected document alteration, fraud, identity mismatch or material misrepresentation.
- Material unresolved financial or transaction inconsistencies.
- Inability to establish a credible repayment source.
- Unauthorised access, cross-client data exposure or suspected confidentiality breach.
- A request to bypass a mandatory gate, change a score without evidence, or present an inference as a verified fact.
- A request for funder disclosure without named-recipient authority.
- A request to issue or label a Passport Approved without documented human approval.
- A material system defect affecting evidence provenance, calculations, access restrictions, auditability or version integrity.

Record the issue, affected case/reference, time, immediate containment, owner, decision required and resolution evidence. Do not delete or silently alter source evidence.

## 14. Case closure and record retention

Before closing an assessment, confirm that the case record contains the final assessment version, evidence register, calculation trail, review comments, approvals, unresolved limitations, disclosure record (if any), Passport version/status and next review trigger. Apply the approved retention schedule and legal holds; do not invent retention periods. Record any correction, restriction or deletion request and route it through the approved privacy process.

## 15. Minimum case quality checklist

| Check | Required outcome |
|---|---|
| Case purpose, identity and authority | Recorded and appropriate to the processing purpose |
| Evidence register | Material sources individually referenced and classified |
| Source periods and completeness | Recorded; material gaps disclosed |
| Reconciliation | Material inconsistencies resolved or explicitly outstanding |
| Repayment analysis | Primary repayment source, timing and downside view documented |
| Calculations | Reproducible formula, source, period, units and assumptions |
| Risk gates | Each assessed with evidence; unresolved concerns escalated |
| Scoring | Evidence-linked; provisional methodology caveats retained |
| Commercial / impact separation | Separate conclusions and evidence |
| Human review | Named reviewer, challenge and disposition recorded |
| Passport | Versioned; approval status accurate; limitations visible |
| Disclosure | Named recipient, purpose, scope, authority and review recorded |
| Confidentiality | No client data or private source documents in GitHub/public channels |

## 16. Validation and approval required before operational adoption

A named human Credit & Risk reviewer must validate and record a decision on:

1. The eight assessment dimensions, weights and scoring method.
2. Indicative bands and their permitted use.
3. Evidence labels, grades and minimum evidence standards.
4. Financial calculation definitions and downside-analysis requirements.
5. Mandatory risk gates and escalation triggers.
6. Analyst/reviewer separation and internal recommendation authority.
7. Passport states, versioning and human approval controls.
8. Purpose-specific disclosure and minimum-field requirements.
9. Case quality checklist, exceptions and any controlled pilot scope.

Deployment must separately demonstrate the technical controls and complete the applicable synthetic-data acceptance tests. The reviewer must then issue an explicit release recommendation: **CLEARANCE RECOMMENDED**, **CONDITIONAL CLEARANCE**, **CLEARANCE WITHHELD** or **DEFERRED**, with scope and conditions. Conditional clearance does not permit release while blocking conditions remain outstanding.

**Current disposition:** Draft operating instructions. Not an approved credit policy, calibrated scorecard, production workflow or release clearance.
