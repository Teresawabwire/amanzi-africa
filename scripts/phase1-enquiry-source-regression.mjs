// Run with: node scripts/phase1-enquiry-source-regression.mjs
// Static source checks only; not browser, live submission, persistence or email QA.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const source = readFileSync(new URL("../apply.js", import.meta.url), "utf8");
const checks = [
  ["message payload stores visitor text after trim", /message:\s*String\(values\.message \|\| ""\)\.trim\(\)\s*\|\|\s*null/.test(source)],
  ["campaign attribution is not appended to free text", !/trackingNote|\[Campaign attribution\]/.test(source)],
  ["consent is mandatory", /if \(!consentField \|\| !consentField\.checked\)/.test(source)],
  ["honeypot rejects populated field", /if \(websiteField && websiteField\.value\) return;/.test(source)],
  ["submission button is restored after outcome", /finally\s*\{[\s\S]*submit\.disabled = false;/.test(source)],
  ["failure message offers a retry route", /could not submit your enquiry just now[\s\S]*try again/i.test(source)],
  ["public form does not upload client documents", !/storage\.from|client_documents|upload\(/.test(source)]
];

for (const [label, passed] of checks) {
  console.log((passed ? "PASS " : "FAIL ") + label);
  assert.ok(passed, label);
}
console.log("\n" + checks.length + "/" + checks.length + " enquiry source regression checks passed.");
