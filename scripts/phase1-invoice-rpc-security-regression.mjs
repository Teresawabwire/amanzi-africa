// Run with: node scripts/phase1-invoice-rpc-security-regression.mjs
// Static migration-source checks only; runtime role tests require a controlled Supabase database.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const sql = readFileSync(new URL("../supabase/restrict-anonymous-invoice-rpc.sql", import.meta.url), "utf8");
const checks = [
  ["migration is transaction-wrapped", /^BEGIN;[\s\S]*COMMIT;\s*$/m.test(sql)],
  ["PUBLIC and anon execution are revoked", /REVOKE\s+EXECUTE\s+ON\s+FUNCTION\s+public\.admin_create_invoice\(uuid\)\s+FROM\s+PUBLIC\s*,\s*anon\s*;/i.test(sql)],
  ["authenticated execution is explicitly preserved", /GRANT\s+EXECUTE\s+ON\s+FUNCTION\s+public\.admin_create_invoice\(uuid\)\s+TO\s+authenticated\s*;/i.test(sql)],
  ["migration verifies anon cannot execute", /has_function_privilege\('anon',[\s\S]*?'EXECUTE'\)[\s\S]*?RAISE EXCEPTION/i.test(sql)],
  ["migration verifies authenticated execution remains", /NOT\s+has_function_privilege\('authenticated',[\s\S]*?'EXECUTE'\)[\s\S]*?RAISE EXCEPTION/i.test(sql)],
  ["migration does not remove the internal admin guard", /private\.is_admin/i.test(sql)]
];

for (const [label, passed] of checks) {
  console.log((passed ? "PASS " : "FAIL ") + label);
  assert.ok(passed, label);
}
console.log("\\n" + checks.length + "/" + checks.length + " invoice RPC security source checks passed.");
