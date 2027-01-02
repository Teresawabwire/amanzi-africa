'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const script = fs.readFileSync(path.join(__dirname, '..', 'ccc-diagnostic.js'), 'utf8');
const page = fs.readFileSync(path.join(__dirname, '..', 'ccc-diagnostic.html'), 'utf8');

test('CCC user interface uses the calculation engine period for five-day throughput equivalents', () => {
  assert.match(script, /result\.fiveDayReceivablesThroughputEquivalent/);
  assert.match(script, /result\.fiveDayInventoryThroughputEquivalent/);
  assert.match(script, /result\.fiveDayPayablesThroughputEquivalent/);
  assert.doesNotMatch(script, /v\.(?:sales|cogs|purchases)\s*\/\s*365\s*\*\s*5/);
});

test('CCC result displays the exact reporting period and actual day count', () => {
  assert.match(page, /id="ccc-period"/);
  assert.match(script, /result\.periodStart\s*\+\s*' to '\s*\+\s*result\.periodEnd/);
  assert.match(script, /result\.periodDays\s*\+\s*' days'/);
});
