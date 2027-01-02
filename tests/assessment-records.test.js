const test = require('node:test');
const assert = require('node:assert/strict');
const { createFinancialInputRecord, createAssessmentCase } = require('../assessment-records.js');

function record(overrides = {}) {
  return {
    id: 'fin-001', metric: 'Revenue', value: 1250000, currency: 'KES',
    periodStart: '2025-01-01', periodEnd: '2025-12-31',
    sourceType: 'management_accounts', verificationStatus: 'management_declared',
    source: { documentName: 'Management accounts FY2025', page: 3 },
    capturedAt: '2026-12-29T12:00:00Z', methodologyVersion: '1.0.0',
    ...overrides
  };
}

test('records provenance, period, currency and verification without promoting status', () => {
  const result = createFinancialInputRecord(record());
  assert.equal(result.value, 1250000);
  assert.equal(result.verificationStatus, 'management_declared');
  assert.equal(result.source.page, 3);
  assert.equal(result.review.status, 'not_reviewed');
});

test('missing values are rejected rather than silently converted to zero', () => {
  assert.throws(() => createFinancialInputRecord(record({ value: undefined })), /must remain missing/);
});

test('independently verified records require a source reference', () => {
  assert.throws(() => createFinancialInputRecord(record({ verificationStatus: 'independently_verified' })), /source reference/);
});

test('reviewed records require a human reviewer identifier', () => {
  assert.throws(() => createFinancialInputRecord(record({ reviewStatus: 'accepted' })), /reviewer identifier/);
});

test('invalid periods and currencies are rejected', () => {
  assert.throws(() => createFinancialInputRecord(record({ periodStart: '2026-01-01', periodEnd: '2025-12-31' })), /cannot precede/);
  assert.throws(() => createFinancialInputRecord(record({ currency: 'KESX' })), /three-letter/);
});

test('assessment case links risks to known evidence and keeps AI observations reviewable', () => {
  const result = createAssessmentCase({
    caseId: 'CASE-TEST-001', clientReference: 'SYNTHETIC-CLIENT-01',
    assessmentDate: '2026-12-29', reportingCurrency: 'KES',
    financialRecords: [record()],
    riskRegister: [{
      id: 'R-01', category: 'liquidity', description: 'Receivable concentration',
      evidenceRecordIds: ['fin-001'], origin: 'ai_generated_observation'
    }],
    covenants: [{ id: 'C-01', category: 'reporting', rationale: 'Maintain timely reporting', measurement: 'Monthly management accounts' }],
    preDrawdownConditions: [{ id: 'P-01', description: 'Verify buyer contract', requiredEvidence: 'Executed buyer contract' }],
    createdBy: 'synthetic-test', createdAt: '2026-12-29T12:00:00Z'
  });
  assert.equal(result.riskRegister[0].humanReviewStatus, 'not_reviewed');
  assert.equal(result.covenantRegister[0].approvalStatus, 'proposed_not_approved');
  assert.equal(result.preDrawdownConditions[0].status, 'unverified');
  assert.equal(result.audit.productionUseCleared, false);
});

test('assessment case rejects references to unknown evidence', () => {
  assert.throws(() => createAssessmentCase({
    caseId: 'CASE-TEST-002', clientReference: 'SYNTHETIC-CLIENT-02',
    assessmentDate: '2026-12-29', reportingCurrency: 'KES',
    financialRecords: [record()],
    riskRegister: [{ id: 'R-02', category: 'credit', description: 'Unsupported risk', evidenceRecordIds: ['missing-id'] }],
    createdBy: 'synthetic-test', createdAt: '2026-12-29T12:00:00Z'
  }), /unknown financial record/);
});

test('rejects impossible calendar dates instead of normalising them', () => {
  assert.throws(() => createFinancialInputRecord(record({ periodStart: '2026-02-31' })), /valid calendar date/);
  assert.throws(() => createAssessmentCase({
    caseId: 'CASE-INVALID-DATE', clientReference: 'SYNTHETIC-CLIENT-03',
    assessmentDate: '2026-02-31', reportingCurrency: 'KES',
    financialRecords: [], createdBy: 'synthetic-test', createdAt: '2026-12-29T12:00:00Z'
  }), /valid calendar date/);
});

