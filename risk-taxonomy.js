(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AmanziRiskTaxonomy = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = '1.0.0';
  const CATEGORIES = Object.freeze([
    'financial_liquidity','cash_flow_repayment','operational_management','governance_ownership',
    'market_customer_concentration','industry_agricultural_value_chain','transaction_counterparty',
    'collateral_security','legal_regulatory','environmental_social','foreign_exchange','fraud_financial_integrity'
  ]);
  const SCALE = Object.freeze({
    1: 'Rare',
    2: 'Unlikely',
    3: 'Possible',
    4: 'Likely',
    5: 'Almost certain'
  });
  const IMPACT = Object.freeze({
    1: 'Insignificant',
    2: 'Minor',
    3: 'Moderate',
    4: 'Major',
    5: 'Severe'
  });
  const CONTROL_EFFECTIVENESS = Object.freeze(['not_assessed','ineffective','partially_effective','effective','highly_effective']);
  const ORIGINS = Object.freeze(['analyst_observation','ai_generated_observation','client_declared','independently_verified_finding']);
  const REVIEW = Object.freeze(['not_reviewed','reviewed','queried','accepted','rejected']);
  const ESCALATION = Object.freeze(['not_set','monitor','analyst_review','credit_risk_review','urgent_escalation']);
  function recordObject(v, field) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) throw new TypeError(field + ' must be an object.');
    return v;
  }
  function text(v, field) {
    if (typeof v !== 'string' || !v.trim()) throw new TypeError(field + ' is required.');
    return v.trim();
  }
  function choice(v, list, field) {
    if (!list.includes(v)) throw new TypeError(field + ' must be one of: ' + list.join(', '));
    return v;
  }
  function isoDate(v, field) {
    const s = text(v, field);
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (!m) throw new TypeError(field + ' must be YYYY-MM-DD.');
    const d = new Date(0); d.setUTCHours(0,0,0,0); d.setUTCFullYear(Number(m[1]), Number(m[2])-1, Number(m[3]));
    if (d.getUTCFullYear() !== Number(m[1]) || d.getUTCMonth() !== Number(m[2])-1 || d.getUTCDate() !== Number(m[3])) throw new TypeError(field + ' must be a valid calendar date.');
    return s;
  }
  function isoTimestamp(v, field) {
    const s = text(v, field);
    const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\\.\d{1,9})?(Z|[+-]\d{2}:\d{2})$/.exec(s);
    if (!m) throw new TypeError(field + ' must be an ISO 8601 timestamp with timezone.');
    isoDate(m[1], field + ' date');
    const h=Number(m[2]), min=Number(m[3]), sec=Number(m[4]);
    if (h>23 || min>59 || sec>59) throw new TypeError(field + ' contains an invalid time.');
    if (m[5] !== 'Z') { const oh=Number(m[5].slice(1,3)), om=Number(m[5].slice(4,6)); if(oh>14 || om>59 || (oh===14 && om!==0)) throw new TypeError(field + ' contains an invalid timezone offset.'); }
    if (!Number.isFinite(Date.parse(s))) throw new TypeError(field + ' must be a valid timestamp.');
    return s;
  }
  function level(v, field) {
    if (typeof v !== 'number' && typeof v !== 'string') throw new TypeError(field + ' must be a numeric level from 1 to 5.');
    if (typeof v === 'string' && !/^[1-5]$/.test(v.trim())) throw new TypeError(field + ' must be an integer from 1 to 5.');
    const n = Number(v);
    if (!Number.isInteger(n) || n < 1 || n > 5) throw new TypeError(field + ' must be an integer from 1 to 5.');
    return n;
  }
  function createRiskRecord(input) {
    recordObject(input, 'Risk record');
    const inherentInput = recordObject(input.inherent, 'Inherent risk');
    const residualInput = recordObject(input.residual, 'Residual risk');
    const evidenceInput = input.evidence === undefined ? [] : input.evidence;
    const controlsInput = input.controls === undefined ? [] : input.controls;
    const mitigationsInput = input.proposedMitigations === undefined ? [] : input.proposedMitigations;
    if (!Array.isArray(evidenceInput) || !Array.isArray(controlsInput) || !Array.isArray(mitigationsInput)) throw new TypeError('Risk evidence, controls and proposed mitigations must be arrays.');
    const evidence = evidenceInput.map((e, i) => {
      recordObject(e, 'Evidence ' + (i + 1));
      const verificationStatus = choice(e.verificationStatus, ['unverified','management_declared','analyst_estimated','independently_verified'], 'Evidence verification status');
      const reviewerId = e.reviewerId == null ? null : text(e.reviewerId, 'Evidence reviewer identifier');
      const reviewerRole = e.reviewerRole == null ? null : text(e.reviewerRole, 'Evidence reviewer role');
      const reviewedAt = e.reviewedAt == null ? null : isoTimestamp(e.reviewedAt, 'Evidence review timestamp');
      if (verificationStatus === 'independently_verified' && (!reviewerId || !reviewedAt || !['credit_risk_reviewer','independent_verifier'].includes(reviewerRole))) {
        throw new TypeError('Independently verified risk evidence requires an authorised reviewer, role and timestamp.');
      }
      return Object.freeze({
        reference: text(e.reference, 'Evidence ' + (i + 1) + ' reference'),
        description: text(e.description, 'Evidence ' + (i + 1) + ' description'),
        verificationStatus, reviewerId, reviewerRole, reviewedAt
      });
    });
    if (!evidence.length) throw new TypeError('At least one supporting evidence item is required; missing evidence cannot imply low risk.');
    const controlRecords = controlsInput.map((c,i) => {
      recordObject(c, 'Control ' + (i + 1));
      const evidenceReference = c.evidenceReference == null ? null : text(c.evidenceReference, 'Control evidence reference');
      if (evidenceReference && !evidence.some(e => e.reference === evidenceReference)) throw new TypeError('Control evidence reference must match a supplied risk evidence reference.');
      return Object.freeze({ description:text(c.description,'Control ' + (i+1) + ' description'), owner:text(c.owner,'Control owner'), effectiveness:choice(c.effectiveness,CONTROL_EFFECTIVENESS,'Control effectiveness'), evidenceReference });
    });
    const inherent = Object.freeze({ likelihood: level(inherentInput.likelihood, 'Inherent likelihood'), impact: level(inherentInput.impact, 'Inherent impact'), rating: inherentInput.rating == null ? null : text(input.inherent.rating, 'Inherent rating') });
    const residual = Object.freeze({ likelihood: level(residualInput.likelihood, 'Residual likelihood'), impact: level(residualInput.impact, 'Residual impact'), rating: residualInput.rating == null ? null : text(input.residual.rating, 'Residual rating') });
    const reviewerId = input.reviewerId == null ? null : text(input.reviewerId, 'Reviewer identifier');
    const reviewerRole = input.reviewerRole == null ? null : text(input.reviewerRole, 'Reviewer role');
    const reviewedAt = input.reviewedAt == null ? null : isoTimestamp(input.reviewedAt, 'Review timestamp');
    const reviewStatus = choice(input.humanReviewStatus === undefined ? 'not_reviewed' : input.humanReviewStatus, REVIEW, 'Human review status');
    if (reviewStatus !== 'not_reviewed' && (!reviewerId || !reviewedAt || !['credit_risk_reviewer','independent_verifier'].includes(reviewerRole))) throw new TypeError('A reviewed risk requires authorised reviewer identity, role and timestamp.');
    return Object.freeze({
      schemaVersion: VERSION,
      id: text(input.id, 'Risk identifier'),
      category: choice(input.category, CATEGORIES, 'Risk category'),
      description: text(input.description, 'Risk description'),
      rootCause: text(input.rootCause, 'Risk root cause'),
      evidence: Object.freeze(evidence),
      inherent,
      controls: Object.freeze(controlRecords),
      proposedMitigations: Object.freeze(mitigationsInput.map((m, i) => {
        recordObject(m, 'Mitigation ' + (i + 1));
        return Object.freeze({
        action: text(m.action, 'Mitigation ' + (i + 1) + ' action'),
        owner: text(m.owner, 'Mitigation owner'),
        dueDate: m.dueDate == null ? null : isoDate(m.dueDate, 'Mitigation due date'),
        status: choice(m.status === undefined ? 'proposed' : m.status, ['proposed','in_progress','implemented','verified'], 'Mitigation status')
      });
      })),
      residual,
      riskOwner: text(input.riskOwner, 'Risk owner'),
      monitoringIndicator: text(input.monitoringIndicator, 'Monitoring indicator'),
      escalationTrigger: text(input.escalationTrigger, 'Escalation trigger'),
      escalationLevel: choice(input.escalationLevel === undefined ? 'not_set' : input.escalationLevel, ESCALATION, 'Escalation level'),
      origin: choice(input.origin, ORIGINS, 'Risk origin'),
      humanReviewStatus: reviewStatus,
      reviewerId,
      reviewerRole,
      reviewedAt,
      ratingCalibrationStatus: 'not_calibrated_no_automatic_rating',
      methodologyVersion: text(input.methodologyVersion, 'Methodology version')
    });
  }
  return Object.freeze({ VERSION, CATEGORIES, SCALE, IMPACT, CONTROL_EFFECTIVENESS, createRiskRecord });
});
