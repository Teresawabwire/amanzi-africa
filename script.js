const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.navigation');
menuButton.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));
document.getElementById('year').textContent = new Date().getFullYear();


// Public enquiry intake: only the publishable browser key is used here.
// RLS permits anonymous INSERT into public_enquiries; client records and alerts
// are created by the database trigger, never by this public browser script.
const ENQUIRY_SUPABASE_URL = "https://ycerajvpuvhesmoigmms.supabase.co";
const ENQUIRY_SUPABASE_KEY = "sb_publishable_oF7uTBv1aeHvupZJCb_WIg_r0LRzGEr";
const enquiryClient = window.supabase?.createClient(ENQUIRY_SUPABASE_URL, ENQUIRY_SUPABASE_KEY);
const enquiryForm = document.getElementById("enquiry-form");
const enquiryFeedback = document.getElementById("enquiry-feedback");

document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href="#contact"]');
  if (!link) return;
  const card = link.closest(".service-card");
  const serviceName = card?.querySelector(".service-title")?.textContent?.trim();
  if (serviceName) {
    const serviceSelect = document.getElementById("service-interest");
    if (serviceSelect) {
      const matchingOption = Array.from(serviceSelect.options).find((option) =>
        option.value === serviceName ||
        option.textContent.trim() === serviceName ||
        option.textContent.trim().endsWith(serviceName)
      );
      if (matchingOption) serviceSelect.value = matchingOption.value || matchingOption.textContent.trim();
    }
  }
});

if (enquiryForm) {
  enquiryForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!enquiryClient) {
      enquiryFeedback.textContent = "The enquiry service is temporarily unavailable. Please email amanziafrica@outlook.com.";
      enquiryFeedback.className = "enquiry-feedback error";
      enquiryFeedback.hidden = false;
      return;
    }
    const data = new FormData(enquiryForm);
    if (String(data.get("website") || "").trim()) return;
    const screeningFields = [
      ["screening_sector", "Business sector"],
      ["screening_years", "Years in operation"],
      ["screening_turnover", "Approximate annual turnover"],
      ["screening_amount", "Indicative financing requirement"],
      ["screening_purpose", "Primary financing objective"],
      ["screening_evidence", "Commercial evidence available"],
      ["screening_records", "Financial records availability"]
    ];
    const screeningSummary = screeningFields
      .map(([field, label]) => [label, String(data.get(field) || "").trim()])
      .filter(([, value]) => value)
      .map(([label, value]) => label + ": " + value);
    const enquiryNote = String(data.get("message") || "").trim();
    const messageParts = [];
    if (enquiryNote) messageParts.push("Enquiry note:\\n" + enquiryNote);
    if (screeningSummary.length) messageParts.push("Optional business screening:\\n" + screeningSummary.join("\\n"));
    const payload = {
      full_name: String(data.get("full_name") || "").trim(),
      client_type: String(data.get("client_type") || "business"),
      organisation_name: String(data.get("organisation_name") || "").trim() || null,
      email: String(data.get("email") || "").trim().toLowerCase(),
      phone: String(data.get("phone") || "").trim(),
      country: String(data.get("country") || "Kenya").trim(),
      service_interest: String(data.get("service_interest") || "").trim(),
      message: messageParts.join("\\n\\n") || null,
      consent: data.get("consent") === "on"
    };
    const submit = enquiryForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    submit.textContent = "Submitting securely…";
    enquiryFeedback.hidden = true;
    try {
      const { error } = await enquiryClient.from("public_enquiries").insert(payload);
      if (error) throw error;
      enquiryForm.reset();
      const country = enquiryForm.querySelector('[name="country"]');
      if (country) country.value = "Kenya";
      enquiryFeedback.textContent = "Thank you. Your enquiry has been received. The Amanzi Africa team will review it and contact you about the next step.";
      enquiryFeedback.className = "enquiry-feedback";
      enquiryFeedback.hidden = false;
    } catch (error) {
      console.error("Amanzi enquiry submission failed:", error);
      enquiryFeedback.textContent = "We could not submit your enquiry just now. Please try again or email amanziafrica@outlook.com.";
      enquiryFeedback.className = "enquiry-feedback error";
      enquiryFeedback.hidden = false;
    } finally {
      submit.disabled = false;
      submit.innerHTML = 'Submit enquiry <span>→</span>';
    }
  });
}
