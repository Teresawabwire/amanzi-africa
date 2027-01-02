'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '..', 'hasibu-lite.js'), 'utf8');

test('Hasibu Lite print stylesheet preserves the layout hardening safeguards', () => {
  assert.match(source, /table-layout:fixed/);
  assert.match(source, /overflow-wrap:anywhere/);
  assert.match(source, /break-inside:avoid/);
  assert.match(source, /page-break-inside:avoid/);
  assert.match(source, /break-before:page/);
  assert.match(source, /page-break-before:always/);
  assert.match(source, /button\{display:none!important\}/);
  assert.match(source, /print-color-adjust:exact/);
});


test('Hasibu Lite uses the exact official logo master at the top right', () => {
  assert.match(source, /assets\/AMANZI_AFRICA_OFFICIAL_LOGO_MASTER\.webp/);
  assert.match(source, /header img\{position:absolute;right:0;top:0/);
  assert.match(source, /width:120px;height:auto/);
});

test('Hasibu Lite formal report typography is Garamond 12pt', () => {
  assert.match(source, /body\{font:12pt Garamond/);
  assert.match(source, /header b\{align-self:flex-end;font:12pt Garamond/);
});


test('Hasibu Lite displays signed net operating working capital without clamping negative values', () => {
  assert.ok(source.includes('<strong>${fmt(net)}</strong>'));
  assert.doesNotMatch(source, /fmt\(Math\.max\(0,net\)\)/);
});



test('Hasibu Lite passes the declared reporting period into the calculation engine', () => {
  assert.match(source, /calculateWorkingCapitalCycle\(\{\.\.\.v,periodStart:f\.elements\.periodStart\.value,periodEnd:f\.elements\.periodEnd\.value\}\)/);
  assert.match(source, /Reporting period: \$\{esc\(metrics\.periodStart\)\} to \$\{esc\(metrics\.periodEnd\)\}/);
  assert.match(source, /\$\{metrics\.periodDays\} days/);
});

test('Hasibu Lite reports five-day throughput equivalents without implying cash release', () => {
  assert.match(source, /metrics\.fiveDayReceivablesThroughputEquivalent/);
  assert.match(source, /metrics\.fiveDayInventoryThroughputEquivalent/);
  assert.match(source, /metrics\.fiveDayPayablesThroughputEquivalent/);
  assert.match(source, /Illustrative five-day throughput equivalents/);
  assert.doesNotMatch(source, /v\.(?:sales|cogs|purchases)\/365\*5/);
  assert.doesNotMatch(source, /could release about/);
});
