# Credit controls: covenants, pre-drawdown, monitoring and mitigation

**Version:** 1.0.0  
**Governing clearance:** AA-CR-MC-001 v1.0  
**Status:** Controlled development and synthetic integration testing only

## Covenant register

Covenants record category, rationale, measurement, any expressly supplied threshold, required evidence, testing frequency, reporting deadline, responsible party, breach trigger and remedial process. Financial maintenance covenants require an explicit threshold placeholder/value; the application does not supply one. Every covenant defaults to proposed-not-approved. Waivers and enforcement remain with the authorised lender under its policy and contract.

## Pre-drawdown register

Each condition records the facility, rationale, evidence required, verification procedure, owner and due date. States distinguish unverified, evidence received pending review, verified, queried, not satisfied and waived by authorised lender. Document receipt never equals verification. Waiver authority is explicitly reserved to the authorised lender.

## Monitoring and early-warning event records

Each event requires an observed value, observation date, source reference, verification status, linked risks, escalation owner and action. Missing observations are rejected, not converted to zero. Alert state and human review/resolution notes are tracked. This is a record-keeping framework, not an automatic trigger engine; no unapproved thresholds or automated default determinations are encoded.

## Mitigation action tracking

Actions are linked to risk IDs, accountable owners and due dates. Implementation and verified closure are separate states. Evidence, verifier and timestamp fields support auditability; status labels do not themselves prove completion.

## Explicit exclusions

No covenant threshold, risk appetite, default rule, waiver decision, pre-drawdown satisfaction, automatic escalation threshold, lending pass/fail or autonomous credit decision is created. No database, storage, upload, OCR/AI or production configuration is changed. Use synthetic test records only until separate approvals are obtained.
