import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const applyScript = readFileSync(new URL("../apply.js", import.meta.url), "utf8");
const campaignQuery =
  "?utm_source=linkedin&utm_medium=organic_social&utm_campaign=amanzi-30day-dec2026&utm_content=li-01-fragmented-activity";

function enquiryPage({ message, query = "", consent = true, storedCampaign = {}, failFirst = false }) {
  let onSubmit;
  let resets = 0;
  const inserts = [];
  const submitButton = { disabled: false };
  const messageBox = { append() {} };
  const form = {
    addEventListener(type, listener) {
      assert.equal(type, "submit");
      onSubmit = listener;
    },
    querySelector() { return submitButton; },
    reset() { resets++; },
  };
  const values = {
    full_name: "Synthetic Reviewer",
    client_type: "individual",
    email: "reviewer@example.test",
    phone: "+254700000000",
    country: "Kenya",
    service_interest: "other",
    message,
  };
  const fields = {
    "enquiry-form": form,
    "enquiry-message": messageBox,
    "consent": { checked: consent },
    "country": { value: "Kenya" },
  };
  runInNewContext(applyScript, {
    window: {
      location: { search: query, pathname: "/apply.html" },
      supabase: {
        createClient() {
          return {
            from(table) {
              assert.equal(table, "public_enquiries");
              return {
                async insert(payload) {
                  inserts.push(payload);
                  return { error: failFirst && inserts.length === 1 ? new Error("staged write failed") : null };
                },
              };
            },
          };
        },
      },
    },
    document: {
      getElementById(id) { return fields[id] ?? null; },
      referrer: "https://example.test/hidden-path?private=synthetic",
      createElement() { return { style: {}, append() {} }; },
      createTextNode(value) { return value; },
    },
    sessionStorage: { getItem() { return JSON.stringify(storedCampaign); } },
    FormData: class {
      entries() { return Object.entries(values); }
    },
    URL,
    URLSearchParams,
    console: { error() {} },
  });
  return {
    inserts,
    result: messageBox,
    get resets() { return resets; },
    async submit() { await onSubmit({ preventDefault() {} }); },
  };
}

test("stores the complete trimmed 3,000-character message with Unicode and campaign parameters", async () => {
  const message = "🌱".repeat(2991) + "\nLast tag";
  assert.equal(Array.from(message).length, 3000);
  const page = enquiryPage({ message: " \n" + message + "  ", query: campaignQuery });
  await page.submit();
  assert.equal(page.inserts.length, 1);
  assert.equal(page.inserts[0].message, message);
  assert.match(page.result.className, /success/);
});

test("the textarea keeps a long paste available for validation", () => {
  const markup = readFileSync(new URL("../apply.html", import.meta.url), "utf8");
  const textarea = markup.match(/<textarea\b[^>]+\bid="message"[^>]*>/)?.[0];
  assert.ok(textarea);
  assert.doesNotMatch(textarea, /\bmaxlength=/i);
  assert.match(textarea, /\baria-describedby="enquiry-message-limit"/);
});

test("does not append a current or carried campaign to a shorter message", async () => {
  const message = "Interested in a first call.\n\nPlease use the reply address.";
  for (const query of [campaignQuery, "?utm_source=unlisted", ""]) {
    const page = enquiryPage({ message, query, storedCampaign: { utm_source: "facebook", referrer: "synthetic.example" } });
    await page.submit();
    assert.equal(page.inserts.length, 1);
    assert.equal(page.inserts[0].message, message);
  }
});

test("sends null for an optional blank message", async () => {
  const page = enquiryPage({ message: "  \n", query: campaignQuery });
  await page.submit();
  assert.equal(page.inserts[0].message, null);
});

test("keeps an overlength message in the form and asks for a shorter one", async () => {
  const page = enquiryPage({ message: "x".repeat(3001), query: campaignQuery });
  await page.submit();
  assert.equal(page.inserts.length, 0);
  assert.equal(page.resets, 0);
  assert.match(page.result.textContent, /3,000/);
});

test("without enquiry consent, the handler does not insert", async () => {
  const page = enquiryPage({ message: "Synthetic enquiry", consent: false, query: campaignQuery });
  await page.submit();
  assert.equal(page.inserts.length, 0);
  assert.match(page.result.className, /error/);
});

test("a rejected insert leaves the original message available for another attempt", async () => {
  const message = "Please send the dates for the next call.";
  const page = enquiryPage({ message, query: campaignQuery, failFirst: true });
  await page.submit();
  assert.equal(page.resets, 0);
  assert.match(page.result.className, /error/);
  await page.submit();
  assert.equal(page.resets, 1);
  assert.equal(page.inserts[1].message, message);
  assert.match(page.result.className, /success/);
});
