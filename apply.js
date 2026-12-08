// Amanzi Africa public enquiry form.
// Uses only the Supabase publishable key. The form handler is attached
// before SDK initialisation so a blocked CDN cannot cause a silent page reload.
const SUPABASE_URL = "https://ycerajvpuvhesmoigmms.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_oF7uTBv1aeHvupZJCb_WIg_r0LRzGEr";

const form = document.getElementById("enquiry-form");
const messageBox = document.getElementById("enquiry-message");
const typeSelect = document.getElementById("client_type");
const organisationField = document.getElementById("organisation-field");
const organisationInput = document.getElementById("organisation_name");

function syncOrganisationField() {
  if (!typeSelect || !organisationField || !organisationInput) return;
  const individual = typeSelect.value === "individual";
  organisationField.hidden = individual;
  organisationInput.required = !individual && typeSelect.value !== "";
}
// Preselect the service when a visitor arrives from a service card.
const requestedService = new URLSearchParams(window.location.search).get("service");
const serviceSelect = document.getElementById("service_interest");
if (requestedService && serviceSelect) {
  const matchingOption = Array.from(serviceSelect.options).find(option => option.value === requestedService || option.textContent.trim() === requestedService);
  if (matchingOption) serviceSelect.value = matchingOption.value || matchingOption.textContent.trim();
}

let db = null;
let sdkPromise = null;

function showEnquiryMessage(text, type) {
  if (!messageBox) return;
  messageBox.textContent = text;
  messageBox.className = "enquiry-message" + (type ? " " + type : "");
  messageBox.hidden = false;
}

async function getSupabaseClient() {
  if (db) return db;

  if (window.supabase && typeof window.supabase.createClient === "function") {
    db = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
    return db;
  }

  // Retry through a secondary CDN if the primary SDK script in apply.html
  // did not load. This avoids falling back to a normal browser form reload.
  if (!sdkPromise) {
    sdkPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://unpkg.com/@supabase/supabase-js@2";
      script.async = true;
      script.onload = () => {
        if (window.supabase && typeof window.supabase.createClient === "function") {
          resolve();
        } else {
          reject(new Error("Supabase SDK loaded without its browser client."));
        }
      };
      script.onerror = () => reject(new Error("Could not load the Supabase browser client."));
      document.head.appendChild(script);
    });
  }

  await sdkPromise;
  db = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  return db;
}

if (typeSelect && organisationField) {
  typeSelect.addEventListener("change", syncOrganisationField);
  syncOrganisationField();
}

if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const submit = form.querySelector('button[type="submit"]');
    const websiteField = document.getElementById("website");
    const consentField = document.getElementById("consent");

    if (websiteField && websiteField.value) return;
    if (!consentField || !consentField.checked) {
      showEnquiryMessage(
        "Please confirm that Amanzi Africa may use these details to respond to your enquiry.",
        "error"
      );
      return;
    }

    const values = Object.fromEntries(new FormData(form).entries());
    const payload = {
      full_name: String(values.full_name || "").trim(),
      client_type: values.client_type,
      organisation_name: String(values.organisation_name || "").trim() || null,
      email: String(values.email || "").trim().toLowerCase(),
      phone: String(values.phone || "").trim(),
      country: String(values.country || "Kenya").trim(),
      service_interest: values.service_interest,
      message: (() => {
        const visitorMessage = String(values.message || "").trim();
        const params = new URLSearchParams(window.location.search);
        const storedTracking = (() => { try { return JSON.parse(sessionStorage.getItem("amanzi_campaign_tracking") || "{}"); } catch (_) { return {}; } })();
        const tracking = {
          pathway: params.get("pathway") || storedTracking.pathway || "",
          utm_source: params.get("utm_source") || storedTracking.utm_source || "",
          utm_medium: params.get("utm_medium") || storedTracking.utm_medium || "",
          utm_campaign: params.get("utm_campaign") || storedTracking.utm_campaign || "",
          utm_content: params.get("utm_content") || storedTracking.utm_content || "",
          landing_page: storedTracking.landing_page || window.location.pathname,
          referrer: storedTracking.referrer || (() => { try { return document.referrer ? new URL(document.referrer).hostname : "direct"; } catch (_) { return "referral"; } })()
        };
        const attribution = Object.entries(tracking).filter(([, value]) => value).map(([key, value]) => key + "=" + String(value).replace(/[\r\n]/g, " ").slice(0, 120)).join("; ");
        const trackingNote = attribution ? "[Campaign attribution] " + attribution : "";
        return [visitorMessage, trackingNote].filter(Boolean).join("\n\n").slice(0, 3000) || null;
      })(),
      consent: true
    };

    if (submit) {
      submit.disabled = true;
      submit.textContent = "Submitting securely…";
    }
    if (messageBox) messageBox.hidden = true;

    try {
      const client = await getSupabaseClient();
      const { error } = await client.from("public_enquiries").insert(payload);
      if (error) throw error;

      form.reset();
      syncOrganisationField();
      const countryField = document.getElementById("country");
      if (countryField) countryField.value = "Kenya";

      showEnquiryMessage(
        "Thank you. Your enquiry has been received by Amanzi Africa. We will review the information and contact you using the details provided.",
        "success"
      );
      const bookingPrompt = document.createElement("p");
      bookingPrompt.style.margin = "10px 0 0";
      bookingPrompt.append(document.createTextNode("Prefer to speak with us sooner? "));
      const bookingLink = document.createElement("a");
      bookingLink.href = "https://calendly.com/teresanyangi-wabwire/amanzi-africa-complimentary-introduction";
      bookingLink.target = "_blank";
      bookingLink.rel = "noopener";
      bookingLink.textContent = "Book a complimentary 15-minute introduction";
      bookingPrompt.append(bookingLink);
      messageBox.append(bookingPrompt);
    } catch (error) {
      console.error("Amanzi Africa enquiry submission failed:", error);
      showEnquiryMessage(
        "We could not submit your enquiry just now. Please check your connection and try again, or email amanziafrica@outlook.com for assistance.",
        "error"
      );
    } finally {
      if (submit) {
        submit.disabled = false;
        submit.innerHTML = 'Submit enquiry <span>→</span>';
      }
    }
  });
} else {
  console.error("Amanzi Africa enquiry form was not found on this page.");
}
