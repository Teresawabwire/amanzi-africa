'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateWorkingCapitalCycle } = require('../financial-engine');

const sample = { periodStart: '2025-07-01', periodEnd: '2026-06-30', cogs: 24000000, sales: 36000000, purchases: 20000000, inventory: 3500000, receivables: 4000000, payables: 2000000 };

test('calculates CCC components using average balances and declared period totals', () => {
  const r = calculateWorkingCapitalCycle(sample);
  assert.equal(r.inventoryDays, 3500000 / 24000000 * 365);
  assert.equal(r.receivableDays, 4000000 / 36000000 * 365);
  assert.equal(r.payableDays, 2000000 / 20000000 * 365);
  assert.equal(r.cashConversionCycle, r.inventoryDays + r.receivableDays - r.payableDays);
  assert.equal(r.netOperatingWorkingCapital, 5500000);
  assert.equal(r.methodology.version, '1.0.2');
  assert.equal(r.methodology.balanceBasis, 'average balances');
  assert.equal(r.methodology.flowBasis, 'period totals');
  assert.match(r.methodology.limitations[0], /cannot independently verify source periods/);
});

test('accepts zero average balances', () => {
  const r = calculateWorkingCapitalCycle({ ...sample, inventory: 0, receivables: 0, payables: 0 });
  assert.equal(r.netOperatingWorkingCapital, 0);
  assert.equal(r.cashConversionCycle, 0);
});

test('rejects missing, negative and non-finite values', () => {
  assert.throws(() => calculateWorkingCapitalCycle(null), /required/);
  assert.throws(() => calculateWorkingCapitalCycle({ ...sample, inventory: -1 }), /non-negative/);
  assert.throws(() => calculateWorkingCapitalCycle({ ...sample, sales: NaN }), /finite/);
  for (const missing of [undefined, null, '', '   ', false]) {
    assert.throws(() => calculateWorkingCapitalCycle({ ...sample, inventory: missing }), /required/);
  }
});

test('rejects array and object coercion rather than converting them to numbers', () => {
  for (const invalid of [[], [1], {}, { amount: 100 }]) {
    assert.throws(() => calculateWorkingCapitalCycle({ ...sample, inventory: invalid }), /number or numeric text/);
  }
  assert.throws(() => calculateWorkingCapitalCycle([]), /required/);
});

test('rejects zero denominators', () => {
  assert.throws(() => calculateWorkingCapitalCycle({ ...sample, cogs: 0 }), /greater than zero/);
  assert.throws(() => calculateWorkingCapitalCycle({ ...sample, sales: 0 }), /greater than zero/);
  assert.throws(() => calculateWorkingCapitalCycle({ ...sample, purchases: 0 }), /greater than zero/);
});

test('returns five-day throughput equivalents and explicitly not cash-release estimates', () => {
  const r = calculateWorkingCapitalCycle(sample);
  assert.equal(r.fiveDayInventoryThroughputEquivalent, 24000000 / 365 * 5);
  assert.equal(r.fiveDayReceivablesThroughputEquivalent, 36000000 / 365 * 5);
  assert.equal(r.fiveDayPayablesThroughputEquivalent, 20000000 / 365 * 5);
  assert.equal(Object.hasOwn(r, 'fiveDayInventoryRelease'), false);
  assert.equal(Object.hasOwn(r, 'fiveDayReceivablesRelease'), false);
  assert.equal(Object.hasOwn(r, 'fiveDayPayablesPreservation'), false);
});

test('rejects finite inputs whose derived metrics overflow the supported numeric range', () => {
  assert.throws(
    () => calculateWorkingCapitalCycle({ ...sample, cogs: 1e-308, inventory: 1e308 }),
    /outside the supported numeric range/
  );
});

test('requires a valid annual reporting period and uses its actual day count', () => {
  const leapPeriod = calculateWorkingCapitalCycle({ ...sample, periodStart: '2023-07-01', periodEnd: '2024-06-30' });
  assert.equal(leapPeriod.periodDays, 366);
  assert.equal(leapPeriod.inventoryDays, 3500000 / 24000000 * 366);
  assert.equal(leapPeriod.fiveDayInventoryThroughputEquivalent, 24000000 / 366 * 5);
  assert.throws(() => calculateWorkingCapitalCycle({ ...sample, periodStart: '2025-01-01', periodEnd: '2025-03-31' }), /360 to 366 days/);
  assert.throws(() => calculateWorkingCapitalCycle({ ...sample, periodStart: '2025-02-30' }), /valid calendar date/);
  assert.throws(() => calculateWorkingCapitalCycle({ ...sample, periodEnd: undefined }), /ISO date/);
});
