'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const portal = read('portal.js');
const plan = read('docs/cr-012-staging-permission-regression-plan.md');
const review = read('docs/supabase-security-review-2026-12-30.md');

test('CR-012 confirms the existing authenticated browser RPC caller remains in place', () => {
  assert.match(portal, /client\.rpc\(["']admin_create_invoice["']/);
  assert.match(portal, /p_payment_schedule_id:\s*button\.dataset\.createInvoice/);
  assert.match(plan, /Do not revoke `authenticated` until that caller has been moved to a trusted backend/);
});

test('CR-012 staging test plan does not claim unexecuted security tests or authorise production changes', () => {
  assert.match(plan, /Proposed test plan only — not executed/);
  assert.match(plan, /Production change authority:\*\* None/);
  assert.match(plan, /S01–S10/);
  assert.match(plan, /not executed/);
  assert.match(plan, /Do not incur new Supabase compute/);
  assert.match(review, /No database, Auth, application, or production configuration was changed/);
});

test('CR-012 preserves database-side administrator predicate as the security boundary', () => {
  assert.match(review, /Function body calls `private\.is_admin\(\)`/);
  assert.match(review, /The administrator predicate is a meaningful control/);
  assert.match(review, /This is a client-side portal gate, not the security boundary/);
});


test('CR-012 portal S10 source path reads payment schedules and invoices for the admin workspace', () => {
  assert.match(portal, /client\.from\(["']payment_schedule["']\)\s*\.select\(/);
  assert.match(portal, /client\.from\(["']invoices["']\)\.select\(/);
  assert.match(portal, /Invoices issued/);
  assert.match(portal, /Generate invoice/);
  assert.match(portal, /data-print-invoice/);
});