test('rejects invalid source page references', () => {
  assert.throws(() => createFinancialInputRecord(record({ source: { page: 0 } })), /positive whole number/);
  assert.throws(() => createFinancialInputRecord(record({ source: { page: 'not-a-page' } })), /positive whole number/);
  assert.throws(() => createFinancialInputRecord(record({ source: { page: 1.5 } })), /positive whole number/);
});

test('requires a three-letter reporting currency for assessment cases', () => {
  assert.throws(() => createAssessmentCase({
    caseId: 'CASE-BAD-CURRENCY', clientReference: 'SYNTHETIC-CLIENT-04',
    assessmentDate: '2026-12-29', reportingCurrency: 'KESX',
    financialRecords: [], createdBy: 'synthetic-test', createdAt: '2026-12-29T12:00:00Z'
  }), /three-letter ISO currency code/);
});

test('rejects duplicate identifiers in every assessment register', () => {
  const base = {
    caseId: 'CASE-DUPLICATES', clientReference: 'SYNTHETIC-CLIENT-05',
    assessmentDate: '2026-12-29', reportingCurrency: 'KES',
    financialRecords: [record(), record({ metric: 'Costs' })],
    createdBy: 'synthetic-test', createdAt: '2026-12-29T12:00:00Z'
  };
  assert.throws(() => createAssessmentCase(base), /Financial record identifiers must be unique/);
  assert.throws(() => createAssessmentCase({
    ...base, financialRecords: [record()],
    riskRegister: [
      { id: 'R-DUP', category: 'liquidity', description: 'Risk one' },
      { id: 'R-DUP', category: 'market', description: 'Risk two' }
    ]
  }), /Risk identifiers must be unique/);
  assert.throws(() => createAssessmentCase({
    ...base, financialRecords: [record()],
    covenants: [
      { id: 'C-DUP', category: 'reporting', rationale: 'Reason', measurement: 'Monthly' },
      { id: 'C-DUP', category: 'reporting', rationale: 'Reason', measurement: 'Quarterly' }
    ]
  }), /Covenant identifiers must be unique/);
  assert.throws(() => createAssessmentCase({
    ...base, financialRecords: [record()],
    preDrawdownConditions: [
      { id: 'P-DUP', description: 'Condition one', requiredEvidence: 'Evidence one' },
      { id: 'P-DUP', description: 'Condition two', requiredEvidence: 'Evidence two' }
    ]
  }), /Pre-drawdown condition identifiers must be unique/);
});

test('rejects malformed register collections and duplicate evidence links', () => {
  const base = {
    caseId: 'CASE-BAD-SHAPES', clientReference: 'SYNTHETIC-CLIENT-06',
    assessmentDate: '2026-12-29', reportingCurrency: 'KES',
    financialRecords: [record()], createdBy: 'synthetic-test',
    createdAt: '2026-12-29T12:00:00Z'
  };
  assert.throws(() => createAssessmentCase({ ...base, riskRegister: {} }), /Risk register must be an array/);
  assert.throws(() => createAssessmentCase({ ...base, covenants: 'not-an-array' }), /Covenant register must be an array/);
  assert.throws(() => createAssessmentCase({ ...base, preDrawdownConditions: {} }), /Pre-drawdown conditions must be an array/);
  assert.throws(() => createAssessmentCase({
    ...base,
    riskRegister: [{
      id: 'R-DUP-EVIDENCE', category: 'liquidity', description: 'Duplicate source links',
      evidenceRecordIds: ['fin-001', 'fin-001']
    }]
  }), /duplicate evidence record references/);
  assert.throws(() => createFinancialInputRecord(record({ adjustments: {} })), /Financial adjustments must be an array/);
});

