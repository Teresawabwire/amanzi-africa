# Credit controls: risk mitigation, covenant, pre-drawdown and monitoring registers

**Version:** 1.1.0  
**Governing clearance:** AA-CR-MC-001 v1.0  
**Status:** Controlled development and synthetic integration testing only  
**Implementation:** `credit-controls.js`  
**Tests:** `tests/credit-controls.test.js`

## 1. Purpose and control principles

This document defines the minimum record structure and human-controlled lifecycle for four supporting registers. These registers support traceability; they do not approve credit, set risk appetite, create lender policy or make autonomous decisions.

- A proposed control is not an implemented control.
- An implemented control is not verified until evidence is independently reviewed.
- Evidence received is not evidence accepted.
- A monitoring observation is not an automatic breach determination.
- A proposed covenant is not approved.
- A pre-drawdown document upload does not satisfy a condition.
- Missing information is not treated as zero, low risk or compliance.
- Any waiver, amendment, default determination or enforcement action remains with the authorised lender under its policy and contract.

## 2. Risk Mitigation Library

Each mitigation action must be linked to a risk record and include:

| Field | Requirement |
|---|---|
| Mitigation ID | Unique, stable identifier |
| Linked risk ID | Existing risk register reference; unknown references must be rejected by the integrating workflow |
| Risk category | One of the approved 12 categories |
| Root cause addressed | Explain the cause, not merely the symptom |
| Proposed action | Specific control or mitigation action |
| Rationale | How the action is expected to address the identified exposure |
| Evidence required | Observable evidence that the action was performed |
| Owner | Accountable role/person; no unassigned action at operational handover |
| Due date | Explicit date; no inferred default |
| Status | Open, in progress, implemented pending verification, verified closed, or overdue |
| Completion evidence | Reference to the actual evidence, not a narrative assertion alone |
| Verifier | Reviewer independent of the action owner where appropriate |
| Verification date | Date evidence was reviewed |
| Closure note | Result, residual limitation and reason for closure |

### Lifecycle

1. Record a proposed mitigation against a documented risk.
2. Assign an owner and due date.
3. Record progress without changing the risk's residual assessment automatically.
4. On completion, attach evidence and move to implemented-pending-verification.
5. An authorised reviewer checks evidence and records verifier/date.
6. Only then may status become verified-closed.
7. Reassess residual risk separately; implementation of a mitigation does not automatically reduce likelihood, impact or residual risk.

## 3. Covenant Library and Register

Each proposed covenant must contain:

| Field | Requirement |
|---|---|
| Covenant ID | Unique identifier |
| Facility reference | Facility/transaction to which the proposal relates |
| Category | Financial maintenance, reporting/information, affirmative, negative, security, operational, transaction-specific, or environmental/social |
| Rationale | Risk addressed and why the covenant is relevant |
| Measurement | Exact calculation, source fields, period and measurement date |
| Threshold | Explicit proposal only; never inferred by the application |
| Evidence | Required source documents/data and verification standard |
| Testing frequency | Monthly, quarterly, event-driven or another explicitly stated interval |
| Reporting deadline | Explicit date/number of days after period end, where applicable |
| Responsible party | Borrower/reporting party and monitoring owner |
| Breach trigger | Objective event requiring review under the facility documents |
| Remedial process | Escalation, information request and referral to authorised lender |
| Approval status | Always proposed-not-approved in the development framework |
| Waiver status | Not requested / requested / lender decision recorded; no automated waiver |
| Approval authority | Authorised lender under its policy and contract |

### Covenant control rules

- A financial maintenance covenant requires an expressly supplied threshold. No default DSCR, leverage, liquidity or other threshold is permitted.
- Thresholds in examples or test fixtures must be clearly marked synthetic and non-operative.
- Proposed covenants must not be presented to a client or lender as agreed terms.
- Covenant testing must preserve source, period, verification status and calculation version.
- A breach observation creates a review item; it does not automatically establish default or trigger enforcement.
- Waivers, resets, amendments and enforcement are outside the module's authority.

