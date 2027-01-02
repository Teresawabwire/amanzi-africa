'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '..', 'hasibu-lite.js'), 'utf8');

test('Hasibu Lite report generation remains browser-local', () => {
  assert.doesNotMatch(source, /\bfetch\s*\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage/i);
  assert.match(source, /window\.open\(/);
  assert.match(source, /win\.document\.write\(report\)/);
  assert.match(source, /<base href=\"\$\{window\.location\.origin\}\/\">/);
});

test('Hasibu Lite escapes business-supplied text before inserting it into report HTML', () => {
  assert.match(source, /esc=s=>String\(s\)\.replace\(/);
  for (const expression of [
    'esc(biz)', 'esc(type)', 'esc(purpose)', 'esc(interp)',
    'esc(facility)', 'esc(tenor)', 'practices.map(x=>\'<li>\'+esc(x)',
    'cov.map(x=>\'<li>\'+esc(x)', 'esc(x[0])', 'esc(x[1])'
  ]) {
    assert.ok(source.includes(expression), 'Expected report text to be escaped: ' + expression);
  }
});

test('Hasibu Lite does not submit report data through an HTML form', () => {
  assert.doesNotMatch(source, /<form\b|method\s*=\s*["']post["']/i);
  assert.match(source, /Figures are processed in this browser and are not transmitted by this report generator/);
});