test('requires explicit valid ISO timestamps and rejects non-text optional metadata', () => {
  assert.throws(() => createFinancialInputRecord(record({ capturedAt: '2026-12-29 12:00:00' })), /ISO 8601 timestamp with an explicit timezone/);
  assert.throws(() => createFinancialInputRecord(record({ capturedAt: '2026-02-31T12:00:00Z' })), /valid calendar date/);
  assert.throws(() => createFinancialInputRecord(record({ capturedAt: '2026-12-29T25:00:00Z' })), /invalid time/);
  assert.throws(() => createFinancialInputRecord(record({ source: { documentName: { name: 'accounts' } } })), /must be text/);
  assert.throws(() => createFinancialInputRecord(record({
    adjustments: [{
      reason: 'Reclassification', originalValue: 100, adjustedValue: 90,
      adjustedBy: 'synthetic-reviewer', adjustedAt: '2026-12-29T12:00:00'
    }]
  })), /ISO 8601 timestamp with an explicit timezone/);
  assert.throws(() => createAssessmentCase({
    caseId: 'CASE-BAD-TIMESTAMP', clientReference: 'SYNTHETIC-CLIENT-07',
    assessmentDate: '2026-12-29', reportingCurrency: 'KES',
    financialRecords: [], createdBy: 'synthetic-test', createdAt: '2026-12-29T12:00:00'
  }), /ISO 8601 timestamp with an explicit timezone/);
});

test('rejects out-of-range timezone offsets and validates review timestamps', () => {
  for (const value of [
    '2026-12-29T12:00:00+14:01',
    '2026-12-29T12:00:00+15:00',
    '2026-12-29T12:00:00+01:60',
    '2026-12-29T12:00:00-15:00'
  ]) {
    assert.throws(() => createFinancialInputRecord(record({ capturedAt: value })), /invalid timezone offset/);
  }
  assert.throws(() => createFinancialInputRecord(record({
    reviewStatus: 'reviewed',
    reviewer: { id: 'reviewer-01', reviewedAt: '2026-12-29T12:00:00' }
  })), /explicit timezone/);
  const accepted = createFinancialInputRecord(record({
    reviewStatus: 'reviewed',
    reviewer: { id: 'reviewer-01', reviewedAt: '2026-12-29T12:00:00+03:00' }
  }));
  assert.equal(accepted.review.reviewedAt, '2026-12-29T12:00:00+03:00');
});

test('rejects object and array coercion for financial values and source pages', () => {
  assert.throws(() => createFinancialInputRecord(record({ value: [] })), /number or numeric text/);
  assert.throws(() => createFinancialInputRecord(record({ value: {} })), /number or numeric text/);
  assert.throws(() => createFinancialInputRecord(record({ source: { page: true } })), /positive whole number/);
  assert.throws(() => createFinancialInputRecord(record({ source: { page: ['3'] } })), /positive whole number/);
  assert.equal(createFinancialInputRecord(record({ source: { page: '3' } })).source.page, 3);
});

test('rejects arrays and malformed nested metadata objects', () => {
  assert.throws(() => createFinancialInputRecord([]), /Financial input record must be an object/);
  assert.throws(() => createAssessmentCase([]), /Assessment case must be an object/);
  assert.throws(() => createFinancialInputRecord(record({ source: [] })), /Source metadata must be an object/);
  assert.throws(() => createFinancialInputRecord(record({ source: 'bank statement' })), /Source metadata must be an object/);
  assert.throws(() => createFinancialInputRecord(record({ reviewer: [] })), /Reviewer metadata must be an object/);
  assert.throws(() => createFinancialInputRecord(record({ reviewStatus: false })), /Review status must be one of/);
  assert.equal(createFinancialInputRecord(record({ source: { page: 2 } })).source.page, 2);
});


test('accepts valid fractional ISO timestamp seconds and rejects excess precision', () => {
  const value = '2026-12-29T12:00:00.123456789Z';
  const result = createFinancialInputRecord(record({ capturedAt: value }));
  assert.equal(result.capturedAt, value);
  assert.throws(() => createFinancialInputRecord(record({
    capturedAt: '2026-12-29T12:00:00.1234567890Z'
  })), /ISO 8601 timestamp with an explicit timezone/);
});