## 4. Pre-Drawdown Conditions Register

Each condition must contain:

| Field | Requirement |
|---|---|
| Condition ID | Unique identifier |
| Facility reference | Specific proposed/approved facility |
| Description | Precise condition precedent or pre-drawdown requirement |
| Rationale | Risk or legal/transaction purpose |
| Required evidence | Exact document, data or independent confirmation required |
| Verification procedure | Steps and acceptance standard for review |
| Verification owner | Responsible independent reviewer/authorised role |
| Due date | Explicit date or null until set |
| Evidence reference | Link/reference to the actual received evidence |
| Status | Unverified, evidence received pending review, verified, queried, not satisfied, or waived by authorised lender |
| Verified by / date | Reviewer identity and timestamp |
| Waiver authority | Authorised lender only |
| Audit note | Questions, limitations, decision and supporting reference |

### Pre-drawdown lifecycle

1. Define the facility-specific condition and evidence standard.
2. Receive evidence and record its reference; status becomes evidence-received-pending-review.
3. Review authenticity, completeness, relevance, date and consistency.
4. Record verified, queried or not-satisfied with reviewer and evidence.
5. Any waiver is recorded only from an authorised lender decision with its reference.
6. Do not treat an upload, checklist tick or automated extraction as satisfaction.

## 5. Monitoring and Early Warning Specification

Every monitoring indicator must be defined before an observation is collected:

| Field | Requirement |
|---|---|
| Indicator ID/name | Stable identifier and plain-language description |
| Linked risk/covenant | Related risk and/or covenant reference |
| Rationale | Why the indicator matters |
| Definition | Formula or observable event, units and scope |
| Baseline | Dated baseline and source; may remain unavailable |
| Proposed trigger | Explicit proposal only; no system default or automatic decision |
| Observation frequency | Defined frequency and reporting window |
| Data source | Source reference and verification status |
| Responsible owner | Person/role responsible for monitoring |
| Escalation owner | Person/role receiving a flagged observation |
| Required action | Human review or information request |
| Review record | Reviewer, date, explanation and disposition |

Each monitoring event records the indicator, observed value, unit, observation date, source reference, verification status, linked risks, variance explanation, alert state, escalation owner, required action and review/resolution notes.

### Early-warning handling

- Compare an observation only with an explicitly approved baseline/trigger for that facility or policy context.
- Do not infer a threshold from an industry average, sample fixture or generic prompt.
- If a value/source/period is missing or inconsistent, record the exception; do not assume zero or normal performance.
- A flag routes to a human reviewer. It does not automatically change a risk rating, declare covenant breach, block a drawdown or initiate enforcement.
- Record the review, evidence requested, action owner, due date and outcome.
- Escalation and remedial actions remain subject to authorised lender policy and contractual rights.

## 6. Application implementation mapping

The application-level record functions are in `credit-controls.js`:

- `createMitigationAction`
- `createCovenant`
- `createPreDrawdownCondition`
- `createMonitoringEvent`

The automated tests are in `tests/credit-controls.test.js`. They validate record creation and selected input/state restrictions; they do not establish business effectiveness, independent verification, lender acceptance or production readiness.

The current mitigation record captures the risk link, action, owner, due date, status, completion evidence, verifier and closure details. The current covenant record captures category, rationale, measurement, explicit threshold, evidence, frequency, deadline, responsible party, breach trigger, remedial process and proposed status. The pre-drawdown record captures facility, rationale, evidence, verification procedure, owner, due date, status and evidence reference. Monitoring events capture observations, source, verification, linked risks, escalation and human review.

## 7. Synthetic register templates

The following templates are intentionally blank. Populate with synthetic records only during development testing.

### Mitigation action
| ID | Risk ID | Root cause | Action | Evidence | Owner | Due date | Status | Verifier / date |
|---|---|---|---|---|---|---|---|---|
| SYN-MIT-001 | SYN-RISK-001 | [synthetic] | [proposed] | [synthetic evidence reference] | [role] | [YYYY-MM-DD] | open | — |

