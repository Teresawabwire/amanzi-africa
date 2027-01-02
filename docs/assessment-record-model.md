# Assessment record and evidence-lineage model

**Schema version:** 1.0.0  
**Status:** Controlled development and synthetic integration testing only  
**Governing methodology:** AA-CR-MC-001, Version 1.0

## Purpose

This application-level model preserves the origin, reporting period, currency, source reference, verification status, review history and methodology version for each financial input. It is an application module only; it makes no database, Storage, upload, OCR or production configuration changes.

## Financial input record

Each metric record stores:
- Metric name, numeric value, ISO currency code and optional unit.
- Reporting period start and end.
- Source type: audited financial statements, management accounts, bank-verified transaction, client-declared, analyst adjustment/estimate, forecast/projection, extracted-unverified, AI-generated observation or other.
- Verification status: unverified, management-declared, analyst-estimated or independently verified.
- Source document/reference, page, location and note.
- Explicit adjustments with reason, original and revised values, author and timestamp.
- Human review status, reviewer identifier, timestamp and note.
- Limitations, capture timestamp and methodology version.

Missing values are rejected and must remain missing; they are never silently changed to zero. Independently verified records require a source reference. A reviewed/accepted/rejected record requires a reviewer identifier.

## Assessment case

The case groups financial records, risk observations, proposed covenants and pre-drawdown conditions. Risk observations link to known financial evidence records. AI-generated risk observations remain labelled and default to not reviewed. Covenant entries default to proposed-not-approved. Pre-drawdown conditions default to unverified. The case is explicitly marked as a development test record and productionUseCleared=false.

## Deliberate exclusions

- No lending thresholds, pass/fail logic, risk rating calibration or credit appetite are encoded.
- No automatic acceptance of evidence, covenants or pre-drawdown conditions.
- No autonomous credit recommendation or decision.
- No live client data, document upload, OCR/AI processing, database migration or Storage policy change.
- This schema does not itself prove that a source document is authentic or that a reviewer performed the stated verification.

## Next validation

Credit & Risk should review field definitions, source taxonomy, evidence sufficiency, review states and risk-to-evidence linkage. Development must add independent calculation verification and report integration before final methodology validation. Production use remains blocked pending separate written Credit & Risk validation and production-use clearance.


## Independent verification provenance — 2 January 2027

A financial input marked `independently_verified` now requires a source reference, reviewer identity, reviewer timestamp, a reviewer role of `credit_risk_reviewer` or `independent_verifier`, and a recorded human review status. The schema stores reviewer role with the review record. This is a data-level control; it does not authenticate the source document, reviewer identity or permissions. Trusted access-control enforcement and evidence inspection remain required.
