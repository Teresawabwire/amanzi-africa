const test = require('node:test');
const assert = require('node:assert/strict');
const { buildGuidance } = require('../hasibu-guidance');

const base = {
  purpose: 'Stock and inventory',
  ccc: 42,
  inventoryDays: 20,
  receivableDays: 15,
  payableDays: 7
};

test('facility pathway follows the stated financing purpose, not DSO or DIO cut-offs', () => {
  const low = buildGuidance({ ...base, receivableDays: 1, inventoryDays: 1 });
  const high = buildGuidance({ ...base, receivableDays: 240, inventoryDays: 300 });
  assert.equal(low.facility, high.facility);
  assert.equal(low.tenor, high.tenor);
});

test('purpose-specific pathways do not prescribe a facility amount or tenor', () => {
  assert.match(buildGuidance({ ...base, purpose: 'Order or contract fulfilment' }).facility, /Order or contract finance/);
  assert.match(buildGuidance({ ...base, purpose: 'Equipment / machinery' }).facility, /Asset finance/);
  assert.match(buildGuidance({ ...base, purpose: 'Receivables / invoice bridging' }).facility, /verified invoices/);
  assert.match(buildGuidance({ ...base, purpose: 'Seasonal production' }).facility, /Seasonal production/);
  for (const purpose of ['Order or contract fulfilment', 'Equipment / machinery', 'Receivables / invoice bridging', 'Seasonal production']) {
    assert.match(buildGuidance({ ...base, purpose }).tenor, /No tenor is prescribed/);
  }
});

test('CCC interpretation distinguishes sign without imposing a fixed day threshold', () => {
  assert.match(buildGuidance({ ...base, ccc: -1 }).interpretation, /negative/);
  assert.match(buildGuidance({ ...base, ccc: 0 }).interpretation, /around zero/);
  assert.match(buildGuidance({ ...base, ccc: 91 }).interpretation, /positive cash-conversion gap/);
  assert.match(buildGuidance({ ...base, ccc: 365 }).interpretation, /positive cash-conversion gap/);
});

test('missing and invalid guidance inputs are rejected', () => {
  assert.throws(() => buildGuidance({ ...base, receivableDays: null }), /required/);
  assert.throws(() => buildGuidance({ ...base, inventoryDays: '' }), /required/);
  assert.throws(() => buildGuidance({ ...base, payableDays: -1 }), /non-negative/);
  assert.throws(() => buildGuidance({ ...base, ccc: ' ' }), /required/);
});
