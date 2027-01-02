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
  assert.equal(r.resultScope, 'repayment_scenario_only_not_facility_sizing');
  assert.equal(r.facilitySizingPerformed, false);
  assert.ok(r.assumptions.some(x => x.includes('does not calculate, recommend or approve a facility size')));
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

test('rejects negative rates, fractional tenors and incomplete stress observations', () => {
  assert.throws(() => calculateFacilityScenarios({ ...base, annualInterestRatePercent: -0.01 }), /non-negative/);
  assert.throws(() => calculateFacilityScenarios({ ...base, tenorMonths: 12.5 }), /positive whole number/);
  assert.throws(() => calculateFacilityScenarios({ ...base, stressScenarios: [{ name: 'Missing reduction', annualRateIncreasePercentagePoints: 0 }] }), /required/);
  assert.throws(() => calculateFacilityScenarios({ ...base, stressScenarios: [{ name: 'Negative shock', cfadsReductionPercent: -1, annualRateIncreasePercentagePoints: 0 }] }), /non-negative/);
});
test('preserves a negative CFADS observation without converting it into a pass/fail decision', () => {
  const r = calculateFacilityScenarios({ ...base, monthlyCashAvailableForDebtService: -10000, stressScenarios: [] });
  assert.equal(r.base.monthlyCashAvailableForDebtService, -10000);
  assert.ok(r.base.dscr < 0);
  assert.ok(!Object.keys(r.base).some(k => /decision|approved|rejected/i.test(k)));
});

test('rejects array and object coercion rather than converting them to numbers', () => {
  for (const invalid of [[], [1], {}, { amount: 100 }]) {
    assert.throws(() => calculateFacilityScenarios({ ...base, principal: invalid }), /number or numeric text/);
  }
});

test('rejects finite facility inputs whose calculated repayments overflow', () => {
  assert.throws(
    () => calculateFacilityScenarios({ ...base, principal: 1.79e308, stressScenarios: [] }),
    /outside the supported numeric range/
  );
});
