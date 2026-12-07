// Amanzi Africa secure portal authentication
// The publishable key is intended for browser use. Never place a secret/service-role key here.
const SUPABASE_URL = "https://ycerajvpuvhesmoigmms.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_oF7uTBv1aeHvupZJCb_WIg_r0LRzGEr";

const { createClient } = supabase;
const client = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const $ = (id) => document.getElementById(id);
const form = $("login-form");
const emailInput = $("email");
const passwordInput = $("password");
const message = $("portal-message");
const loginPanel = $("login-panel");
const recoveryPanel = $("recovery-panel");
const resetPanel = $("reset-panel");
const dashboardPanel = $("dashboard-panel");
const userLabel = $("user-label");
const signOutButton = $("sign-out");

function showMessage(text, type = "info") {
  message.textContent = text;
  message.className = `portal-message ${type}`;
  message.hidden = false;
}

function hidePanels() {
  [loginPanel, recoveryPanel, resetPanel, dashboardPanel].forEach((panel) => {
    if (panel) panel.hidden = true;
  });
}

function showPanel(panel) {
  hidePanels();
  if (panel) panel.hidden = false;
}

function showLogin() {
  document.body.classList.remove("portal-admin-active");
  showPanel(loginPanel);
}

function showDashboard(email) {
  document.body.classList.add("portal-admin-active");
  showPanel(dashboardPanel);
  if (userLabel) userLabel.textContent = email || "Administrator";
}

async function verifyAdministrator(user) {
  if (!user?.id) {
    showLogin();
    showMessage("We could not verify this account. Please sign in again.", "error");
    return false;
  }

  const { data, error } = await client
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !data || data.role !== "admin") {
    await client.auth.signOut();
    showLogin();
    showMessage(
      "This account does not have administrator access. Please contact Amanzi Africa.",
      "error"
    );
    return false;
  }

  showDashboard(user.email);
  showMessage("Administrator sign-in verified. Your secure portal connection is active.", "success");
  // Load client names before reports so the register can resolve each report's
  // business label on its first render rather than briefly showing placeholders.
  await loadAssessmentClients();
  await loadSavedAssessments();
  return true;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  button.textContent = "Signing in…";
  message.hidden = true;

  try {
    const { data, error } = await client.auth.signInWithPassword({
      email: emailInput.value.trim(),
      password: passwordInput.value
    });
    if (error) throw error;
    await verifyAdministrator(data.user);
  } catch (error) {
    showMessage(error.message || "Unable to sign in. Please check your details and try again.", "error");
  } finally {
    button.disabled = false;
    button.textContent = "Sign in securely";
    passwordInput.value = "";
  }
});

$("forgot-password").addEventListener("click", (event) => {
  event.preventDefault();
  $("recovery-email").value = emailInput.value.trim();
  showPanel(recoveryPanel);
  message.hidden = true;
});

$("back-to-login").addEventListener("click", () => {
  showLogin();
  message.hidden = true;
});

$("recovery-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = event.currentTarget.querySelector('button[type="submit"]');
  button.disabled = true;
  button.textContent = "Requesting…";

  try {
    const redirectTo = `${window.location.origin}${window.location.pathname}?mode=reset`;
    const { error } = await client.auth.resetPasswordForEmail(
      $("recovery-email").value.trim(),
      { redirectTo }
    );
    if (error) throw error;

    showMessage(
      "If the address is registered, a password-reset email will be sent. Check your inbox and spam folder. If requests are rate-limited, wait before trying again.",
      "success"
    );
  } catch (error) {
    const rateLimited = /rate limit|too many requests/i.test(error.message || "");
    showMessage(
      rateLimited
        ? "Supabase is temporarily rate-limiting recovery emails. Please wait for the limit to clear before requesting another link."
        : (error.message || "We could not request a reset link. Please contact Amanzi Africa."),
      "error"
    );
  } finally {
    button.disabled = false;
    button.textContent = "Send password reset link";
  }
});

