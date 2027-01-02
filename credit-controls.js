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
  function recordObject(v, field) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) throw new TypeError(field + ' must be an object.');
    return v;
  }
  function optional(v, field = 'Optional value') {
    if (v === undefined || v === null || v === '') return null;
    if (typeof v !== 'string') throw new TypeError(field + ' must be text when supplied.');
    return v.trim() || null;
  }
  function required(v, field) {
    if (typeof v !== 'string' || !v.trim()) throw new TypeError(field + ' is required.');
    return v.trim();
  }
  function oneOf(v, list, field) {
    if (!list.includes(v)) throw new TypeError(field + ' must be one of: ' + list.join(', '));
    return v;
  }
  function date(v, field) {
    const s = required(v, field);
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (!match) throw new TypeError(field + ' must be YYYY-MM-DD.');
    const year = Number(match[1]), month = Number(match[2]), day = Number(match[3]);
    const parsed = new Date(0);
    parsed.setUTCHours(0, 0, 0, 0);
    parsed.setUTCFullYear(year, month - 1, day);
    if (parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1 || parsed.getUTCDate() !== day) throw new TypeError(field + ' must be a valid calendar date.');
    return s;
  }
  function timestamp(v, field) {
    const s = required(v, field);
    const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,9})?(Z|[+-]\d{2}:\d{2})$/.exec(s);
    if (!m) throw new TypeError(field + ' must be an ISO 8601 timestamp with timezone.');
    date(m[1], field + ' date');
    const h=Number(m[2]), min=Number(m[3]), sec=Number(m[4]);
    if (h>23 || min>59 || sec>59) throw new TypeError(field + ' contains an invalid time.');
    if (m[5] !== 'Z') { const oh=Number(m[5].slice(1,3)), om=Number(m[5].slice(4,6)); if(oh>14 || om>59 || (oh===14 && om!==0)) throw new TypeError(field + ' contains an invalid timezone offset.'); }
    if (!Number.isFinite(Date.parse(s))) throw new TypeError(field + ' must be a valid timestamp.');
    return s;
  }

  const CONTROL_TRANSITIONS = Object.freeze({
    covenant: Object.freeze({
      proposed_not_approved: Object.freeze(['approved_pending_execution']),
      approved_pending_execution: Object.freeze(['active_monitoring']),
      active_monitoring: Object.freeze(['breach_under_review','closed']),
      breach_under_review: Object.freeze(['cure_in_progress','waived_by_authorised_lender']),
      cure_in_progress: Object.freeze(['active_monitoring','breach_under_review']),
      waived_by_authorised_lender: Object.freeze(['closed']),
      closed: Object.freeze([])
    }),
    mitigation: Object.freeze({
      open: Object.freeze(['in_progress','overdue']),
      in_progress: Object.freeze(['implemented_pending_verification','overdue']),
      implemented_pending_verification: Object.freeze(['verified_closed','in_progress','overdue']),
      overdue: Object.freeze(['in_progress','implemented_pending_verification']),
      verified_closed: Object.freeze([])
    }),
    alert: Object.freeze({
      open: Object.freeze(['under_review','escalated']),
      under_review: Object.freeze(['open','escalated','resolved']),
      escalated: Object.freeze(['under_review','resolved']),
      resolved: Object.freeze(['closed_no_action']),
      closed_no_action: Object.freeze([])
    })
  });
  function createControlTransition(input) {
    recordObject(input, 'Control transition');
    const type = oneOf(input.controlType, ['covenant','mitigation','alert'], 'Control type');
    const fromStatus = required(input.fromStatus, 'Previous control status');
    const toStatus = required(input.toStatus, 'Next control status');
    const allowed = CONTROL_TRANSITIONS[type][fromStatus];
    if (!allowed || !allowed.includes(toStatus)) throw new TypeError('Control status transition is not permitted.');
    const actor = required(input.actor, 'Transition actor');
    const actorRole = oneOf(input.actorRole, ['credit_risk_reviewer','independent_verifier','authorised_lender_representative','management_owner'], 'Transition actor role');
    const evidenceReference = required(input.evidenceReference, 'Transition evidence reference');
    const reason = required(input.reason, 'Transition reason');
    const transitionedAt = timestamp(input.transitionedAt, 'Transition timestamp');
    const lenderOnly = (type === 'covenant' && ['approved_pending_execution','active_monitoring','waived_by_authorised_lender','closed'].includes(toStatus)) ||
      (type === 'alert' && toStatus === 'closed_no_action');
    if (lenderOnly && actorRole !== 'authorised_lender_representative') throw new TypeError('This transition requires an authorised lender representative.');
    if (type === 'mitigation' && toStatus === 'verified_closed' && !['credit_risk_reviewer','independent_verifier'].includes(actorRole)) {
      throw new TypeError('Verified mitigation closure requires an authorised reviewer.');
    }
    if (type === 'covenant' && ['breach_under_review','cure_in_progress'].includes(toStatus) && !['credit_risk_reviewer','authorised_lender_representative'].includes(actorRole)) {
      throw new TypeError('Covenant breach and cure transitions require Credit & Risk or lender authority.');
    }
    if (type === 'alert' && ['under_review','escalated','resolved'].includes(toStatus) && !['credit_risk_reviewer','independent_verifier','authorised_lender_representative'].includes(actorRole)) {
      throw new TypeError('Monitoring alert review requires an authorised reviewer.');
    }
    return Object.freeze({
      schemaVersion: VERSION, controlType: type, fromStatus, toStatus,
      actor, actorRole, evidenceReference, reason, transitionedAt,
      automatedDecision: false,
      note: 'This is an auditable proposed transition record; an authorised human workflow must apply and retain it.'
    });
  }
  function createCovenant(input) {
    recordObject(input, 'Covenant');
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
      createdAt: timestamp(input.createdAt, 'Covenant creation timestamp'),
      createdBy: required(input.createdBy, 'Covenant creator')
    });
  }
  function createPreDrawdownCondition(input) {
    recordObject(input, 'Pre-drawdown condition');
    const result = Object.freeze({
      schemaVersion: VERSION,
      id: required(input.id, 'Condition identifier'),
      facilityReference: required(input.facilityReference, 'Facility reference'),
      description: required(input.description, 'Condition description'),
      rationale: required(input.rationale, 'Condition rationale'),
      evidenceRequired: required(input.evidenceRequired, 'Required evidence'),
      verificationProcedure: required(input.verificationProcedure, 'Verification procedure'),
      verificationOwner: required(input.verificationOwner, 'Verification owner'),
      dueDate: input.dueDate == null ? null : date(input.dueDate, 'Condition due date'),
      status: oneOf(input.status === undefined ? 'unverified' : input.status, CONDITION_STATES, 'Condition status'),
      evidenceReference: optional(input.evidenceReference),
      verifiedBy: optional(input.verifiedBy),
      verifiedByRole: optional(input.verifiedByRole),
      verifiedAt: input.verifiedAt == null ? null : timestamp(input.verifiedAt, 'Condition verification timestamp'),
      waiverAuthority: 'authorised_lender_only',
      auditNote: optional(input.auditNote)
    });
    if (result.status === 'verified' && (!result.evidenceReference || !result.verifiedBy || !result.verifiedAt || !['credit_risk_reviewer','independent_verifier'].includes(result.verifiedByRole))) throw new TypeError('A verified pre-drawdown condition requires evidence, an authorised reviewer role, reviewer identity and timestamp.');
    if (result.status === 'waived_by_authorised_lender' && (!result.evidenceReference || !result.verifiedBy || result.verifiedByRole !== 'authorised_lender_representative' || !result.verifiedAt || !result.auditNote)) throw new TypeError('A lender-waived pre-drawdown condition requires authority evidence, an authorised lender representative, timestamp and audit note.');
    if (result.verifiedAt) timestamp(result.verifiedAt, 'Condition verification timestamp');
    return result;
  }
  function createMonitoringEvent(input) {
    recordObject(input, 'Monitoring event');
    const value = input.observedValue;
    if (value === undefined || value === null || (typeof value === 'string' && !value.trim())) throw new TypeError('Observed value must be explicitly supplied; missing is not zero.');
    if (typeof value === 'number' && !Number.isFinite(value)) throw new TypeError('Observed numeric value must be finite.');
    if (typeof value !== 'number' && typeof value !== 'string') throw new TypeError('Observed value must be a finite number or text.');
    const linkedRiskIds = input.linkedRiskIds === undefined ? [] : input.linkedRiskIds;
    if (!Array.isArray(linkedRiskIds)) throw new TypeError('Linked risk identifiers must be an array.');
    const result = Object.freeze({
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
      linkedRiskIds: Object.freeze(linkedRiskIds.map((x,i)=>required(x,'Linked risk '+(i+1)))),
      alertState: oneOf(input.alertState === undefined ? 'open' : input.alertState, ALERT_STATES, 'Alert state'),
      escalationOwner: required(input.escalationOwner, 'Escalation owner'),
      actionRequired: required(input.actionRequired, 'Required action'),
      reviewedBy: optional(input.reviewedBy),
      reviewedAt: input.reviewedAt == null ? null : timestamp(input.reviewedAt, 'Monitoring review timestamp'),
      resolutionNote: optional(input.resolutionNote)
    });
    if (new Set(result.linkedRiskIds).size !== result.linkedRiskIds.length) throw new TypeError('Linked risk identifiers must be unique.');
    if (result.reviewedAt && !result.reviewedBy) throw new TypeError('A reviewed monitoring event requires a reviewer identifier.');
    if (['resolved','closed_no_action'].includes(result.alertState) && (!result.reviewedBy || !result.reviewedAt || !result.resolutionNote)) throw new TypeError('A resolved or closed monitoring alert requires reviewer, timestamp and resolution note.');
    return result;
  }
  function createMitigationAction(input) {
    recordObject(input, 'Mitigation action');
    const result = Object.freeze({
      schemaVersion: VERSION,
      id: required(input.id, 'Mitigation identifier'),
      linkedRiskId: required(input.linkedRiskId, 'Linked risk identifier'),
      action: required(input.action, 'Mitigation action'),
      owner: required(input.owner, 'Mitigation owner'),
      dueDate: date(input.dueDate, 'Mitigation due date'),
      status: oneOf(input.status === undefined ? 'open' : input.status, MITIGATION_STATES, 'Mitigation status'),
      completionEvidence: optional(input.completionEvidence),
      verifiedBy: optional(input.verifiedBy),
      verifiedAt: input.verifiedAt == null ? null : timestamp(input.verifiedAt, 'Mitigation verification timestamp'),
      closureNote: optional(input.closureNote)
    });
    if (result.status === 'verified_closed' && (!result.completionEvidence || !result.verifiedBy || !result.verifiedAt)) throw new TypeError('A verified mitigation closure requires completion evidence, reviewer and timestamp.');
    return result;
  }
  return Object.freeze({ VERSION, COVENANT_CATEGORIES, CONDITION_STATES, MITIGATION_STATES, ALERT_STATES, CONTROL_TRANSITIONS, createControlTransition, createCovenant, createPreDrawdownCondition, createMonitoringEvent, createMitigationAction });
});