test('rejects non-object register entries and adjustment records', () => {
  const base = {
    caseId: 'CASE-ENTRY-SHAPES', clientReference: 'SYNTHETIC-CLIENT-08',
    assessmentDate: '2026-12-29', reportingCurrency: 'KES',
    financialRecords: [record()], createdBy: 'synthetic-test',
    createdAt: '2026-12-29T12:00:00Z'
  };
  assert.throws(() => createAssessmentCase({ ...base, riskRegister: [null] }), /Risk 1 must be an object/);
  assert.throws(() => createAssessmentCase({ ...base, covenants: [['C-01']] }), /Covenant 1 must be an object/);
  assert.throws(() => createAssessmentCase({ ...base, preDrawdownConditions: ['condition'] }), /Pre-drawdown condition 1 must be an object/);
  assert.throws(() => createFinancialInputRecord(record({ adjustments: [null] })), /Financial adjustment 1 must be an object/);
  assert.throws(() => createFinancialInputRecord(record({ adjustments: [['adjustment']] })), /Financial adjustment 1 must be an object/);
});

test('falsey risk origin and human-review states are not silently defaulted', () => {
  const base = {
    caseId: 'CASE-RISK-ENUMS', clientReference: 'SYNTHETIC-CLIENT-09',
    assessmentDate: '2026-12-29', reportingCurrency: 'KES',
    financialRecords: [record()], createdBy: 'synthetic-test',
    createdAt: '2026-12-29T12:00:00Z',
    riskRegister: [{ id: 'R-ENUM', category: 'liquidity', description: 'Test enum defaults' }]
  };
  assert.throws(() => createAssessmentCase({
    ...base, riskRegister: [{ ...base.riskRegister[0], origin: false }]
  }), /Risk origin must be one of/);
  assert.throws(() => createAssessmentCase({
    ...base, riskRegister: [{ ...base.riskRegister[0], humanReviewStatus: false }]
  }), /Risk human review status must be one of/);
  assert.equal(createAssessmentCase(base).riskRegister[0].origin, 'analyst_observation');
});


test('rejects identifiers reused across different assessment registers',()=>{
 const base={
  caseId:'CASE-CROSS-ID',clientReference:'SYNTHETIC-CROSS-ID',
  assessmentDate:'2026-12-29',reportingCurrency:'KES',
  financialRecords:[record({id:'SHARED-ID'})],
  riskRegister:[{id:'R-CROSS',category:'liquidity',description:'Risk'}],
  covenants:[{id:'SHARED-ID',category:'reporting',rationale:'Reason',measurement:'Monthly'}],
  preDrawdownConditions:[{id:'P-CROSS',description:'Condition',requiredEvidence:'Evidence'}],
  createdBy:'synthetic-test',createdAt:'2026-12-29T12:00:00Z'
 };
 assert.throws(()=>createAssessmentCase(base),/unique across all assessment registers/);
 assert.throws(()=>createAssessmentCase({...base,financialRecords:[record({id:'FIN-UNIQUE'})],covenants:[{id:'R-CROSS',category:'reporting',rationale:'Reason',measurement:'Monthly'}]}),/unique across all assessment registers/);
});

test('independently verified financial records require reviewer role, identity, timestamp and review state', () => {
  const verified = record({
    verificationStatus: 'independently_verified',
    reviewStatus: 'accepted',
    source: { documentName: 'Verified statements', reference: 'DOC-VER-01', page: 2 },
    reviewer: { id: 'reviewer-01', role: 'credit_risk_reviewer', reviewedAt: '2026-12-30T10:00:00Z' }
  });
  const result = createFinancialInputRecord(verified);
  assert.equal(result.review.reviewerRole, 'credit_risk_reviewer');
  assert.equal(result.review.reviewerId, 'reviewer-01');
  assert.equal(result.review.reviewedAt, '2026-12-30T10:00:00Z');
  assert.throws(() => createFinancialInputRecord(record({
    verificationStatus: 'independently_verified',
    reviewStatus: 'accepted',
    source: { reference: 'DOC-VER-01' },
    reviewer: { id: 'reviewer-01', reviewedAt: '2026-12-30T10:00:00Z' }
  })), /authorised reviewer role/);
  assert.throws(() => createFinancialInputRecord(record({
    verificationStatus: 'independently_verified',
    reviewStatus: 'accepted',
    source: { reference: 'DOC-VER-01' },
    reviewer: { id: 'reviewer-01', role: 'sales_user', reviewedAt: '2026-12-30T10:00:00Z' }
  })), /authorised reviewer role/);
});
