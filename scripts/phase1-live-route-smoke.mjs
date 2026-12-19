// Run with: AMANZI_BASE_URL=https://amanzi-africa.vercel.app node scripts/phase1-live-route-smoke.mjs
// Public-route availability smoke test only; not browser rendering, form submission, or authenticated portal QA.
import assert from "node:assert/strict";

const base = (process.env.AMANZI_BASE_URL || "https://amanzi-africa.vercel.app").replace(/\/$/, "");
const routes = [
  "/",
  "/businesses.html",
  "/apply.html",
  "/privacy.html",
  "/client-portal.html",
  "/portal.html"
];

for (const route of routes) {
  const response = await fetch(new URL(route, base), { redirect: "follow" });
  const body = await response.text();
  const contentType = response.headers.get("content-type") || "";
  assert.equal(response.status, 200, `${route} returned HTTP ${response.status}`);
  assert.match(contentType, /text\/html/i, `${route} did not return HTML`);
  assert.ok(body.length > 1000, `${route} returned an unexpectedly small document`);
  assert.match(body, /<title[\s>]/i, `${route} has no HTML title element`);
  console.log(`PASS ${route} HTTP 200, HTML, ${body.length} bytes`);
}

console.log(`\n${routes.length}/${routes.length} public-route smoke checks passed for ${base}.`);\n
const localReferences = new Map();
for (const route of routes) {
  const html = await (await fetch(new URL(route, base))).text();
  for (const match of html.matchAll(/(?:src|href)=["']([^"']+)["']/gi)) {
    const raw = match[1].trim();
    if (!raw || raw.startsWith("#") || /^(?:https?:|mailto:|tel:|data:|javascript:|\/\/)/i.test(raw)) continue;
    const url = new URL(raw, new URL(route, base));
    if (url.origin === new URL(base).origin) localReferences.set(url.pathname + url.search, route);
  }
}

for (const [path, sourceRoute] of localReferences) {
  const response = await fetch(new URL(path, base), { method: "HEAD", redirect: "follow" });
  assert.equal(response.status, 200, `Local reference ${path} from ${sourceRoute} returned HTTP ${response.status}`);
  console.log(`PASS local reference ${path}`);
}

console.log(`\n${localReferences.size}/${localReferences.size} local referenced assets/routes passed.`);
