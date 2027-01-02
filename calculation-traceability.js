(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AmanziCalculationTraceability = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  function object(value, field) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError(field + ' must be an object.');
    return value;
  }
  function text(value, field) {
    if (typeof value !== 'string' || !value.trim()) throw new TypeError(field + ' is required.');
    return value.trim();
  }
  function date(value, field) {
    const v = text(value, field);
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
    if (!m) throw new TypeError(field + ' must be an ISO calendar date.');
    const y=Number(m[1]), mo=Number(m[2]), d=Number(m[3]), dt=new Date(0);
    dt.setUTCHours(0,0,0,0); dt.setUTCFullYear(y,mo-1,d);
    if (dt.getUTCFullYear()!==y || dt.getUTCMonth()!==mo-1 || dt.getUTCDate()!==d) throw new TypeError(field + ' must be a valid calendar date.');
    return v;
  }
  function validateCalculationTraceability(input) {
    object(input, 'Traceability input');
    object(input.assessmentCase, 'Assessment case');
    if (!Array.isArray(input.assessmentCase.financialRecords)) throw new TypeError('Assessment financial records must be an array.');
    if (!Array.isArray(input.calculationLinks)) throw new TypeError('Calculation links must be an array.');
    const reportingCurrency=text(input.assessmentCase.reportingCurrency,'Reporting currency').toUpperCase();
    if (!/^[A-Z]{3}$/.test(reportingCurrency)) throw new TypeError('Reporting currency must be a three-letter code.');
    const records=new Map();
    for (const record of input.assessmentCase.financialRecords) {
      object(record,'Financial source record');
      const id=text(record.id,'Financial source record identifier');
      if (records.has(id)) throw new TypeError('Financial source record identifiers must be unique.');
      records.set(id,record);
    }
    const issues=[], linkedFields=new Set();
    for (const [index, raw] of input.calculationLinks.entries()) {
      object(raw,'Calculation link ' + (index+1));
      const field=text(raw.calculationField,'Calculation field');
      if (linkedFields.has(field)) throw new TypeError('Each calculation field must have exactly one traceability link: ' + field);
      linkedFields.add(field);
      const sourceId=text(raw.sourceRecordId,'Source record identifier for ' + field);
      const record=records.get(sourceId);
      if (!record) { issues.push({code:'SOURCE_RECORD_MISSING',field,sourceRecordId:sourceId,severity:'blocking'}); continue; }
      if (record.currency !== reportingCurrency) issues.push({code:'CURRENCY_MISMATCH',field,sourceRecordId:sourceId,expected:reportingCurrency,actual:record.currency,severity:'blocking'});
      if (raw.expectedValue !== undefined && record.value !== raw.expectedValue) issues.push({code:'SOURCE_VALUE_MISMATCH',field,sourceRecordId:sourceId,expected:raw.expectedValue,actual:record.value,severity:'blocking'});
      if (raw.periodStart !== undefined && date(raw.periodStart,'Calculation period start') !== record.periodStart) {
        issues.push({code:'PERIOD_START_MISMATCH',field,sourceRecordId:sourceId,expected:raw.periodStart,actual:record.periodStart,severity:'blocking'});
      }
      if (raw.periodEnd !== undefined && date(raw.periodEnd,'Calculation period end') !== record.periodEnd) {
        issues.push({code:'PERIOD_END_MISMATCH',field,sourceRecordId:sourceId,expected:raw.periodEnd,actual:record.periodEnd,severity:'blocking'});
      }
      if (!record.source || typeof record.source.reference !== 'string' || !record.source.reference.trim()) {
        issues.push({code:'SOURCE_REFERENCE_MISSING',field,sourceRecordId:sourceId,severity:'blocking'});
      }
      if (record.verificationStatus !== 'independently_verified') {
        issues.push({code:'SOURCE_NOT_INDEPENDENTLY_VERIFIED',field,sourceRecordId:sourceId,verificationStatus:record.verificationStatus,severity:'review'});
      }
    }
    const requiredFields=Array.isArray(input.requiredCalculationFields)?input.requiredCalculationFields:[];
    for (const fieldValue of requiredFields) {
      const field=text(fieldValue,'Required calculation field');
      if (!linkedFields.has(field)) issues.push({code:'CALCULATION_LINK_MISSING',field,severity:'blocking'});
    }
    const cfads=input.cfadsReconciliation;
    if (cfads !== undefined && cfads !== null) {
      object(cfads,'CFADS reconciliation');
      const openingId=text(cfads.startingOperatingCashFlowSourceRecordId,'CFADS operating cash flow source record identifier');
      const opening=records.get(openingId);
      if (!opening) issues.push({code:'CFADS_OPENING_SOURCE_MISSING',sourceRecordId:openingId,severity:'blocking'});
      else {
        if (opening.currency!==cfads.currency) issues.push({code:'CFADS_OPENING_CURRENCY_MISMATCH',sourceRecordId:openingId,severity:'blocking'});
        if (opening.periodStart!==cfads.periodStart || opening.periodEnd!==cfads.periodEnd) issues.push({code:'CFADS_OPENING_PERIOD_MISMATCH',sourceRecordId:openingId,severity:'blocking'});
        if (opening.value!==cfads.startingOperatingCashFlow) issues.push({code:'CFADS_OPENING_AMOUNT_CONFLICT',sourceRecordId:openingId,severity:'blocking'});
        if (opening.verificationStatus!=='independently_verified') issues.push({code:'CFADS_OPENING_NOT_INDEPENDENTLY_VERIFIED',sourceRecordId:openingId,verificationStatus:opening.verificationStatus,severity:'review'});
      }
      if (!Array.isArray(cfads.adjustments)) throw new TypeError('CFADS adjustments must be an array.');
      for (const adjustment of cfads.adjustments) {
        object(adjustment,'CFADS adjustment');
        const id=text(adjustment.sourceRecordId,'CFADS adjustment source record identifier');
        const record=records.get(id);
        if (!record) { issues.push({code:'CFADS_ADJUSTMENT_SOURCE_MISSING',adjustmentId:adjustment.id,sourceRecordId:id,severity:'blocking'}); continue; }
        if (record.currency!==cfads.currency) issues.push({code:'CFADS_ADJUSTMENT_CURRENCY_MISMATCH',adjustmentId:adjustment.id,sourceRecordId:id,severity:'blocking'});
        if (record.periodStart!==cfads.periodStart || record.periodEnd!==cfads.periodEnd) issues.push({code:'CFADS_ADJUSTMENT_PERIOD_MISMATCH',adjustmentId:adjustment.id,sourceRecordId:id,severity:'blocking'});
        if (!record.source || record.source.reference!==adjustment.sourceReference) issues.push({code:'CFADS_ADJUSTMENT_REFERENCE_CONFLICT',adjustmentId:adjustment.id,sourceRecordId:id,severity:'blocking'});
        if (record.value!==adjustment.amount) issues.push({code:'CFADS_ADJUSTMENT_AMOUNT_CONFLICT',adjustmentId:adjustment.id,sourceRecordId:id,severity:'blocking'});
        if (record.verificationStatus!=='independently_verified') issues.push({code:'CFADS_ADJUSTMENT_NOT_INDEPENDENTLY_VERIFIED',adjustmentId:adjustment.id,sourceRecordId:id,verificationStatus:record.verificationStatus,severity:'review'});
      }
    }
    const blocking=issues.filter(x=>x.severity==='blocking').length;
    const review=issues.filter(x=>x.severity==='review').length;
    return Object.freeze({
      status:blocking?'incomplete_or_conflicted':review?'linked_pending_independent_verification':'traceable_subject_to_human_review',
      linkedCalculationFields:linkedFields.size,
      requiredCalculationFields:requiredFields.length,
      blockingIssueCount:blocking,
      reviewIssueCount:review,
      issues:Object.freeze(issues.map(x=>Object.freeze(x))),
      limitations:Object.freeze([
        'A source link proves traceability metadata only; it does not prove source authenticity or correctness.',
        'Period and currency matching do not establish accounting-policy comparability.',
        'Independent verification status must be supported by reviewer workpapers outside this validator.',
        'No credit decision or production-use clearance is generated.'
      ])
    });
  }
  return Object.freeze({validateCalculationTraceability});
});