$("reset-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const first = $("new-password").value;
  const second = $("confirm-password").value;

  if (first !== second) {
    showMessage("The passwords do not match. Please check and try again.", "error");
    return;
  }

  const button = event.currentTarget.querySelector('button[type="submit"]');
  button.disabled = true;
  button.textContent = "Saving…";

  try {
    const { error } = await client.auth.updateUser({ password: first });
    if (error) throw error;

    await client.auth.signOut();
    $("reset-form").reset();
    showLogin();
    showMessage("Your password has been updated. You can now sign in.", "success");
    window.history.replaceState({}, document.title, window.location.pathname);
  } catch (error) {
    showMessage(
      error.message || "Unable to update the password. Request a fresh reset link or contact support.",
      "error"
    );
  } finally {
    button.disabled = false;
    button.textContent = "Save new password";
  }
});

signOutButton.addEventListener("click", async () => {
  signOutButton.disabled = true;
  try {
    const { error } = await client.auth.signOut();
    if (error) throw error;
    showLogin();
    showMessage("You have been signed out.", "info");
  } catch (error) {
    showMessage(error.message || "Unable to sign out. Please refresh the page and try again.", "error");
  } finally {
    signOutButton.disabled = false;
  }
});

// Keep this callback synchronous. Supabase auth callbacks should not await
// additional Supabase operations, which can cause auth-lock deadlocks.
client.auth.onAuthStateChange((event) => {
  if (event === "PASSWORD_RECOVERY") {
    showPanel(resetPanel);
    showMessage("Choose a new password for your account.", "info");
  }
});

(async function restoreSession() {
  if (new URLSearchParams(window.location.search).get("mode") === "reset") return;

  try {
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    if (data.session) await verifyAdministrator(data.session.user);
  } catch (error) {
    showLogin();
    showMessage(error.message || "Unable to restore your session. Please sign in again.", "error");
  }
})();


// Confidential internal assessment workspace. RPC functions are enabled only
// after the reviewed SQL in supabase/sql/internal_assessment_reports.sql is applied.
const assessmentDomains = {
  business_intelligence: {
    title: "Business Intelligence Report",
    description: "Business profile, operating model, commercial position, financial information quality and management resilience.",
    domains: [
      ["Ownership, governance & compliance",15],
      ["Business model & operating capacity",20],
      ["Commercial position & value chain",25],
      ["Financial performance & information quality",25],
      ["Management capability & resilience",15]
    ]
  },
  debt_transaction_risk: {
    title: "Debt & Transaction Risk Report",
    description: "Proposed financing structure, repayment path, affordability, counterparties, mitigants and execution evidence.",
    domains: [
      ["Purpose, structure & use of funds",15],
      ["Repayment source & cash conversion",25],
      ["Affordability & leverage",20],
      ["Transaction / counterparty performance",15],
      ["Tenor, security & risk mitigants",15],
      ["Evidence integrity & execution readiness",10]
    ]
  }
};
let activeAssessmentType = "business_intelligence";
let assessmentClients = [];
let activeReportRecord = null;

