'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateFacilityScenarios } = require('../facility-scenarios');

const base = {
  principal: 1200000,
  annualInterestRatePercent: 12,
  tenorMonths: 12,
  monthlyCashAvailableForDebtService: 180000,
  existingMonthlyDebtService: 20000,
  stressScenarios: [
    { name: 'Sales delay', cfadsReductionPercent: 20, annualRateIncreasePercentagePoints: 0 },
    { name: 'Combined pressure', cfadsReductionPercent: 20, annualRateIncreasePercentagePoints: 3 }
  ]
};

test('calculates equal monthly amortising repayment and base DSCR', () => {
  const r = calculateFacilityScenarios(base);
  assert.ok(r.base.proposedMonthlyPayment > 100000 && r.base.proposedMonthlyPayment < 110000);
  assert.equal(r.base.totalMonthlyDebtService, r.base.proposedMonthlyPayment + 20000);
  assert.equal(r.base.dscr, 180000 / r.base.totalMonthlyDebtService);
  assert.equal(r.base.totalProposedRepayments, r.base.proposedMonthlyPayment * 12);
});

test('zero interest rate produces straight-line principal repayments', () => {
  const r = calculateFacilityScenarios({ ...base, annualInterestRatePercent: 0, stressScenarios: [] });
  assert.equal(r.base.proposedMonthlyPayment, 100000);
  assert.equal(r.base.totalInterestOverTenor, 0);
});

test('stress scenarios reduce CFADS and increase repayment when rates rise', () => {
  const r = calculateFacilityScenarios(base);
  assert.equal(r.stressScenarios[0].stressedMonthlyCashAvailableForDebtService, 144000);
  assert.ok(r.stressScenarios[1].proposedMonthlyPayment > r.base.proposedMonthlyPayment);
  assert.ok(r.stressScenarios[1].dscr < r.base.dscr);
});

test('requires explicit scenarios and rejects invalid terms', () => {
  assert.throws(() => calculateFacilityScenarios({ ...base, stressScenarios: undefined }), /explicit/);
  assert.throws(() => calculateFacilityScenarios({ ...base, tenorMonths: 0 }), /positive whole number/);
  assert.throws(() => calculateFacilityScenarios({ ...base, principal: -1 }), /non-negative/);
  assert.throws(() => calculateFacilityScenarios({ ...base, stressScenarios: [{ name: 'Bad', cfadsReductionPercent: 101, annualRateIncreasePercentagePoints: 0 }] }), /cannot exceed/);
});

test('does not introduce an unapproved DSCR pass or fail threshold', () => {
  const r = calculateFacilityScenarios(base);
  assert.equal(typeof r.base.dscr, 'number');
  assert.ok(!Object.keys(r.base).some(k => /approved|pass|fail|decision/i.test(k)));
  assert.ok(r.assumptions.some(x => x.includes('fees')));
});