### Covenant
| ID | Facility | Category | Measurement | Proposed threshold | Evidence | Frequency | Owner | Status |
|---|---|---|---|---|---|---|---|---|
| SYN-COV-001 | SYN-FAC-001 | reporting_information | [defined measure] | Not applicable unless explicitly required | [synthetic evidence] | [frequency] | [role] | proposed_not_approved |

### Pre-drawdown condition
| ID | Facility | Condition | Evidence required | Verification procedure | Owner | Status |
|---|---|---|---|---|---|---|
| SYN-PD-001 | SYN-FAC-001 | [synthetic condition] | [synthetic evidence] | [review procedure] | [role] | unverified |

### Monitoring indicator/event
| ID | Risk/covenant | Indicator | Baseline | Observation | Source / verification | Trigger | Owner | Review status |
|---|---|---|---|---|---|---|---|---|
| SYN-MON-001 | SYN-RISK-001 | [indicator] | [value/date or unavailable] | [synthetic observation] | [synthetic source / unverified] | Not set | [role] | open |

## 8. Exclusions and approval gates

No risk appetite, residual-risk tolerance, lending threshold, covenant threshold, automatic default rule, waiver decision, pre-drawdown satisfaction, automated escalation threshold, pass/fail decision or autonomous credit decision is created by this document or module. No database, storage, upload, OCR/AI or production configuration is changed. All operational use requires separate Credit & Risk validation and applicable lender/Founder approvals.

## 9. Cross-register and audit integrity update — 29 December 2026

The assessment constructor now requires identifiers to be unique across financial records, risk records, covenants and pre-drawdown conditions, not merely within each individual register. The integrated synthetic report validator also requires its case-level and report-level risk, covenant and pre-drawdown registers to agree. Mitigation actions must link to a risk in the same assessment case; monitoring events must identify that case and may link only to risks recorded in it. Required register arrays and fixture completeness are checked explicitly.

Control-state transitions have additional audit requirements:

- A pre-drawdown condition marked `verified` requires an evidence reference, reviewer and timestamp.
- A condition marked `waived_by_authorised_lender` requires the lender authority reference, authorised reviewer, timestamp and audit note.
- A mitigation marked `verified_closed` requires completion evidence, reviewer and timestamp.
- A monitoring event marked `resolved` or `closed_no_action` requires reviewer, timestamp and resolution note.
- Monitoring risk links must be unique; review timestamps require reviewer identity.

Regression tests cover cross-register identifier collisions, orphaned mitigations, cross-case monitoring, mismatched covenant/condition registers, missing register arrays, unaudited waivers and alert closure. These controls validate synthetic record integrity only; they do not establish the truth of source evidence, the independence of a reviewer, lender authority, operational effectiveness or production readiness.

## Pre-drawdown verifier authority — 2 January 2027

A condition can be marked `verified` only when it carries an evidence reference, reviewer identity, timestamp and an explicit `verifiedByRole` of `credit_risk_reviewer` or `independent_verifier`. A condition can be marked `waived_by_authorised_lender` only when the evidence reference, reviewer identity, timestamp, audit note and `verifiedByRole: authorised_lender_representative` are present. This is a software role assertion, not identity authentication or access-control enforcement; a trusted authenticated workflow and role-to-user authorisation check remain required before any operational use.


## Human-authorised control lifecycle transitions — 2 January 2027

The control library now exposes an explicit transition validator for covenant, mitigation and monitoring-alert states. Each transition requires previous and next state, actor identity, actor role, evidence reference, reason and timestamp. Covenant approval, activation, waiver and closure require an authorised lender representative. Verified mitigation closure requires a Credit & Risk reviewer or independent verifier. Monitoring review/escalation/resolution requires an authorised reviewer; closure without action requires lender authority. Invalid state jumps are rejected. The function creates an audit-ready proposed transition record and sets `automatedDecision: false`; it does not itself apply the transition, approve a covenant, waive a condition or alter a production record. Trusted user-role authentication, persisted event history and lender workflow integration remain outstanding.
