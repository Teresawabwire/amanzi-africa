'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'ccc-diagnostic.html'), 'utf8');
const script = fs.readFileSync(path.join(__dirname, '..', 'ccc-diagnostic.js'), 'utf8');

test('CCC accounts upload remains explicitly disabled pending approval', () => {
  const input = html.match(/<input[^>]*id="financial-accounts-pdf"[^>]*>/i);
  assert.ok(input, 'PDF accounts input should remain present as a disabled placeholder');
  assert.match(input[0], /type="file"/i);
  assert.match(input[0], /accept="application\/pdf,\.pdf"/i);
  assert.match(input[0], /\bdisabled\b/i);
  assert.match(html, /PDF accounts upload is not yet available/i);
});

test('CCC page continues to provide manual entry and does not process uploaded files', () => {
  for (const field of ['cogs', 'sales', 'purchases', 'inventory', 'receivables', 'payables', 'periodStart', 'periodEnd']) {
    assert.match(html, new RegExp('name="' + field + '"'));
  }
  assert.doesNotMatch(script, /financial-accounts-pdf|\.files\[0\]|storage\.from\(/i);
});


test('CCC calculation failure restores the form controls for retry', () => {
  assert.match(script, /try\s*\{\s*const result=window\.AmanziFinancialEngine\.calculateWorkingCapitalCycle\(v\);/);
  assert.match(script, /catch \(err\)/);
  assert.match(script, /calculate\.disabled=false/);
  assert.match(script, /bar\.classList\.remove\('is-calculating'\)/);
  assert.match(script, /The figures could not be calculated/);
});

test('CCC preserves signed net operating working capital in the diagnostic and application handoff', () => {
  assert.match(script, /\$\('ccc-funding-read'\)\.textContent=fmt\(net\)/);
  assert.match(script, /working_capital='\+encodeURIComponent\(Math\.round\(net\)\)/);
  assert.doesNotMatch(script, /Math\.max\(0,net\)/);
});
