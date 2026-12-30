'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const register = fs.readFileSync(path.join(root, 'docs', 'independent-calculation-verification-register.md'), 'utf8');
const suite = fs.readFileSync(path.join(__dirname, 'independent-calculation-verification.test.js'), 'utf8');

test('independent calculation register and automated suite both identify 34 cases', () => {
  const ids = [...register.matchAll(/\| V(\d{2}) \|/g)].map(match => Number(match[1]));
  assert.equal(ids.length, 34, 'register must contain 34 case rows');
  assert.deepEqual(ids, Array.from({ length: 34 }, (_, index) => index + 1));
  const declarations = [...suite.matchAll(/^test\(/gm)];
  assert.equal(declarations.length, 34, 'automated suite must contain 34 test declarations');
});

test('independent calculation register does not retain the stale 28-assertion count', () => {
  assert.doesNotMatch(register, /these 28 assertions/i);
});
