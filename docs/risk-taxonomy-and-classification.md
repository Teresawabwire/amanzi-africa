# Risk taxonomy and classification record

**Version:** 1.0.0  
**Governing clearance:** AA-CR-MC-001 v1.0  
**Use:** Controlled development and synthetic integration testing only

## Approved risk dimensions

1. Financial and liquidity
2. Cash-flow and repayment
3. Operational and management
4. Governance and ownership
5. Market and customer concentration
6. Industry and agricultural value chain
7. Transaction and counterparty
8. Collateral and security
9. Legal and regulatory
10. Environmental and social
11. Foreign exchange
12. Fraud and financial integrity

## Five-level descriptive scales

| Level | Likelihood descriptor | Impact descriptor |
|---|---|---|
| 1 | Rare | Insignificant |
| 2 | Unlikely | Minor |
| 3 | Possible | Moderate |
| 4 | Likely | Major |
| 5 | Almost certain | Severe |

These descriptors implement the five-level design framework only. The likelihood-impact matrix, rating bands, weighting, calibration, risk appetite and residual-risk tolerances have deliberately not been set. No numeric multiplication or automatic rating is performed. Credit & Risk must calibrate and approve the matrix before any operational use.

## Required record elements

Each risk record requires a category, description, root cause, at least one evidence item, separate inherent and residual likelihood/impact, control descriptions and effectiveness, proposed mitigations, accountable risk owner, monitoring indicator, escalation trigger, origin and human-review state.

Evidence verification status is retained. AI-generated observations default to not reviewed. A risk record cannot be created without evidence; absence of information must never be interpreted as low risk.

## Controls and exclusions

- Ratings are stored as null unless supplied as an explicitly reviewed qualitative label; no rating is calculated.
- Control effectiveness labels are descriptive and do not automatically reduce residual risk.
- Proposed mitigations are not marked implemented or verified by default.
- No risk appetite, credit threshold, sector limit, lending pass/fail, automated credit decision or production classification is implemented.
- The module is application-level only; no database or production configuration changes.
- Final risk matrix calibration and operational validation remain with Credit & Risk.


## Independent risk-evidence reviewer provenance — 2 January 2027

Risk evidence marked `independently_verified` now requires reviewer identity, reviewer role (`credit_risk_reviewer` or `independent_verifier`) and timestamp. A reviewed risk record also requires reviewer identity, authorised reviewer role and timestamp. These metadata controls do not authenticate evidence or user identity and do not enforce account permissions.
