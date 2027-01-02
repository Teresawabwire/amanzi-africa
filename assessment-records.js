(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AmanziAssessmentRecords = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = '1.0.0';
  const SOURCE_TYPES = Object.freeze(['audited_financial_statements','management_accounts','bank_verified_transaction','client_declared','analyst_adjustment','analyst_estimate','forecast_or_projection','extracted_unverified','ai_generated_observation','other']);
  const VERIFICATION = Object.freeze(['unverified','management_declared','analyst_estimated','independently_verified']);
  const REVIEW_STATES = Object.freeze(['not_reviewed','reviewed','queried','accepted','rejected']);
  function recordObject(value, field, optional = false) {
    if (optional && (value === undefined || value === null)) return {};
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      throw new TypeError(field + ' must be an object.');
    }
    return value;
  }
  function requiredText(value, field) {
    if (typeof value !== 'string' || !value.trim()) throw new TypeError(field + ' is required.');
    return value.trim();
  }
  function optionalText(value, field = 'Optional text') {
    if (value === undefined || value === null || value === '') return null;
    if (typeof value !== 'string') throw new TypeError(field + ' must be text when supplied.');
    const trimmed = value.trim();
    return trimmed || null;
  }
  function date(value, field) {
    const v = requiredText(value, field);
    const match = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.exec(v);
    if (!match) throw new TypeError(field + ' must be a valid ISO date (YYYY-MM-DD).');
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const parsed = new Date(0);
    parsed.setUTCHours(0, 0, 0, 0);
    parsed.setUTCFullYear(year, month - 1, day);
    if (parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1 || parsed.getUTCDate() !== day) {
      throw new TypeError(field + ' must be a valid calendar date.');
    }
    return v;
  }
  function timestamp(value, field) {
    const v = requiredText(value, field);
    const match = /^([0-9]{4}-[0-9]{2}-[0-9]{2})T([0-9]{2}):([0-9]{2}):([0-9]{2})(?:\.([0-9]{1,9}))?(Z|[+-][0-9]{2}:[0-9]{2})$/.exec(v);
    if (!match) throw new TypeError(field + ' must be an ISO 8601 timestamp with an explicit timezone.');
    date(match[1], field + ' date');
    const hour = Number(match[2]), minute = Number(match[3]), second = Number(match[4]);
    if (hour > 23 || minute > 59 || second > 59) throw new TypeError(field + ' contains an invalid time.');
    if (match[6] !== 'Z') {
      const offsetHour = Number(match[6].slice(1, 3));
      const offsetMinute = Number(match[6].slice(4, 6));
      if (offsetHour > 14 || offsetMinute > 59 || (offsetHour === 14 && offsetMinute !== 0)) {
        throw new TypeError(field + ' contains an invalid timezone offset.');
      }
    }
    if (!Number.isFinite(Date.parse(v))) throw new TypeError(field + ' must be a valid ISO 8601 timestamp.');
    return v;
  }
  function amount(value, field) {
    if (value === null || value === undefined || (typeof value === 'string' && value.trim() === '') || typeof value === 'boolean') {
      throw new TypeError(field + ' is required; missing values must remain missing, not be entered as zero.');
    }
    if (typeof value !== 'number' && typeof value !== 'string') {
      throw new TypeError(field + ' must be supplied as a number or numeric text.');
    }
    const n = Number(value);
    if (!Number.isFinite(n)) throw new TypeError(field + ' must be a finite number.');
    return n;
  }
  function oneOf(value, choices, field) {
    if (!choices.includes(value)) throw new TypeError(field + ' must be one of: ' + choices.join(', ') + '.');
    return value;
  }
  function arrayOrEmpty(value, field) {
    if (value === undefined || value === null) return [];
    if (!Array.isArray(value)) throw new TypeError(field + ' must be an array when supplied.');
    return value;
  }
  function assertUniqueIds(items, field) {
    if (!Array.isArray(items)) throw new TypeError(field + ' must be an array.');
    const ids = items.map((item, index) => {
      recordObject(item, field + ' ' + (index + 1));
      return requiredText(item.id, field + ' ' + (index + 1) + ' identifier');
    });
    if (new Set(ids).size !== ids.length) throw new TypeError(field + ' identifiers must be unique within an assessment case.');
    return ids;
  }
  function createFinancialInputRecord(input) {
    recordObject(input, 'Financial input record');
    const periodStart = date(input.periodStart, 'Period start');
    const periodEnd = date(input.periodEnd, 'Period end');
    if (periodEnd < periodStart) throw new RangeError('Period end cannot precede period start.');
    const sourceType = oneOf(input.sourceType, SOURCE_TYPES, 'Source type');
    const verificationStatus = oneOf(input.verificationStatus, VERIFICATION, 'Verification status');
    const reviewStatus = oneOf(input.reviewStatus === undefined ? 'not_reviewed' : input.reviewStatus, REVIEW_STATES, 'Review status');
    const source = recordObject(input.source, 'Source metadata', true);
    const reviewer = recordObject(input.reviewer, 'Reviewer metadata', true);
    let sourcePage = null;
    if (source.page !== undefined && source.page !== null) {
      if (typeof source.page !== 'number' && typeof source.page !== 'string') {
        throw new TypeError('Source page must be a positive whole number.');
      }
      if (typeof source.page === 'string' && !/^[0-9]+$/.test(source.page.trim())) {
        throw new TypeError('Source page must be a positive whole number.');
      }
      sourcePage = Number(source.page);
      if (!Number.isSafeInteger(sourcePage) || sourcePage < 1) {
        throw new TypeError('Source page must be a positive whole number.');
      }
    }
    const value = amount(input.value, 'Financial value');
    const currency = requiredText(input.currency, 'Currency').toUpperCase();
    if (!/^[A-Z]{3}$/.test(currency)) throw new TypeError('Currency must be a three-letter ISO currency code.');
    if (verificationStatus === 'independently_verified') {
      if (!optionalText(source.reference, 'Source reference')) throw new TypeError('Independently verified information requires a source reference.');
      if (!optionalText(reviewer.id, 'Reviewer identifier') || !reviewer.reviewedAt) throw new TypeError('Independently verified information requires reviewer identity and timestamp.');
      if (!['credit_risk_reviewer','independent_verifier'].includes(reviewer.role)) throw new TypeError('Independently verified information requires an authorised reviewer role.');
      if (reviewStatus === 'not_reviewed') throw new TypeError('Independently verified information must have a recorded human review status.');
    }
    if (reviewStatus !== 'not_reviewed' && !optionalText(reviewer.id, 'Reviewer identifier')) {
      throw new TypeError('A reviewer identifier is required when a review status is recorded.');
    }
    return Object.freeze({
      recordVersion: VERSION,
      metric: requiredText(input.metric, 'Metric name'),
      value, currency, unit: optionalText(input.unit),
      periodStart, periodEnd,
      sourceType, verificationStatus,
      source: Object.freeze({
        documentName: optionalText(source.documentName, 'Source document name'),
        reference: optionalText(source.reference),
        page: sourcePage,
        location: optionalText(source.location, 'Source location'),
        note: optionalText(source.note, 'Source note')
      }),
      adjustments: Object.freeze(arrayOrEmpty(input.adjustments, 'Financial adjustments').map((a, index) => {
        recordObject(a, 'Financial adjustment ' + (index + 1));
        return Object.freeze({
        reason: requiredText(a.reason, 'Adjustment ' + (index + 1) + ' reason'),
        originalValue: amount(a.originalValue, 'Adjustment original value'),
        adjustedValue: amount(a.adjustedValue, 'Adjustment revised value'),
        adjustedBy: requiredText(a.adjustedBy, 'Adjustment author'),
        adjustedAt: timestamp(a.adjustedAt, 'Adjustment timestamp')
      });
      })),
      review: Object.freeze({
        status: reviewStatus,
        reviewerId: optionalText(reviewer.id),
        reviewerRole: optionalText(reviewer.role, 'Reviewer role'),
        reviewedAt: reviewer.reviewedAt === undefined || reviewer.reviewedAt === null || reviewer.reviewedAt === '' ? null : timestamp(reviewer.reviewedAt, 'Review timestamp'),
        note: optionalText(reviewer.note)
      }),
      limitations: optionalText(input.limitations, 'Limitations'),
      capturedAt: timestamp(input.capturedAt, 'Capture timestamp'),
      methodologyVersion: requiredText(input.methodologyVersion, 'Methodology version')
    });
  }
  function createAssessmentCase(input) {
    recordObject(input, 'Assessment case');
    const caseId = requiredText(input.caseId, 'Case identifier');
    const assessmentDate = date(input.assessmentDate, 'Assessment date');
    const reportingCurrency = requiredText(input.reportingCurrency, 'Reporting currency').toUpperCase();
    if (!/^[A-Z]{3}$/.test(reportingCurrency)) throw new TypeError('Reporting currency must be a three-letter ISO currency code.');
    const financialInputs = arrayOrEmpty(input.financialRecords, 'Financial records');
    const riskInputs = arrayOrEmpty(input.riskRegister, 'Risk register');
    const covenantInputs = arrayOrEmpty(input.covenants, 'Covenant register');
    const conditionInputs = arrayOrEmpty(input.preDrawdownConditions, 'Pre-drawdown conditions');
    const ids = assertUniqueIds(financialInputs, 'Financial record');
    const riskIds = assertUniqueIds(riskInputs, 'Risk');
    const covenantIds = assertUniqueIds(covenantInputs, 'Covenant');
    const conditionIds = assertUniqueIds(conditionInputs, 'Pre-drawdown condition');
    const allIds = [...ids, ...riskIds, ...covenantIds, ...conditionIds];
    if (new Set(allIds).size !== allIds.length) throw new TypeError('Identifiers must be unique across all assessment registers.');
    const records = financialInputs.map(createFinancialInputRecord);
    const recordSet = records.map((r, index) => Object.freeze({ id: ids[index], ...r }));
    return Object.freeze({
      schemaVersion: VERSION,
      caseId,
      clientReference: requiredText(input.clientReference, 'Client reference'),
      assessmentDate,
      reportingCurrency,
      status: 'development_test_record',
      financialRecords: Object.freeze(recordSet),
      riskRegister: Object.freeze(riskInputs.map((r, index) => {
        const id = requiredText(r.id, 'Risk ' + (index + 1) + ' identifier');
        const linked = arrayOrEmpty(r.evidenceRecordIds, 'Risk evidence references').map(x => requiredText(x, 'Risk evidence record identifier'));
        if (new Set(linked).size !== linked.length) throw new TypeError('Risk ' + id + ' contains duplicate evidence record references.');
        linked.forEach(x => { if (!ids.includes(x)) throw new TypeError('Risk ' + id + ' references an unknown financial record: ' + x); });
        return Object.freeze({
          id, category: requiredText(r.category, 'Risk category'),
          description: requiredText(r.description, 'Risk description'),
          rootCause: optionalText(r.rootCause, 'Risk root cause'),
          evidenceRecordIds: Object.freeze(linked),
          likelihood: optionalText(r.likelihood, 'Risk likelihood'), impact: optionalText(r.impact, 'Risk impact'),
          inherentRating: optionalText(r.inherentRating, 'Risk inherent rating'),
          existingControls: optionalText(r.existingControls, 'Existing controls'),
          controlEffectiveness: optionalText(r.controlEffectiveness, 'Control effectiveness'),
          mitigation: optionalText(r.mitigation, 'Risk mitigation'),
          residualRating: optionalText(r.residualRating, 'Risk residual rating'),
          owner: optionalText(r.owner, 'Risk owner'), monitoringIndicator: optionalText(r.monitoringIndicator, 'Risk monitoring indicator'),
          escalationTrigger: optionalText(r.escalationTrigger, 'Risk escalation trigger'),
          origin: oneOf(r.origin === undefined ? 'analyst_observation' : r.origin, ['analyst_observation','ai_generated_observation','client_declared'], 'Risk origin'),
          humanReviewStatus: oneOf(r.humanReviewStatus === undefined ? 'not_reviewed' : r.humanReviewStatus, REVIEW_STATES, 'Risk human review status')
        });
      })),
      covenantRegister: Object.freeze(covenantInputs.map((c, index) => Object.freeze({
        id: requiredText(c.id, 'Covenant ' + (index + 1) + ' identifier'),
        category: requiredText(c.category, 'Covenant category'),
        rationale: requiredText(c.rationale, 'Covenant rationale'),
        measurement: requiredText(c.measurement, 'Covenant measurement'),
        threshold: optionalText(c.threshold, 'Covenant threshold'),
        evidence: optionalText(c.evidence, 'Covenant evidence'),
        testingFrequency: optionalText(c.testingFrequency, 'Covenant testing frequency'),
        reportingDeadline: optionalText(c.reportingDeadline, 'Covenant reporting deadline'),
        breachTrigger: optionalText(c.breachTrigger, 'Covenant breach trigger'),
        remedialProcess: optionalText(c.remedialProcess, 'Covenant remedial process'),
        approvalStatus: 'proposed_not_approved'
      }))),
      preDrawdownConditions: Object.freeze(conditionInputs.map((c, index) => Object.freeze({
        id: requiredText(c.id, 'Pre-drawdown condition ' + (index + 1) + ' identifier'),
        description: requiredText(c.description, 'Pre-drawdown condition description'),
        requiredEvidence: requiredText(c.requiredEvidence, 'Required evidence'),
        verificationOwner: optionalText(c.verificationOwner, 'Verification owner'),
        status: 'unverified'
      }))),
      audit: Object.freeze({
        createdBy: requiredText(input.createdBy, 'Case creator'),
        createdAt: timestamp(input.createdAt, 'Case creation timestamp'),
        methodologyClearance: 'conditional_development_testing_only',
        productionUseCleared: false
      })
    });
  }
  return Object.freeze({ VERSION, SOURCE_TYPES, VERIFICATION, REVIEW_STATES, createFinancialInputRecord, createAssessmentCase });
});
