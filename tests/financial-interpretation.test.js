'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { interpretFinancialObservation, VERSION } = require('../financial-interpretation');

const base = {
  metric: 'dscr',
  value: 1.35,
  currency: 'KES',
  unit: 'times',
  periodStart: '2025-07-01',
  periodEnd: '2026-06-30',
  sourceType: 'management_accounts',
  verificationStatus: 'management_declared',
  accountingBasis: 'accrual',
  sourceReference: 'SYNTHETIC-REF-001'
};

test('returns contextual review prompts without a credit decision or threshold', () => {
  const result = interpretFinancialObservation(base);
  assert.equal(result.interpretationVersion, VERSION);
  assert.equal(result.status, 'descriptive_review_required');
  assert.match(result.metricMeaning, /scheduled principal and interest/);
  assert.ok(result.reviewPrompts.some(x => /periods and currency/i.test(x)));
  assert.equal(result.guardrails.some(x => /No universal lending threshold/.test(x)), true);
  assert.equal(result.flags.includes('source_not_independently_verified'), true);
});

test('missing values remain unavailable and are never converted to zero', () => {
  const result = interpretFinancialObservation({ ...base, value: null });
  assert.equal(result.value, null);
  assert.equal(result.status, 'unavailable_pending_evidence');
  assert.ok(result.flags.includes('value_unavailable_missing'));
  assert.ok(result.guardrails.some(x => /never be interpreted as zero or low risk/.test(x)));
});

test('zero and negative values are preserved with context flags', () => {
  const zero = interpretFinancialObservation({ ...base, metric: 'operating_cash_flow', value: 0 });
  const negative = interpretFinancialObservation({ ...base, metric: 'equity', value: -250000 });
  assert.equal(zero.value, 0);
  assert.ok(zero.flags.includes('zero_value_requires_context'));
  assert.equal(negative.value, -250000);
  assert.ok(negative.flags.includes('negative_value_requires_context'));
});

test('source classes are described without automatically promoting verification', () => {
  const audited = interpretFinancialObservation({ ...base, sourceType: 'audited_financial_statements', verificationStatus: 'unverified' });
  const bank = interpretFinancialObservation({ ...base, sourceType: 'bank_verified_transaction', verificationStatus: 'independently_verified', sourceReference:'SYN-BANK-01', reviewerId:'CR-REVIEWER-01', reviewerRole:'credit_risk_reviewer', reviewedAt:'2026-12-29T12:00:00Z', reviewStatus:'accepted' });
  const ai = interpretFinancialObservation({ ...base, sourceType: 'ai_generated_observation', verificationStatus: 'unverified' });
  assert.ok(audited.flags.includes('audit_opinion_and_scope_not_inferred'));
  assert.ok(audited.flags.includes('source_not_independently_verified'));
  assert.ok(bank.flags.includes('transaction_verification_not_whole_business_verification'));
  assert.ok(ai.flags.includes('ai_observation_requires_human_review'));
  assert.ok(ai.flags.includes('human_review_pending'));
});

test('independent verification requires source, reviewer identity, timestamp, role and human review', () => {
  assert.throws(() => interpretFinancialObservation({
    ...base, verificationStatus: 'independently_verified', sourceReference: null
  }), /requires a source reference/);
  const verified = interpretFinancialObservation({
    ...base, verificationStatus: 'independently_verified', sourceReference: 'SYN-SOURCE-01',
    reviewerId: 'CR-REVIEWER-01', reviewerRole: 'credit_risk_reviewer',
    reviewedAt: '2026-12-29T12:00:00Z', reviewStatus: 'accepted'
  });
  assert.equal(verified.source.reviewerRole, 'credit_risk_reviewer');
  assert.throws(() => interpretFinancialObservation({
    ...base, verificationStatus: 'independently_verified', sourceReference: 'SYN-SOURCE-01',
    reviewerId: 'REVIEWER', reviewerRole: 'sales_user',
    reviewedAt: '2026-12-29T12:00:00Z', reviewStatus: 'accepted'
  }), /authorised reviewer role/);
});