function ratingForScore(score) {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  if (score >= 50) return "E";
  return "F";
}
function renderAssessmentDomains() {
  const config = assessmentDomains[activeAssessmentType];
  $("report-type-description").textContent = config.description;
  $("report-domains").replaceChildren();
  config.domains.forEach(([name, weight], index) => {
    const card = document.createElement("div");
    card.className = "report-domain";
    const head = document.createElement("div");
    head.className = "report-domain-head";
    const title = document.createElement("strong");
    title.textContent = name;
    const weightLabel = document.createElement("small");
    weightLabel.textContent = weight + "% weight";
    head.append(title, weightLabel);
    const label = document.createElement("label");
    label.textContent = "Evidence-led score (0–5; leave blank if not assessed)";
    label.htmlFor = "domain-score-" + index;
    const select = document.createElement("select");
    select.id = "domain-score-" + index;
    select.dataset.domainScore = String(index);
    select.required = false;
    select.innerHTML = '<option value="">Not assessed</option><option value="0">0 — Absent / not evidenced</option><option value="1">1 — Materially weak</option><option value="2">2 — Weak / inconsistent</option><option value="3">3 — Adequate, with gaps</option><option value="4">4 — Strong and supported</option><option value="5">5 — Current and corroborated</option>';
    const evidenceLabel = document.createElement("label");
    evidenceLabel.textContent = "Evidence, findings and limitations";
    evidenceLabel.htmlFor = "domain-evidence-" + index;
    const evidence = document.createElement("textarea");
    evidence.id = "domain-evidence-" + index;
    evidence.rows = 3;
    evidence.placeholder = "Record source, period, verification status and analyst observation.";
    card.append(head, label, select, evidenceLabel, evidence);
    $("report-domains").append(card);
  });
}
function linesFromField(id) {
  return $(id).value.split("\n").map(value => value.trim()).filter(Boolean);
}
async function loadAssessmentClients() {
  const select = $("report-client");
  select.innerHTML = '<option value="">Loading client records…</option>';
  const { data, error } = await client.from("clients")
    .select("id,client_name,organisation_name,email")
    .order("created_at", { ascending: false });
  if (error) {
    select.innerHTML = '<option value="">Client list unavailable</option>';
    showMessage("The client list could not be loaded. Check administrator table permissions: " + error.message, "error");
    return;
  }
  assessmentClients = data || [];
  select.innerHTML = '<option value="">Choose a client / business</option>';
  assessmentClients.forEach(record => {
    const option = document.createElement("option");
    option.value = record.id;
    option.textContent = [record.organisation_name || record.client_name, record.email].filter(Boolean).join(" — ");
    select.append(option);
  });
}
async function loadSavedAssessments() {
  const target = $("saved-report-list");
  target.replaceChildren();
  const { data, error } = await client.rpc("admin_list_internal_assessments", {
    p_client_id: null,
    p_assessment_type: null
  });
  if (error) {
    const note = document.createElement("p");
    note.className = "portal-muted";
    note.textContent = "The secure report register is awaiting the database migration. " + error.message;
    target.append(note);
    return;
  }
  const reports = Array.isArray(data) ? data : [];
  if (!reports.length) {
    const note = document.createElement("p");
    note.className = "portal-muted";
    note.textContent = "No internal assessments have been created yet.";
    target.append(note);
    return;
  }
  reports.slice(0, 20).forEach(report => {
    const record = assessmentClients.find(item => item.id === report.client_id);
    const item = document.createElement("div");
    item.className = "saved-report-item";
    const title = document.createElement("strong");
    title.textContent = report.report_reference + " · " + (assessmentDomains[report.assessment_type]?.title || report.assessment_type);
    const detail = document.createElement("span");
    detail.textContent = (record?.organisation_name || record?.client_name || "Client record") +
      " · " + (report.overall_rating || "Not rated") + " · " +
      (report.assessment_status || "draft") + " · " +
      new Date(report.created_at).toLocaleDateString();
    const viewButton = document.createElement("button");
    viewButton.type = "button";
    viewButton.className = "report-view-button";
    viewButton.dataset.assessmentId = report.id;
    viewButton.textContent = "View report";
    item.append(title, detail, viewButton);
    target.append(item);
  });
}
function appendPreviewText(parent, tag, value, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.textContent = value == null || value === "" ? "Not recorded" : String(value);
  parent.append(node);
  return node;
}
async function openInternalReport(assessmentId) {
  const target = $("report-preview-content");
  target.replaceChildren();
  $("report-preview").hidden = false;
  appendPreviewText(target, "p", "Loading confidential report…", "portal-muted");
  const { data, error } = await client.rpc("admin_get_internal_assessment", { p_assessment_id: assessmentId });
  target.replaceChildren();
  if (error || !data) {
    appendPreviewText(target, "p", "Unable to retrieve this report. " + (error?.message || ""), "portal-muted");
    return;
  }
  const report = Array.isArray(data) ? data[0] : data;
  activeReportRecord = report;
  $("mark-report-reviewed").disabled = report.assessment_status === "finalised" || report.assessment_status === "reviewed";
  $("finalise-internal-report").disabled = report.assessment_status !== "reviewed";
  const business = assessmentClients.find(item => item.id === report.client_id);
  const reportTitle = assessmentDomains[report.assessment_type]?.title || report.assessment_type;
  appendPreviewText(target, "div", "AMANZI AFRICA • CONFIDENTIAL INTERNAL WORKING PAPER", "section-kicker");
  appendPreviewText(target, "h3", reportTitle);
  appendPreviewText(target, "p", report.report_reference + " · " + (business?.organisation_name || business?.client_name || "Client record"));
  appendPreviewText(target, "p", "Status: " + report.assessment_status + " | Rating: " + (report.overall_rating || "Not assessed") + " | Score: " + (report.overall_score ?? "N/A") + " / 100 | Risk: " + (report.risk_band || "Not assessed"));
  appendPreviewText(target, "h4", "Executive summary");
  appendPreviewText(target, "p", report.report_data?.executive_summary || "No summary recorded.");
  appendPreviewText(target, "h4", "Domain assessment");
  const domainList = document.createElement("ul");
  (report.report_data?.domains || []).forEach(domain => {
    const li = document.createElement("li");
    li.textContent = domain.name + " (" + domain.weight + "%): " + domain.score + "/5. " + (domain.evidence || "No evidence note recorded.");
    domainList.append(li);
  });
  target.append(domainList);
  const sections = [
    ["Risk flags", report.risk_flags],
    ["Evidence gaps", report.evidence_gaps],
    ["Recommendations", report.recommendations]
  ];
  sections.forEach(([heading, entries]) => {
    appendPreviewText(target, "h4", heading);
    const list = document.createElement("ul");
    (Array.isArray(entries) ? entries : []).forEach(entry => {
      const li = document.createElement("li");
      li.textContent = typeof entry === "string" ? entry : (entry.description || JSON.stringify(entry));
      list.append(li);
    });
    if (!list.children.length) appendPreviewText(target, "p", "None recorded.");
    else target.append(list);
  });
  appendPreviewText(target, "p", "Internal triage only. Not an external credit rating, financing approval or offer.", "report-print-disclaimer");
}
$("saved-report-list")?.addEventListener("click", event => {
  const button = event.target.closest("[data-assessment-id]");
  if (button) openInternalReport(button.dataset.assessmentId);
});
$("print-internal-report")?.addEventListener("click", async () => {
  if (!activeReportRecord?.id) return;
  const { error } = await client.rpc("admin_record_internal_assessment_export", {
    p_assessment_id: activeReportRecord.id
  });
  if (error) {
    showMessage("The report export could not be recorded, so printing was paused. " + error.message, "error");
    return;
  }
  window.print();
});

