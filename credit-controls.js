(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AmanziCreditControls = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = '1.0.0';
  const COVENANT_CATEGORIES = Object.freeze(['financial_maintenance','reporting_information','affirmative','negative','security','operational','transaction_specific','environmental_social']);
  const CONDITION_STATES = Object.freeze(['unverified','evidence_received_pending_review','verified','queried','not_satisfied','waived_by_authorised_lender']);
  const MITIGATION_STATES = Object.freeze(['open','in_progress','implemented_pending_verification','verified_closed','overdue']);
  const ALERT_STATES = Object.freeze(['open','under_review','escalated','resolved','closed_no_action']);
  function required(v, field) {
    if (typeof v !== 'string' || !v.trim()) throw new TypeError(field + ' is required.');
    return v.trim();
  }
  function optional(v) { return v === undefined || v === null || v === '' ? null : String(v).trim(); }
  function oneOf(v, list, field) {
    if (!list.includes(v)) throw new TypeError(field + ' must be one of: ' + list.join(', '));
    return v;
  }
  function date(v, field) {
    const s = required(v, field);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(Date.parse(s + 'T00:00:00Z'))) throw new TypeError(field + ' must be YYYY-MM-DD.');
    return s;
  }
  function createCovenant(input) {
    if (!input || typeof input !== 'object') throw new TypeError('Covenant is required.');
    const threshold = optional(input.threshold);
    if (input.category === 'financial_maintenance' && !threshold) throw new TypeError('Financial maintenance covenant requires an explicitly supplied threshold; no default is inferred.');
    return Object.freeze({
      schemaVersion: VERSION,
      id: required(input.id, 'Covenant identifier'),
      category: oneOf(input.category, COVENANT_CATEGORIES, 'Covenant category'),
      rationale: required(input.rationale, 'Covenant rationale'),
      measurement: required(input.measurement, 'Covenant measurement'),
      threshold,
      evidenceRequired: required(input.evidenceRequired, 'Covenant evidence requirement'),
      testingFrequency: required(input.testingFrequency, 'Covenant testing frequency'),
      reportingDeadline: optional(input.reportingDeadline),
      responsibleParty: required(input.responsibleParty, 'Covenant responsible party'),
      breachTrigger: required(input.breachTrigger, 'Covenant breach trigger'),
      remedialProcess: required(input.remedialProcess, 'Covenant remedial process'),
      authority: 'subject_to_lender_policy_and_contractual_approval',
      status: 'proposed_not_approved',
      waiverStatus: 'not_requested',
      createdAt: required(input.createdAt, 'Covenant creation timestamp'),
      createdBy: required(input.createdBy, 'Covenant creator')
    });
  }
  function createPreDrawdownCondition(input) {
    if (!input || typeof input !== 'object') throw new TypeError('Pre-drawdown condition is required.');
    return Object.freeze({
      schemaVersion: VERSION,
      id: required(input.id, 'Condition identifier'),
      facilityReference: required(input.facilityReference, 'Facility reference'),
      description: required(input.description, 'Condition description'),
      rationale: required(input.rationale, 'Condition rationale'),
      evidenceRequired: required(input.evidenceRequired, 'Required evidence'),
      verificationProcedure: required(input.verificationProcedure, 'Verification procedure'),
      verificationOwner: required(input.verificationOwner, 'Verification owner'),
      dueDate: input.dueDate == null ? null : date(input.dueDate, 'Condition due date'),
      status: oneOf(input.status || 'unverified', CONDITION_STATES, 'Condition status'),
      evidenceReference: optional(input.evidenceReference),
      verifiedBy: optional(input.verifiedBy),
      verifiedAt: optional(input.verifiedAt),
      waiverAuthority: 'authorised_lender_only',
      auditNote: optional(input.auditNote)
    });
  }
  function createMonitoringEvent(input) {
    if (!input || typeof input !== 'object') throw new TypeError('Monitoring event is required.');
    const value = input.observedValue;
    if (value === undefined || value === null || (typeof value === 'string' && !value.trim())) throw new TypeError('Observed value must be explicitly supplied; missing is not zero.');
    if (typeof value === 'number' && !Number.isFinite(value)) throw new TypeError('Observed numeric value must be finite.');
    return Object.freeze({
      schemaVersion: VERSION,
      id: required(input.id, 'Monitoring event identifier'),
      caseReference: required(input.caseReference, 'Assessment case reference'),
      indicator: required(input.indicator, 'Monitoring indicator'),
      observedValue: value,
      unit: optional(input.unit),
      observationDate: date(input.observationDate, 'Observation date'),
      sourceReference: required(input.sourceReference, 'Monitoring source reference'),
      verificationStatus: oneOf(input.verificationStatus, ['unverified','management_declared','analyst_estimated','independently_verified'], 'Monitoring verification status'),
      varianceExplanation: optional(input.varianceExplanation),
      linkedRiskIds: Object.freeze((input.linkedRiskIds || []).map((x,i)=>required(x,'Linked risk '+(i+1)))),
      alertState: oneOf(input.alertState || 'open', ALERT_STATES, 'Alert state'),
      escalationOwner: required(input.escalationOwner, 'Escalation owner'),
      actionRequired: required(input.actionRequired, 'Required action'),
      reviewedBy: optional(input.reviewedBy),
      reviewedAt: optional(input.reviewedAt),
      resolutionNote: optional(input.resolutionNote)
    });
  }
  function createMitigationAction(input) {
    if (!input || typeof input !== 'object') throw new TypeError('Mitigation action is required.');
    return Object.freeze({
      schemaVersion: VERSION,
      id: required(input.id, 'Mitigation identifier'),
      linkedRiskId: required(input.linkedRiskId, 'Linked risk identifier'),
      action: required(input.action, 'Mitigation action'),
      owner: required(input.owner, 'Mitigation owner'),
      dueDate: date(input.dueDate, 'Mitigation due date'),
      status: oneOf(input.status || 'open', MITIGATION_STATES, 'Mitigation status'),
      completionEvidence: optional(input.completionEvidence),
      verifiedBy: optional(input.verifiedBy),
      verifiedAt: optional(input.verifiedAt),
      closureNote: optional(input.closureNote)
    });
  }
  return Object.freeze({ VERSION, COVENANT_CATEGORIES, CONDITION_STATES, MITIGATION_STATES, ALERT_STATES, createCovenant, createPreDrawdownCondition, createMonitoringEvent, createMitigationAction });
});