test('review states other than not reviewed require a reviewer identifier', () => {
  assert.throws(() => interpretFinancialObservation({
    ...base, reviewStatus: 'accepted'
  }), /requires reviewer identifier and timestamp/);
  const reviewed = interpretFinancialObservation({
    ...base, reviewStatus: 'reviewed', reviewerId: 'CR-REVIEWER-01', reviewedAt: '2026-12-29T12:00:00Z'
  });
  assert.equal(reviewed.source.reviewStatus, 'reviewed');
});

test('flags currency and period-length mismatches in comparisons', () => {
  const result = interpretFinancialObservation({
    ...base,
    comparison: {
      periodStart: '2024-01-01',
      periodEnd: '2024-12-31',
      currency: 'USD',
      basis: 'cash'
    }
  });
  assert.equal(result.comparison.comparable, false);
  assert.ok(result.comparison.flags.includes('currency_mismatch'));
  assert.ok(result.comparison.flags.includes('period_length_mismatch'));
  assert.ok(result.comparison.flags.includes('accounting_basis_mismatch'));
});

test('rejects invalid dates, reversed periods, currencies and source classifications', () => {
  assert.throws(() => interpretFinancialObservation({ ...base, periodStart: 'not-a-date' }), /ISO date/);
  assert.throws(() => interpretFinancialObservation({ ...base, periodStart: '2025-02-30' }), /valid calendar date/);
  assert.throws(() => interpretFinancialObservation({ ...base, periodStart: '2026-07-01' }), /cannot precede/);
  assert.throws(() => interpretFinancialObservation({ ...base, currency: 'KESX' }), /three-letter/);
  assert.throws(() => interpretFinancialObservation({ ...base, sourceType: 'unapproved_source' }), /must be one of/);
});

test('unknown metrics receive generic prompts rather than invented conclusions', () => {
  const result = interpretFinancialObservation({ ...base, metric: 'unregistered_metric' });
  assert.match(result.metricMeaning, /No metric-specific/);
  assert.ok(result.reviewPrompts.some(x => /Confirm the metric definition/.test(x)));
});

test('forecast and analyst-generated data are explicitly labelled', () => {
  const forecast = interpretFinancialObservation({ ...base, sourceType: 'forecast_or_projection' });
  const estimate = interpretFinancialObservation({ ...base, sourceType: 'analyst_estimate' });
  assert.ok(forecast.flags.includes('forecast_not_historical_actual'));
  assert.ok(estimate.flags.includes('analyst_method_and_rationale_required'));
});


test('reviewed observations require a valid reviewer timestamp',()=>{
 assert.throws(()=>interpretFinancialObservation({...base,reviewStatus:'reviewed',reviewerId:'reviewer-01'}),/requires reviewer identifier and timestamp/);
 assert.throws(()=>interpretFinancialObservation({...base,reviewStatus:'reviewed',reviewerId:'reviewer-01',reviewedAt:'2026-02-31T12:00:00Z'}),/valid calendar date/);
 assert.throws(()=>interpretFinancialObservation({...base,reviewStatus:'reviewed',reviewerId:'reviewer-01',reviewedAt:'2026-12-29T12:00:00'}),/explicit timezone/);
 const result=interpretFinancialObservation({...base,reviewStatus:'reviewed',reviewerId:'reviewer-01',reviewedAt:'2026-12-29T12:00:00+03:00'});
 assert.equal(result.source.reviewedAt,'2026-12-29T12:00:00+03:00');
});

test('rejects object, array and falsey coercion in source metadata',()=>{
 assert.throws(()=>interpretFinancialObservation({...base,value:[]}),/number or numeric text/);
 assert.throws(()=>interpretFinancialObservation({...base,value:true}),/not a Boolean/);
 assert.throws(()=>interpretFinancialObservation({...base,value:{amount:1}}),/number or numeric text/);
 assert.throws(()=>interpretFinancialObservation({...base,reviewStatus:false}),/Review status must be one of/);
 assert.throws(()=>interpretFinancialObservation({...base,reviewerId:{id:'reviewer'}}),/must be text/);
 assert.throws(()=>interpretFinancialObservation({...base,sourceReference:['SRC']}),/must be text/);
 assert.throws(()=>interpretFinancialObservation({...base,accountingBasis:{basis:'accrual'}}),/must be text/);
});