async function updateInternalReportStatus(nextStatus) {
  if (!activeReportRecord?.id) return;
  const button = nextStatus === "reviewed" ? $("mark-report-reviewed") : $("finalise-internal-report");
  button.disabled = true;
  try {
    const { data, error } = await client.rpc("admin_update_internal_assessment", {
      p_assessment_id: activeReportRecord.id,
      p_assessment_status: nextStatus,
      p_overall_score: activeReportRecord.overall_score,
      p_overall_rating: activeReportRecord.overall_rating,
      p_risk_band: activeReportRecord.risk_band,
      p_risk_flags: activeReportRecord.risk_flags || [],
      p_evidence_gaps: activeReportRecord.evidence_gaps || [],
      p_recommendations: activeReportRecord.recommendations || [],
      p_report_data: activeReportRecord.report_data || {}
    });
    if (error || data !== true) {
      showMessage(
        error
          ? "Report status was not changed. " + error.message
          : "The report could not be moved to that status. Refresh the report and check its current status.",
        "error"
      );
      button.disabled = false;
      return;
    }
    showMessage(nextStatus === "reviewed" ? "Report marked as reviewed. It can now be finalised." : "Report finalised and locked against further edits.", "success");
    await loadSavedAssessments();
    await openInternalReport(activeReportRecord.id);
  } catch (error) {
    button.disabled = false;
    showMessage("The report status could not be updated because the connection failed. Please refresh the report and try again.", "error");
  }
}
$("mark-report-reviewed")?.addEventListener("click", () => updateInternalReportStatus("reviewed"));
$("finalise-internal-report")?.addEventListener("click", () => updateInternalReportStatus("finalised"));

