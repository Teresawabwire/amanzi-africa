# Amanzi Africa — Intelligence Data Collection & Source Register
**Phase:** Free-resource preparation  
**Implementation status:** Specification only; no production data collection changes made.

## 1. Client-authorised data intake

### Business identity and governance
- Registered legal name, trading name, registration number, country and operating locations.
- Incorporation date, business form, sector, licences and principal activities.
- Directors, authorised representatives and beneficial ownership information where legally required.
- Group/related entities and related-party transactions relevant to the financing.
- Client confirmation of accuracy and permission to verify specified information.

### Financial performance
- 12 months of business bank statements (longer where available and proportionate).
- Mobile-money/business payment statements where relevant and voluntarily authorised.
- Latest audited financial statements, where available.
- Monthly management accounts for the latest 12–24 months where available.
- Sales ledger, receivables ageing, payables ageing and inventory schedules.
- Existing borrowing, facilities, repayment schedules and guarantees.
- Tax returns/compliance evidence where relevant and lawfully requested.
- Owner withdrawals, related-party balances and capital expenditure.

### Commercial and supply-chain information
- Major buyers and suppliers, concentration by counterparty and payment terms.
- Contracts, purchase orders, accepted invoices, delivery notes and proof of fulfilment.
- Contract status: prospective, awarded, accepted, delivered, invoiced, disputed or paid.
- Customer payment history and supplier settlement history.
- Order book, cancellations, renewal dates and pipeline probability.
- Permission to contact named counterparties for specified verification purposes.

### Operations and sector
- Premises and operating locations.
- Production/processing capacity, utilisation and downtime.
- Inventory levels, ageing, stock losses and turnover.
- Equipment register and maintenance obligations.
- Staffing and key-person dependencies.
- Sector-specific information: acreage/yields, livestock cycles, fleet utilisation, project milestones, energy use or other relevant operating metrics.

### Financing request
- Amount, currency, purpose and itemised use of funds.
- Requested instrument, tenor, grace period and repayment frequency.
- Expected source and timing of repayment.
- Supplier quotation, contract or transaction being financed.
- Existing and proposed security/guarantees/insurance.
- Alternative amount or structure that could still meet the business need.

## 2. External intelligence source register

Sources are candidates, not blanket permissions. Before integration, confirm lawful access, licence terms, permitted reuse, update frequency, geographic coverage and reliability.

| Source family | Candidate examples | Intended use |
|---|---|---|
| Corporate and ownership | Business Registration Service and other competent registries | Legal identity, status and ownership verification |
| Security and insolvency | Movable Property Security Rights Registry and Insolvency Registry | Registered security interests and formal insolvency information |
| Macroeconomics | Central Bank of Kenya, KNBS, National Treasury, World Bank, IMF | Rates, inflation, FX, economic activity and fiscal conditions |
| Tax and regulatory | KRA and relevant sector regulators | Client-authorised compliance verification and regulatory status |
| Weather and climate | Kenya Meteorological Department and reputable climate datasets | Agricultural and weather-sensitive operational exposure |
| Commodity and market | Official commodity exchanges, market bulletins and credible price providers | Input/output price sensitivity and market conditions |
| Trade and logistics | Relevant port, customs, transport and regional trade publications | Delays, freight, border and supply-chain disruption |
| Procurement | Public procurement notices and official award publications | Public contract verification and procurement trends |
| Credit information | Licensed credit reference bureau channels | Only through legally authorised access and required consent |
| Counterparty verification | Buyer/supplier confirmations and client-authorised references | Contract, invoice, delivery and payment confirmation |
| Public business reporting | Credible news outlets and company announcements | Material events and sector developments; corroborate before adverse use |

## 3. Evidence and confidence taxonomy

**Evidence class**
- Verified fact: checked against a reliable primary source or authenticated document.
- Corroborated indicator: supported by more than one independent reliable source.
- Analytical inference: reasoned interpretation of observed facts.
- Unverified lead: a signal requiring corroboration; not an adverse finding.

**Confidence**
- High: authoritative source or multiple independent corroborating sources.
- Medium: credible source with partial corroboration or known limitations.
- Low: incomplete, indirect, stale or uncorroborated information.

Each data point should also record:
- subject and assessment to which it relates;
- source and source type;
- date observed, published and retrieved;
- period covered;
- consent/authority reference where applicable;
- analyst/reviewer and verification status;
- retention or expiry date where appropriate;
- correction/dispute status.

## 4. Data quality and fairness controls

- Do not equate absence of public digital presence with weak credibility.
- Do not infer personal character, honesty, health, religion, ethnicity, political views or other sensitive traits.
- Do not treat late payments, cash-based trading or incomplete bookkeeping as proof of fraud.
- Distinguish business distress from deliberate misconduct.
- Allow the applicant to explain and correct material discrepancies.
- Do not treat a pending court matter as a proven judgment or liability.
- Check source recency; stale market data must not be presented as current.
- Compare like with like: seasonal businesses need seasonal comparisons.
- Document missing data and confidence limitations rather than filling gaps with guesses.

## 5. Proposed onboarding sequence

1. Initial website enquiry: business, sector, location, financing purpose and indicative amount.
2. Screening consent and privacy notice: explain the data categories, purposes, possible verification and rights.
3. Preliminary qualification: only essential information; no unnecessary sensitive documents at this stage.
4. Secure document collection: request the proportionate evidence required for the selected assessment.
5. Verification permissions: separately identify bank, bureau, registry and counterparty checks requiring specific authority.
6. Assessment: prepare the two internal reports with evidence register and limitations.
7. Review: human analyst validates material findings, discrepancies, override flags and calculations.
8. Client correction: provide an appropriate route to challenge inaccurate material information.
9. Partner profile: create a minimum-necessary sanitised summary only after approval and recorded authorisation.
