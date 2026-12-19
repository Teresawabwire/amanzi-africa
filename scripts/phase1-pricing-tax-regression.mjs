// Run with: node scripts/phase1-pricing-tax-regression.mjs
// Static source regression checks only; not browser, database, eTIMS or production QA.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const home = read("../index.html");
const businesses = read("../businesses.html");
const portal = read("../portal.js");
const sql = read("../supabase/enforce-capital-access-terms.sql");

const checks = [
  ["homepage publishes KES 35,000 upfront fee", /KES\\s*35,000/.test(home)],
  ["homepage publishes 3% success fee", /3%\\s+success fee/i.test(home)],
  ["homepage discloses non-VAT registration", /not VAT registered/i.test(home)],
  ["Businesses page publishes KES 35,000 upfront fee", /Mandate fee: KES 35,000 upfront/.test(businesses)],
  ["Businesses page publishes 3% first-disbursement success fee", /Success fee: 3% of approved financing, payable on first disbursement/.test(businesses)],
  ["Businesses page discloses non-VAT registration", /not VAT registered/i.test(businesses)],
  ["print renderer labels document provisional", /PROVISIONAL FEE STATEMENT/.test(portal)],
  ["print renderer prohibits payment", /provisional, non-payable fee statement[\\s\\S]*Do not make payment/.test(portal)],
  ["print renderer does not display VAT as a line item", !/<th>VAT<\\/th>|VAT amount|VAT rate/i.test(portal)),
  ["statement email prohibits payment pending eTIMS and Finance clearance", /not a payable invoice[\\s\\S]*Do not make payment[\\s\\S]*eTIMS onboarding, testing and Finance clearance/.test(portal)],
  ["unverified payment coordinates are not hard-coded", !/2547\\d{8}|Bank Account:|Account Number:/.test(portal)],
  ["admin UI enforces KES 35,000 and 3%", /serviceFee !== 35000/.test(portal) && /Number\\(values\\.success_fee_percent\\) !== 3/.test(portal)],
  ["admin UI restricts agreement status to Draft or Sent", /!\\["draft", "sent"\\]\\.includes\\(values\\.agreement_status\\)/.test(portal)],
  ["database RPC enforces KES 35,000, 3%, and KES", /p_total_service_fee <> 35000[\\s\\S]*p_success_fee_percent <> 3[\\s\\S]*upper\\(p_currency\\) <> 'KES'/.test(sql)],
  ["database RPC blocks unverified agreement statuses", /p_agreement_status NOT IN \\('draft', 'sent'\\)/.test(sql)]
];

for (const [label, passed] of checks) {
  console.log(`${passed ? "PASS" : "FAIL"} ${label}`);
  assert.ok(passed, label);
}
console.log(`\\n${checks.length}/${checks.length} source regression checks passed.`);
