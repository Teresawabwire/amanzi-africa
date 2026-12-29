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
  function requiredText(value, field) {
    if (typeof value !== 'string' || !value.trim()) throw new TypeError(field + ' is required.');
    return value.trim();
  }
  function optionalText(value) {
    return value === undefined || value === null || value === '' ? null : String(value).trim();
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
  function amount(value, field) {
    if (value === null || value === undefined || (typeof value === 'string' && value.trim() === '') || typeof value === 'boolean') {
      throw new TypeError(field + ' is required; missing values must remain missing, not be entered as zero.');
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
    const ids = items.map((item, index) => requiredText(item && item.id, field + ' ' + (index + 1) + ' identifier'));
    if (new Set(ids).size !== ids.length) throw new TypeError(field + ' identifiers must be unique within an assessment case.');
    return ids;
  }
  function createFinancialInputRecord(input) {
    if (!input || typeof input !== 'object') throw new TypeError('Financial input record is required.');
    const periodStart = date(input.periodStart, 'Period start');
    const periodEnd = date(input.periodEnd, 'Period end');
    if (periodEnd < periodStart) throw new RangeError('Period end cannot precede period start.');
    const sourceType = oneOf(input.sourceType, SOURCE_TYPES, 'Source type');
    const verificationStatus = oneOf(input.verificationStatus, VERIFICATION, 'Verification status');
    const reviewStatus = oneOf(input.reviewStatus || 'not_reviewed', REVIEW_STATES, 'Review status');
    const source = input.source || {};
    const reviewer = input.reviewer || {};
    let sourcePage = null;
    if (source.page !== undefined && source.page !== null) {
      sourcePage = Number(source.page);
      if (!Number.isSafeInteger(sourcePage) || sourcePage < 1) {
        throw new TypeError('Source page must be a positive whole number.');
      }
    }
    const value = amount(input.value, 'Financial value');
    const currency = requiredText(input.currency, 'Currency').toUpperCase();
    if (!/^[A-Z]{3}$/.test(currency)) throw new TypeError('Currency must be a three-letter ISO currency code.');
    if (verificationStatus === 'independently_verified' && !optionalText(source.reference)) {
      throw new TypeError('Independently verified information requires a source reference.');
    }
    if (reviewStatus !== 'not_reviewed' && !optionalText(reviewer.id)) {
      throw new TypeError('A reviewer identifier is required when a review status is recorded.');
    }
    return Object.freeze({
      recordVersion: VERSION,
      metric: requiredText(input.metric, 'Metric name'),
      value, currency, unit: optionalText(input.unit),
      periodStart, periodEnd,
      sourceType, verificationStatus,
      source: Object.freeze({
        documentName: optionalText(source.documentName),
        reference: optionalText(source.reference),
        page: sourcePage,
        location: optionalText(source.location),
        note: optionalText(source.note)
      }),
      adjustments: Object.freeze(arrayOrEmpty(input.adjustments, 'Financial adjustments').map((a, index) => Object.freeze({
        reason: requiredText(a.reason, 'Adjustment ' + (index + 1) + ' reason'),
        originalValue: amount(a.originalValue, 'Adjustment original value'),
        adjustedValue: amount(a.adjustedValue, 'Adjustment revised value'),
        adjustedBy: requiredText(a.adjustedBy, 'Adjustment author'),
        adjustedAt: requiredText(a.adjustedAt, 'Adjustment timestamp')
      }))),
      review: Object.freeze({
        status: reviewStatus,
        reviewerId: optionalText(reviewer.id),
        reviewedAt: optionalText(reviewer.reviewedAt),
        note: optionalText(reviewer.note)
      }),
      limitations: optionalText(input.limitations),
      capturedAt: requiredText(input.capturedAt, 'Capture timestamp'),
      methodologyVersion: requiredText(input.methodologyVersion, 'Methodology version')
    });
  }
  function createAssessmentCase(input) {
    if (!input || typeof input !== 'object') throw new TypeError('Assessment case details are required.');
    const caseId = requiredText(input.caseId, 'Case identifier');
    const assessmentDate = date(input.assessmentDate, 'Assessment date');
    const reportingCurrency = requiredText(input.reportingCurrency, 'Reporting currency').toUpperCase();
    if (!/^[A-Z]{3}$/.test(reportingCurrency)) throw new TypeError('Reporting currency must be a three-letter ISO currency code.');
    const financialInputs = arrayOrEmpty(input.financialRecords, 'Financial records');
    const riskInputs = arrayOrEmpty(input.riskRegister, 'Risk register');
    const covenantInputs = arrayOrEmpty(input.covenants, 'Covenant register');
    const conditionInputs = arrayOrEmpty(input.preDrawdownConditions, 'Pre-drawdown conditions');
    const ids = assertUniqueIds(financialInputs, 'Financial record');
    assertUniqueIds(riskInputs, 'Risk');
    assertUniqueIds(covenantInputs, 'Covenant');
    assertUniqueIds(conditionInputs, 'Pre-drawdown condition');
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
          rootCause: optionalText(r.rootCause),
          evidenceRecordIds: Object.freeze(linked),
          likelihood: optionalText(r.likelihood), impact: optionalText(r.impact),
          inherentRating: optionalText(r.inherentRating),
          existingControls: optionalText(r.existingControls),
          controlEffectiveness: optionalText(r.controlEffectiveness),
          mitigation: optionalText(r.mitigation),
          residualRating: optionalText(r.residualRating),
          owner: optionalText(r.owner), monitoringIndicator: optionalText(r.monitoringIndicator),
          escalationTrigger: optionalText(r.escalationTrigger),
          origin: oneOf(r.origin || 'analyst_observation', ['analyst_observation','ai_generated_observation','client_declared'], 'Risk origin'),
          humanReviewStatus: oneOf(r.humanReviewStatus || 'not_reviewed', REVIEW_STATES, 'Risk human review status')
        });
      })),
      covenantRegister: Object.freeze(covenantInputs.map((c, index) => Object.freeze({
        id: requiredText(c.id, 'Covenant ' + (index + 1) + ' identifier'),
        category: requiredText(c.category, 'Covenant category'),
        rationale: requiredText(c.rationale, 'Covenant rationale'),
        measurement: requiredText(c.measurement, 'Covenant measurement'),
        threshold: optionalText(c.threshold),
        evidence: optionalText(c.evidence),
        testingFrequency: optionalText(c.testingFrequency),
        reportingDeadline: optionalText(c.reportingDeadline),
        breachTrigger: optionalText(c.breachTrigger),
        remedialProcess: optionalText(c.remedialProcess),
        approvalStatus: 'proposed_not_approved'
      }))),
      preDrawdownConditions: Object.freeze(conditionInputs.map((c, index) => Object.freeze({
        id: requiredText(c.id, 'Pre-drawdown condition ' + (index + 1) + ' identifier'),
        description: requiredText(c.description, 'Pre-drawdown condition description'),
        requiredEvidence: requiredText(c.requiredEvidence, 'Required evidence'),
        verificationOwner: optionalText(c.verificationOwner),
        status: 'unverified'
      }))),
      audit: Object.freeze({
        createdBy: requiredText(input.createdBy, 'Case creator'),
        createdAt: requiredText(input.createdAt, 'Case creation timestamp'),
        methodologyClearance: 'conditional_development_testing_only',
        productionUseCleared: false
      })
    });
  }
  return Object.freeze({ VERSION, SOURCE_TYPES, VERIFICATION, REVIEW_STATES, createFinancialInputRecord, createAssessmentCase });
});