document.querySelectorAll(".report-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    activeAssessmentType = tab.dataset.reportType;
    document.querySelectorAll(".report-tab").forEach(item => item.classList.toggle("active", item === tab));
    renderAssessmentDomains();
  });
});
$("internal-report-form")?.addEventListener("submit", async event => {
  event.preventDefault();
  const button = $("save-report");
  const clientId = $("report-client").value;
  if (!clientId) {
    showMessage("Choose a client before saving this internal report.", "error");
    return;
  }
  const config = assessmentDomains[activeAssessmentType];
  const domainRows = config.domains.map(([name, weight], index) => ({
    name,
    weight,
    score: $("domain-score-" + index).value === "" ? null : Number($("domain-score-" + index).value),
    evidence: $("domain-evidence-" + index).value.trim()
  }));
  const fullyAssessed = domainRows.every(row => row.score !== null);
  const score = fullyAssessed
    ? domainRows.reduce((sum, row) => sum + (row.score / 5) * row.weight, 0)
    : null;
  const flags = linesFromField("report-flags").map(description => ({
    description, severity: $("report-risk-band").value, source: "Assessor entry", status: "requires review"
  }));
  const gaps = linesFromField("report-gaps");
  const recommendations = linesFromField("report-recommendations");
  const reference = "AA-" + (activeAssessmentType === "business_intelligence" ? "BI" : "DTR") +
    "-" + new Date().toISOString().slice(0,10).replaceAll("-","") + "-" +
    crypto.randomUUID().slice(0,8).toUpperCase();
  const reportData = {
    methodology: "Internal weighted evidence-led triage; domain scale 0–5",
    domains: domainRows,
    executive_summary: $("report-summary").value.trim(),
    limitations: "Internal working assessment only. Not a credit decision, external rating or financing offer.",
    risk_band: $("report-risk-band").value
  };
  button.disabled = true;
  button.textContent = "Saving securely…";
  try {
    const { data, error } = await client.rpc("admin_create_internal_assessment", {
      p_report_reference: reference,
      p_client_id: clientId,
      p_enquiry_id: null,
      p_assessment_type: activeAssessmentType,
      p_overall_score: score === null ? null : Number(score.toFixed(2)),
      p_overall_rating: score === null ? null : ratingForScore(score),
      p_risk_band: $("report-risk-band").value,
      p_risk_flags: flags,
      p_evidence_gaps: gaps,
      p_recommendations: recommendations,
      p_report_data: reportData
    });
    if (error) throw error;
    event.currentTarget.reset();
    renderAssessmentDomains();
    showMessage("Internal draft " + reference + " saved" + (score === null ? " as not assessed" : " with an indicative " + ratingForScore(score) + " rating") + ". It remains confidential and requires human review.", "success");
    await loadSavedAssessments();
  } catch (error) {
    showMessage("The report was not saved. Confirm the reviewed database migration has been applied and try again. " + (error.message || ""), "error");
  } finally {
    button.disabled = false;
    button.textContent = "Save internal draft";
  }
});

renderAssessmentDomains();
