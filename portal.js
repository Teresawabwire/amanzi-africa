
// Amanzi Africa Client Portal — Administrator workspace
// Uses the Supabase publishable key in the browser. Never add a service-role key here.

const SUPABASE_URL = "https://ycerajvpuvhesmoigmms.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_oF7uTBv1aeHvupZJCb_WIg_r0LRzGEr";
const DOCUMENT_BUCKET = "client-documents";
const PORTAL_MODE = document.body.dataset.portalMode || "admin";

const { createClient } = supabase;
const client = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const form = document.getElementById("login-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const message = document.getElementById("portal-message");
const loginPanel = document.getElementById("login-panel");
const dashboardPanel = document.getElementById("dashboard-panel");

function showMessage(text, type = "info") {
  message.textContent = text;
  message.className = `portal-message ${type}`;
  message.hidden = false;
}

function showLogin() {
  loginPanel.hidden = false;
  dashboardPanel.hidden = true;
  document.querySelector(".portal-main")?.classList.remove("aa-admin-mode");
}

function attachPasswordUpdateForm(formId) {
  const passwordForm = document.getElementById(formId);
  if (!passwordForm) return;
  passwordForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const password = passwordForm.querySelector('[name="new_password"]')?.value || "";
    const confirmation = passwordForm.querySelector('[name="confirm_password"]')?.value || "";
    if (password.length < 8) {
      showMessage("Use a password with at least 8 characters.", "error");
      return;
    }
    if (password !== confirmation) {
      showMessage("The two passwords do not match.", "error");
      return;
    }
    const button = passwordForm.querySelector('button[type="submit"]');
    if (button) { button.disabled = true; button.textContent = "Updating…"; }
    const { error } = await client.auth.updateUser({ password });
    if (button) { button.disabled = false; button.textContent = "Update password"; }
    if (error) {
      showMessage("Your password could not be updated: " + error.message, "error");
      return;
    }
    passwordForm.reset();
    showMessage("Your password has been updated successfully.", "success");
  });
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function money(value, currency = "KES") {
  const amount = Number(value || 0);
  return `${escapeHTML(currency)} ${amount.toLocaleString("en-KE", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  })}`;
}

function dateLabel(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? escapeHTML(value) :
    date.toLocaleDateString("en-KE", { year: "numeric", month: "short", day: "numeric" });
}

function dateTimeLabel(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? escapeHTML(value) :
    date.toLocaleString("en-KE", {
      year: "numeric", month: "short", day: "numeric",
      hour: "2-digit", minute: "2-digit"
    });
}

function injectWorkspaceStyles() {
  if (document.getElementById("amanzi-workspace-styles")) return;
  const style = document.createElement("style");
  style.id = "amanzi-workspace-styles";
  style.textContent = `
    .portal-main.aa-admin-mode{display:block;width:min(98vw,1720px);max-width:1720px;min-height:0;margin:0 auto;padding:34px clamp(18px,3vw,48px) 64px;box-sizing:border-box}
    .portal-main.aa-admin-mode>.portal-intro{display:none}
    .portal-main.aa-admin-mode>.portal-card{width:100%;max-width:none;margin:0;padding:clamp(18px,2.2vw,34px);box-sizing:border-box;border-top:4px solid #b8860b;box-shadow:0 18px 48px #00382012}
    .portal-main.aa-admin-mode .portal-card-mark,.portal-main.aa-admin-mode .portal-card>.section-kicker,.portal-main.aa-admin-mode .portal-card>h2,.portal-main.aa-admin-mode .portal-card>.portal-muted,.portal-main.aa-admin-mode .portal-card>.portal-help{display:none}
    .aa-workspace{margin-top:0;color:#173b29}
    .aa-topbar{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;margin:4px 0 20px;padding-bottom:16px;border-bottom:1px solid #e0e9e2}
    .aa-topbar h3{font:700 23px var(--serif);margin:0;color:#003820;letter-spacing:-.3px}
    .aa-nav{display:flex;gap:8px;flex-wrap:wrap;margin:18px 0 22px;border-bottom:1px solid #dce7df;padding-bottom:14px}
    .aa-nav button,.aa-btn{border:1px solid #cbd8ce;background:#fff;color:#17432d;padding:9px 14px;border-radius:3px;font:600 12px var(--sans);cursor:pointer;transition:background .15s ease,border-color .15s ease}
    .aa-nav button:hover,.aa-btn:hover{border-color:#98c8a8;background:#f4f8f5}
    .aa-nav button.active,.aa-btn.primary{background:#003820;color:#fff;border-color:#003820}
    .aa-nav button.active{box-shadow:inset 0 -2px 0 #b8860b}
    .aa-btn.gold{background:#b8860b;color:#fff;border-color:#b8860b}
    .aa-btn:disabled{opacity:.55;cursor:wait}
    .aa-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin:16px 0}
    .aa-stat{background:#f4f8f5;border:1px solid #e0e9e2;padding:18px;border-radius:3px}
    .aa-stat span{display:block;font-size:11px;color:#66766b}
    .aa-stat strong{display:block;font:700 24px var(--serif);color:#003820;margin-top:7px}
    .aa-panel{background:#fff;border:1px solid #e0e9e2;padding:clamp(14px,1.5vw,22px);margin:15px 0;border-radius:3px;box-shadow:0 4px 16px #00382008}
    .aa-panel h4{font:700 17px var(--serif);margin:0 0 14px;color:#003820}
    .aa-form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
    .aa-field label{display:block;font-size:11px;font-weight:700;color:#17432d;margin:0 0 5px}
    .aa-field input,.aa-field select,.aa-field textarea{width:100%;box-sizing:border-box;border:1px solid #cbd8ce;padding:10px;background:#fff;color:#173b29;font:13px var(--sans);border-radius:2px}
    .aa-field.full{grid-column:1/-1}
    .aa-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:13px}
    .aa-table-wrap{width:100%;overflow-x:auto;border:1px solid #e7eee9;border-radius:3px}
    .aa-table{width:100%;border-collapse:collapse;font-size:12px;min-width:780px}
    .aa-table th,.aa-table td{text-align:left;padding:12px 10px;border-bottom:1px solid #e7eee9;vertical-align:middle}
    .aa-table th{font-size:10px;text-transform:uppercase;letter-spacing:.05em;color:#66766b;background:#f4f8f5;white-space:nowrap}
    .aa-table td:last-child{min-width:270px}
    .aa-table td:last-child .aa-actions{flex-wrap:wrap;white-space:normal}
    .aa-table td:last-child .aa-btn{padding:8px 11px;font-size:11px;white-space:nowrap;flex:0 0 auto}
    .aa-empty{padding:22px;text-align:center;color:#758278;font-size:12px;background:#f7faf7}
    .aa-note{font-size:11px;color:#69776d;line-height:1.6}
    .aa-status{display:inline-block;padding:4px 8px;background:#edf4ef;color:#28583b;font-size:10px;border-radius:2px}
    .aa-section-title{font:700 19px var(--serif);color:#003820;margin:8px 0 12px}
    @media(max-width:850px){.portal-main.aa-admin-mode{width:100%;padding:24px 14px 48px}.aa-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.aa-table td:last-child .aa-actions{flex-wrap:wrap;white-space:normal}}
    @media(max-width:650px){.aa-form-grid{grid-template-columns:1fr}.aa-field.full{grid-column:auto}.aa-panel{padding:13px}.aa-topbar h3{font-size:20px}}
  `;
  document.head.appendChild(style);
}

let workspaceData = {
  clients: [],
  engagements: [],
  payments: [],
  invoices: [],
  documents: [],
  services: [],
  enquiries: [],
  notifications: []
};

let activeSection = "overview";
let documentPage = 0;
const DOCUMENT_PAGE_SIZE = 20;

function workspaceShell(email) {
  dashboardPanel.hidden = false;
  loginPanel.hidden = true;
  document.querySelector(".portal-main")?.classList.add("aa-admin-mode");
  injectWorkspaceStyles();
  dashboardPanel.innerHTML = `
    <div class="portal-welcome">Signed in as <strong>${escapeHTML(email || "Administrator")}</strong></div>
    <div class="aa-workspace">
      <div class="aa-topbar">
        <h3>Amanzi Africa | Administrator</h3>
        <div class="aa-actions">
          <button id="aa-governance-file" class="aa-btn primary" type="button">File signed governance documents</button>
          <button id="aa-sign-out" class="aa-btn" type="button">Sign out</button>
        </div>
      </div>
      <nav class="aa-nav" aria-label="Administrator workspace">
        <button type="button" data-section="overview" class="active">Overview</button>
        <button type="button" data-section="enquiries">Enquiries</button>
        <button type="button" data-section="clients">Clients</button>
        <button type="button" data-section="engagements">Engagements</button>
        <button type="button" data-section="documents">Documents</button>
        <button type="button" data-section="payments">Payments</button>
        <button type="button" data-section="services">Services</button>
      </nav>
      <details class="aa-panel aa-password-panel">
        <summary>Change your administrator password</summary>
        <form id="aa-admin-password-form" class="aa-form-grid">
          <div class="aa-field"><label for="aa-admin-new-password">New password</label><input id="aa-admin-new-password" name="new_password" type="password" minlength="8" autocomplete="new-password" required></div>
          <div class="aa-field"><label for="aa-admin-confirm-password">Confirm new password</label><input id="aa-admin-confirm-password" name="confirm_password" type="password" minlength="8" autocomplete="new-password" required></div>
          <div class="aa-actions"><button class="aa-btn primary" type="submit">Update password</button></div>
        </form>
      </details>
      <div id="aa-content"><div class="aa-empty">Loading your workspace…</div></div>
    </div>
  `;

  dashboardPanel.querySelector("#aa-governance-file").addEventListener("click", async (event) => {
    const button = event.currentTarget;
    if (!window.confirm("Retrieve the two completed DocuSign envelopes and file the four signed governance PDFs/certificates in Amanzi's private governance repository?")) return;
    button.disabled = true;
    button.textContent = "Retrieving and verifying…";
    showMessage("Governance document filing has started. Keep this page open until it completes.", "info");
    try {
      const { data, error } = await client.functions.invoke("governance-document-control", {
        body: { action: "file_approved_governance_envelopes" }
      });
      if (error || !data?.success) {
        throw new Error(data?.error || error?.message || "The filing service did not confirm completion.");
      }
      const count = Array.isArray(data.artifacts) ? data.artifacts.length : 0;
      showMessage(`Filing verified: ${count} governance artifacts stored in private governance storage under ${data.controlledReference}. Review the register before closing this task.`, "success");
    } catch (error) {
      showMessage("Governance filing was not confirmed: " + (error?.message || "Unexpected error. Check the service logs before retrying."), "error");
    } finally {
      button.disabled = false;
      button.textContent = "File signed governance documents";
    }
  });

  dashboardPanel.querySelector("#aa-sign-out").addEventListener("click", async () => {
    await client.auth.signOut();
    showLogin();
    showMessage("You have been signed out.", "info");
  });

  dashboardPanel.querySelectorAll("[data-section]").forEach((button) => {
    button.addEventListener("click", () => renderSection(button.dataset.section));
  });
  attachPasswordUpdateForm("aa-admin-password-form");
}


async function clientWorkspaceShell(user, clientRecord) {
  dashboardPanel.hidden = false;
  loginPanel.hidden = true;
  document.querySelector(".portal-main")?.classList.add("aa-admin-mode");
  injectWorkspaceStyles();
  dashboardPanel.innerHTML = `
    <div class="portal-welcome">Signed in as <strong>${escapeHTML(user.email || clientRecord.email || "Client")}</strong></div>
    <div class="aa-workspace">
      <div class="aa-topbar">
        <div><h3>Amanzi Africa | Client Portal</h3><p class="aa-note">${escapeHTML(clientRecord.organisation_name || clientRecord.client_name || "Your business")}</p></div>
        <button id="aa-client-sign-out" class="aa-btn" type="button">Sign out</button>
      </div>
      <details class="aa-panel aa-password-panel">
        <summary>Set or change your client-portal password</summary>
        <p class="aa-note">For first-time access, choose a password you will use for future sign-ins. You can change it again here.</p>
        <form id="aa-client-password-form" class="aa-form-grid">
          <div class="aa-field"><label for="aa-client-new-password">New password</label><input id="aa-client-new-password" name="new_password" type="password" minlength="8" autocomplete="new-password" required></div>
          <div class="aa-field"><label for="aa-client-confirm-password">Confirm new password</label><input id="aa-client-confirm-password" name="confirm_password" type="password" minlength="8" autocomplete="new-password" required></div>
          <div class="aa-actions"><button class="aa-btn primary" type="submit">Update password</button></div>
        </form>
      </details>
      <div id="aa-client-content"><div class="aa-empty">Loading your secure client information…</div></div>
    </div>
  `;
  dashboardPanel.querySelector("#aa-client-sign-out").addEventListener("click", async () => {
    await client.auth.signOut();
    showLogin();
    showMessage("You have been signed out.", "info");
  });
  attachPasswordUpdateForm("aa-client-password-form");
  await loadClientWorkspace(clientRecord);
}

async function loadClientWorkspace(clientRecord) {
  const content = document.getElementById("aa-client-content");
  if (!content) return;
  content.innerHTML = '<div class="aa-empty">Loading your secure client information…</div>';

  const [engagementResult, documentResult] = await Promise.all([
    client.from("engagements")
      .select("id,client_id,agreement_reference,agreement_status,total_service_fee,currency,signed_at,created_at")
      .eq("client_id", clientRecord.id),
    client.from("client_documents")
      .select("id,client_id,engagement_id,document_name,storage_path,document_type,uploaded_at")
      .eq("client_id", clientRecord.id)
      .order("uploaded_at", { ascending: false })
  ]);

  if (engagementResult.error || documentResult.error) {
    showMessage("We could not load part of your portal information. Please contact Amanzi Africa.", "error");
    content.innerHTML = '<div class="aa-empty">Your information could not be loaded. Please try again later or contact portal support.</div>';
    return;
  }

  const engagements = engagementResult.data || [];
  const documents = documentResult.data || [];
  let payments = [];
  if (engagements.length) {
    const paymentResult = await client.from("payment_schedule")
      .select("id,engagement_id,installment_number,amount,due_date,payment_status,paid_at")
      .in("engagement_id", engagements.map(item => item.id));
    if (paymentResult.error) {
      showMessage("Your payment schedule could not be loaded. Please contact Amanzi Africa.", "error");
    } else {
      payments = paymentResult.data || [];
    }
  }

  const outstanding = payments
    .filter(item => String(item.payment_status || "").toLowerCase() !== "paid")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const onboardingStages = [
    { label: "Company KYC", complete: documents.some(item => item.document_type === "company_kyc") },
    { label: "Director KYC", complete: documents.some(item => item.document_type === "individual_kyc") },
    { label: "Financial information", complete: documents.some(item => item.document_type === "financial") },
    { label: "Transaction documents", complete: documents.some(item => item.document_type === "transaction") },
    { label: "Signed engagement", complete: engagements.some(item => item.signed_at || ["signed", "active"].includes(String(item.agreement_status || "").toLowerCase())) }
  ];
  const completedStages = onboardingStages.filter(item => item.complete).length;
  const onboardingProgress = Math.round((completedStages / onboardingStages.length) * 100);

  content.innerHTML = `
    <section class="aa-panel aa-onboarding-progress">
      <h4>Onboarding progress</h4>
      <div class="aa-progress-layout">
        <div class="aa-progress-ring" style="--progress:${onboardingProgress}%">
          <strong>${onboardingProgress}%</strong>
        </div>
        <div class="aa-progress-list">
          <p class="aa-note">${completedStages} of ${onboardingStages.length} onboarding milestones recorded. Your Amanzi advisor may request additional information where required.</p>
          <ul>${onboardingStages.map(stage => `<li><span>${escapeHTML(stage.label)}</span>${stage.complete ? '<span class="aa-status">Submitted</span>' : '<span class="aa-note">Outstanding</span>'}</li>`).join("")}</ul>
        </div>
      </div>
    </section>
    <h4 class="aa-section-title">Your business overview</h4>
    <div class="aa-grid">
      <div class="aa-stat"><span>Client status</span><strong style="font-size:18px">${escapeHTML(clientRecord.client_status || "—")}</strong></div>
      <div class="aa-stat"><span>Engagements</span><strong>${engagements.length}</strong></div>
      <div class="aa-stat"><span>Documents</span><strong>${documents.length}</strong></div>
      <div class="aa-stat"><span>Scheduled balance*</span><strong style="font-size:18px">${money(outstanding)}</strong></div>
    </div>
    <section class="aa-panel">
      <h4>Your engagements</h4>
      ${engagements.length ? `<div class="aa-table-wrap"><table class="aa-table"><thead><tr><th>Agreement reference</th><th>Status</th><th>Service fee</th><th>Created</th></tr></thead><tbody>${engagements.map(item => `<tr><td>${escapeHTML(item.agreement_reference || "—")}</td><td><span class="aa-status">${escapeHTML(item.agreement_status || "—")}</span></td><td>${money(item.total_service_fee, item.currency || "KES")}</td><td>${dateLabel(item.created_at)}</td></tr>`).join("")}</tbody></table></div>` : '<div class="aa-empty">No engagements have been added to your account yet.</div>'}
    </section>
    <section class="aa-panel">
      <h4>Your payment schedule</h4>
      ${payments.length ? `<div class="aa-table-wrap"><table class="aa-table"><thead><tr><th>Instalment</th><th>Amount</th><th>Due date</th><th>Status</th><th>Paid date</th></tr></thead><tbody>${payments.map(item => { const engagement = engagements.find(row => row.id === item.engagement_id); return `<tr><td>${escapeHTML(item.installment_number ?? "—")}</td><td>${money(item.amount, engagement?.currency || "KES")}</td><td>${dateLabel(item.due_date)}</td><td><span class="aa-status">${escapeHTML(item.payment_status || "pending")}</span></td><td>${dateLabel(item.paid_at)}</td></tr>`; }).join("")}</tbody></table></div>` : '<div class="aa-empty">No payment instalments have been scheduled yet.</div>'}
      <p class="aa-note">*This is the balance of scheduled instalments not marked as paid. For payment confirmation or reconciliation, contact Amanzi Africa.</p>
    </section>
    <section class="aa-panel">
      <h4>Submit documents securely</h4>
      <p class="aa-note">Upload requested company, director, financial or transaction documents. Files are private and linked to your client record. Maximum 10 MB per file.</p>
      <form id="aa-client-document-form">
        <div class="aa-form-grid">
          <div class="aa-field"><label for="aa-client-document-type">Document category</label><select id="aa-client-document-type"><option value="company_kyc">Company KYC</option><option value="individual_kyc">Individual KYC</option><option value="financial">Financial information</option><option value="transaction">Transaction / contract</option><option value="other">Other</option></select></div>
          <div class="aa-field"><label for="aa-client-document-file">Choose file *</label><input id="aa-client-document-file" type="file" required accept=".pdf,.jpg,.jpeg,.png,.webp,.xlsx,.xls,.doc,.docx"></div>
        </div>
        <div class="aa-actions"><button class="aa-btn primary" type="submit">Upload privately</button></div>
      </form>
    </section>
    <section class="aa-panel">
      <h4>Your private documents</h4>
      ${documents.length ? `<div class="aa-table-wrap"><table class="aa-table"><thead><tr><th>Document</th><th>Category</th><th>Uploaded</th><th>Action</th></tr></thead><tbody>${documents.map(item => `<tr><td>${escapeHTML(item.document_name)}</td><td>${escapeHTML(item.document_type || "—")}</td><td>${dateTimeLabel(item.uploaded_at)}</td><td><div class="aa-actions" style="margin:0"><button type="button" class="aa-btn" data-client-view="${escapeHTML(item.id)}">View</button><button type="button" class="aa-btn" data-client-download="${escapeHTML(item.id)}">Download</button></div></td></tr>`).join("")}</tbody></table></div>` : '<div class="aa-empty">No documents have been shared with you yet.</div>'}
    </section>
    <p class="aa-note">For changes to your engagement, payment records or account details, contact <a href="mailto:amanziafrica@outlook.com">Amanzi Africa support</a>.</p>
  `;

  const uploadForm = content.querySelector("#aa-client-document-form");
  uploadForm?.addEventListener("submit", async event => {
    event.preventDefault();
    const button = uploadForm.querySelector('button[type="submit"]');
    const file = content.querySelector("#aa-client-document-file").files[0];
    const documentType = content.querySelector("#aa-client-document-type").value;
    if (!file) return;
    const validationError = validateDocumentFile(file);
    if (validationError) { showMessage(validationError, "error"); return; }
    button.disabled = true;
    button.textContent = "Uploading…";
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const storagePath = `${clientRecord.id}/client-${Date.now()}-${safeName}`;
    const { error: uploadError } = await client.storage.from(DOCUMENT_BUCKET)
      .upload(storagePath, file, { upsert: false, contentType: file.type || undefined });
    if (uploadError) {
      button.disabled = false; button.textContent = "Upload privately";
      showMessage(`Upload failed: ${uploadError.message}`, "error");
      return;
    }
    const { error: recordError } = await client.from("client_documents").insert({
      client_id: clientRecord.id,
      document_name: file.name,
      storage_path: storagePath,
      document_type: documentType
    });
    if (recordError) {
      await client.storage.from(DOCUMENT_BUCKET).remove([storagePath]);
      button.disabled = false; button.textContent = "Upload privately";
      showMessage(`The file could not be registered: ${recordError.message}`, "error");
      return;
    }
    showMessage("Your document was uploaded securely.", "success");
    await loadClientWorkspace(clientRecord);
  });

  content.querySelectorAll("[data-client-view], [data-client-download]").forEach(button => {
    button.addEventListener("click", async () => {
      const record = documents.find(item => item.id === (button.dataset.clientView || button.dataset.clientDownload));
      if (!record) return;
      const viewing = Boolean(button.dataset.clientView);
      button.disabled = true;
      button.textContent = "Preparing…";
      if (viewing) {
        const { data, error } = await client.storage.from(DOCUMENT_BUCKET).createSignedUrl(record.storage_path, 60);
        button.disabled = false; button.textContent = "View";
        if (error || !data?.signedUrl) { showMessage("Unable to open this document securely.", "error"); return; }
        window.open(data.signedUrl, "_blank", "noopener,noreferrer");
      } else {
        const { data, error } = await client.storage.from(DOCUMENT_BUCKET).download(record.storage_path);
        button.disabled = false; button.textContent = "Download";
        if (error) { showMessage("Unable to download this document.", "error"); return; }
        const url = URL.createObjectURL(data);
        const link = document.createElement("a");
        link.href = url; link.download = record.document_name || "client-document";
        document.body.appendChild(link); link.click(); link.remove();
        URL.revokeObjectURL(url);
      }
    });
  });
}

async function verifyAdministrator(user) {
  const { data, error } = await client
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  if (error || !data) {
    await client.auth.signOut();
    showLogin();
    showMessage("Your account profile could not be verified. Please contact Amanzi Africa support.", "error");
    return false;
  }

  if (data.role === "admin" && PORTAL_MODE === "admin") {
    workspaceShell(user.email);
    showMessage("Administrator sign-in verified. Your secure portal connection is active.", "success");
    await loadWorkspaceData();
    return true;
  }

  if (PORTAL_MODE === "admin") {
    await client.auth.signOut();
    showLogin();
    showMessage("This is the administrator sign-in. Please use the Client Login link for client account access.", "error");
    return false;
  }

  if (data.role === "admin" && PORTAL_MODE === "client") {
    await client.auth.signOut();
    showLogin();
    showMessage("Administrator accounts cannot access the client portal. Please use the administrator sign-in page.", "error");
    return false;
  }

  const { data: clientRecord, error: clientError } = await client
    .from("clients")
    .select("id,user_id,client_name,organisation_name,email,client_status")
    .eq("user_id", user.id)
    .maybeSingle();

  if (clientError || !clientRecord) {
    await client.auth.signOut();
    showLogin();
    showMessage("This account is not yet linked to an Amanzi Africa client record. Please contact Amanzi Africa to activate your access.", "error");
    return false;
  }

  if (clientRecord.client_status === "inactive") {
    await client.auth.signOut();
    showLogin();
    showMessage("This client portal account is currently inactive. Please contact Amanzi Africa for assistance.", "error");
    return false;
  }

  await clientWorkspaceShell(user, clientRecord);
  showMessage("Client access verified. Your private portal is ready.", "success");
  return true;
}

async function loadWorkspaceData() {
  const content = document.getElementById("aa-content");
  if (content) content.innerHTML = '<div class="aa-empty">Loading dashboard information…</div>';

  const results = await Promise.all([
    client.from("clients").select("id,user_id,client_name,organisation_name,email,phone,country,registration_number,client_status,portal_invited_at,created_at").order("created_at", { ascending: false }),
    client.from("engagements").select("id,client_id,agreement_reference,agreement_status,total_service_fee,currency,signed_at,created_at"),
    client.from("payment_schedule").select("id,engagement_id,installment_number,amount,due_date,payment_status,paid_at"),
    client.from("invoices").select("id,invoice_number,payment_schedule_id,engagement_id,client_id,amount,currency,issue_date,due_date,invoice_status,created_at").order("created_at", { ascending: false }),
    client.from("client_documents").select("id,client_id,engagement_id,document_name,storage_path,document_type,uploaded_at").order("uploaded_at", { ascending: false }),
    client.from("services").select("id,service_name,description,standard_fee,currency,active").order("service_name"),
    client.from("public_enquiries").select("id,client_id,full_name,client_type,organisation_name,email,phone,country,service_interest,message,status,created_at").order("created_at", { ascending: false }),
    client.from("admin_notifications").select("id,event_type,title,message,enquiry_id,client_id,is_read,created_at").order("created_at", { ascending: false }).limit(30)
  ]);

  const names = ["clients", "engagements", "payments", "invoices", "documents", "services", "enquiries", "notifications"];
  for (let index = 0; index < results.length; index += 1) {
    const { data, error } = results[index];
    if (error) {
      showMessage(`Unable to load ${names[index]}: ${error.message}`, "error");
      return;
    }
    workspaceData[names[index]] = data || [];
  }
  renderSection(activeSection);
}

function renderSection(section) {
  activeSection = section;
  dashboardPanel.querySelectorAll("[data-section]").forEach((button) => {
    button.classList.toggle("active", button.dataset.section === section);
  });

  const content = document.getElementById("aa-content");
  if (!content) return;

  const renderers = {
    overview: renderOverview,
    enquiries: renderEnquiries,
    clients: renderClients,
    engagements: renderEngagements,
    documents: renderDocuments,
    payments: renderPayments,
    services: renderServices
  };
  content.innerHTML = (renderers[section] || renderOverview)();
  if (section === "enquiries") attachEnquiryEvents();
  attachSectionEvents();
}

function renderOverview() {
  const outstanding = workspaceData.payments
    .filter((payment) => payment.payment_status !== "paid")
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  const activeEngagements = workspaceData.engagements
    .filter((item) => !["completed", "cancelled"].includes(String(item.agreement_status || "").toLowerCase())).length;

  return `
    <h4 class="aa-section-title">Workspace overview</h4>
    <div class="aa-grid">
      <div class="aa-stat"><span>New enquiries</span><strong>${workspaceData.enquiries.filter(item => item.status === "new").length}</strong></div>
      <div class="aa-stat"><span>Total clients</span><strong>${workspaceData.clients.length}</strong></div>
      <div class="aa-stat"><span>Active engagements*</span><strong>${activeEngagements}</strong></div>
      <div class="aa-stat"><span>Document records</span><strong>${workspaceData.documents.length}</strong></div>
      <div class="aa-stat"><span>Unpaid instalments</span><strong>${workspaceData.payments.filter(p => p.payment_status !== "paid").length}</strong></div>
    </div>
    <div class="aa-panel">
      <h4>Recent notifications</h4>
      ${workspaceData.notifications.length ? `<div class="aa-table-wrap"><table class="aa-table"><thead><tr><th>Received</th><th>Notification</th><th>Details</th><th>Status</th><th>Action</th></tr></thead><tbody>${workspaceData.notifications.slice(0, 8).map(item => `<tr><td>${dateTimeLabel(item.created_at)}</td><td><strong>${escapeHTML(item.title)}</strong></td><td>${escapeHTML(item.message)}</td><td><span class="aa-status">${item.is_read ? "Read" : "Unread"}</span></td><td>${item.is_read ? "—" : `<button type="button" class="aa-btn" data-read-notification="${escapeHTML(item.id)}">Mark read</button>`}</td></tr>`).join("")}</tbody></table></div>` : `<p class="aa-note">No notifications have been recorded yet.</p>`}
    </div>
    <div class="aa-panel">
      <h4>Outstanding scheduled payments</h4>
      <div class="aa-section-title">${money(outstanding)}</div>
      <p class="aa-note">Calculated from instalments whose payment status is not marked as paid. This is a scheduled balance, not a bank reconciliation.</p>
    </div>
    <div class="aa-panel">
      <h4>Recently added clients</h4>
      ${clientTable(workspaceData.clients.slice(0, 5))}
    </div>
    <p class="aa-note">*Engagements are counted as active unless their status is completed or cancelled. Confirm your preferred agreement-status values before operational use.</p>
  `;
}

function clientTable(clients, showDelete = false) {
  if (!clients.length) return '<div class="aa-empty">No client records have been added.</div>';
  return `
    <div class="aa-table-wrap"><table class="aa-table">
      <thead><tr><th>Client</th><th>Organisation</th><th>Email</th><th>Status</th><th>Created</th>${showDelete ? "<th>Action</th>" : ""}</tr></thead>
      <tbody>${clients.map((item) => `
        <tr>
          <td><strong>${escapeHTML(item.client_name)}</strong></td>
          <td>${escapeHTML(item.organisation_name || "—")}</td>
          <td>${escapeHTML(item.email || "—")}</td>
          <td><span class="aa-status">${escapeHTML(item.client_status || "—")}</span></td>
          <td>${dateLabel(item.created_at)}</td>
          ${showDelete ? `<td><div class="aa-actions" style="margin:0">
            <button type="button" class="aa-btn" data-client-status="${escapeHTML(item.id)}" data-next-status="${item.client_status === "inactive" ? "active" : "inactive"}">${item.client_status === "inactive" ? "Reactivate" : "Deactivate"}</button>
            <button type="button" class="aa-btn" data-delete-client="${escapeHTML(item.id)}">Delete</button>
            ${item.user_id ? '<span class="aa-status">Portal linked</span>' : item.portal_invited_at ? '<span class="aa-status">Invitation sent</span>' : item.email ? `<button type="button" class="aa-btn gold" data-client-invite="${escapeHTML(item.id)}">Invite login</button>` : '<span class="aa-note">Add email to invite</span>'}
          </div></td>` : ""}
        </tr>`).join("")}</tbody>
    </table></div>
  `;
}

function renderEnquiries() {
  const enquiries = workspaceData.enquiries;
  if (!enquiries.length) {
    return '<h4 class="aa-section-title">Prospective client enquiries</h4><div class="aa-empty">No public enquiries have been received yet. New submissions from the START HERE form will appear here.</div>';
  }
  return `
    <h4 class="aa-section-title">Prospective client enquiries (${enquiries.length})</h4>
    <p class="aa-note">Every enquiry is automatically linked to a prospective client record when submitted. Review the linked record and update follow-up status here.</p>
    <div class="aa-panel"><div class="aa-table-wrap"><table class="aa-table">
      <thead><tr><th>Received</th><th>Contact</th><th>Type / organisation</th><th>Interest</th><th>Contact details</th><th>Message</th><th>Client record</th><th>Follow-up status</th></tr></thead>
      <tbody>${enquiries.map(item => `
        <tr>
          <td>${dateTimeLabel(item.created_at)}</td>
          <td><strong>${escapeHTML(item.full_name)}</strong></td>
          <td>${escapeHTML(item.client_type)}<br>${escapeHTML(item.organisation_name || "—")}<br>${escapeHTML(item.country || "")}</td>
          <td>${escapeHTML(item.service_interest)}</td>
          <td><a href="mailto:${escapeHTML(item.email)}">${escapeHTML(item.email)}</a><br>${escapeHTML(item.phone)}</td>
          <td>${escapeHTML(item.message || "—")}</td>
          <td>${item.client_id ? `<span class="aa-status">Linked to client</span>` : `<span class="aa-note">Not linked yet</span>`}</td>
          <td>
            <select data-enquiry-status="${escapeHTML(item.id)}" aria-label="Update enquiry status">
              <option value="new" ${item.status === "new" ? "selected" : ""}>New</option>
              <option value="contacted" ${item.status === "contacted" ? "selected" : ""}>Contacted</option>
              <option value="qualified" ${item.status === "qualified" ? "selected" : ""}>Qualified</option>
              <option value="converted" ${item.status === "converted" ? "selected" : ""}>Converted</option>
              <option value="closed" ${item.status === "closed" ? "selected" : ""}>Closed</option>
            </select>
            ${item.status === "converted" ? '<span class="aa-status">Onboarding status recorded</span>' :
              item.status === "closed" ? '<span class="aa-note">Closed enquiry</span>' :
              `<div class="aa-actions"><button type="button" class="aa-btn primary" data-convert-enquiry="${escapeHTML(item.id)}">${item.client_id ? "Move client to onboarding" : "Link client record"}</button></div>`}
          </td>
        </tr>`).join("")}</tbody>
    </table></div></div>
  `;
}

function renderClients() {
  return `
    <h4 class="aa-section-title">Client management</h4>
    <div class="aa-panel">
      <h4>Register a client record</h4>
      <form id="aa-client-form">
        <div class="aa-form-grid">
          <div class="aa-field"><label for="aa-client-name">Client / contact name *</label><input id="aa-client-name" name="client_name" required maxlength="180"></div>
          <div class="aa-field"><label for="aa-org-name">Organisation name</label><input id="aa-org-name" name="organisation_name" maxlength="180"></div>
          <div class="aa-field"><label for="aa-client-email">Email</label><input id="aa-client-email" name="email" type="email" maxlength="254"></div>
          <div class="aa-field"><label for="aa-client-phone">Telephone</label><input id="aa-client-phone" name="phone" maxlength="50"></div>
          <div class="aa-field"><label for="aa-client-country">Country</label><input id="aa-client-country" name="country" value="Kenya" maxlength="100"></div>
          <div class="aa-field"><label for="aa-registration-number">Registration number</label><input id="aa-registration-number" name="registration_number" maxlength="100"></div>
          <div class="aa-field"><label for="aa-client-status">Client status</label><select id="aa-client-status" name="client_status"><option value="prospective">Prospective</option><option value="onboarding">Onboarding</option><option value="active">Active</option><option value="inactive">Inactive</option></select></div>
        </div>
        <div class="aa-actions"><button class="aa-btn primary" type="submit">Save client record</button></div>
      </form>
      <p class="aa-note">Save the client record first, then use “Invite login” in the register to send secure portal access. The account is linked automatically after email verification. Existing verified client accounts can also be linked safely.</p>
    </div>
    <div class="aa-panel">
      <h4>Client register (${workspaceData.clients.length})</h4>
      <div class="aa-field"><label for="aa-client-search">Search clients</label><input id="aa-client-search" type="search" placeholder="Search name, organisation or email"></div>
      <div id="aa-client-table" style="margin-top:12px">${clientTable(workspaceData.clients, true)}</div>
      <p class="aa-note">For safety, a client can only be permanently deleted when there are no linked documents, engagements, or client login. Remove documents first. Clients with a history should be marked inactive instead.</p>
    </div>
  `;
}

function renderEngagements() {
  const clientOptions = workspaceData.clients.map(item =>
    `<option value="${escapeHTML(item.id)}">${escapeHTML(item.client_name)}${item.organisation_name ? " — " + escapeHTML(item.organisation_name) : ""}</option>`
  ).join("");
  const serviceOptions = workspaceData.services.filter(item => item.active).map(item =>
    `<option value="${escapeHTML(item.id)}" data-standard-fee="${item.standard_fee == null ? "" : escapeHTML(item.standard_fee)}" data-service-name="${escapeHTML(item.service_name)}">${escapeHTML(item.service_name)}${item.standard_fee == null ? " — fee to be agreed" : " — " + money(item.standard_fee, item.currency || "KES")}</option>`
  ).join("");
  const table = workspaceData.engagements.length ? (() => {
    const clientNames = new Map(workspaceData.clients.map(item => [item.id, item.client_name]));
    return `<div class="aa-table-wrap"><table class="aa-table">
      <thead><tr><th>Client</th><th>Agreement reference</th><th>Status</th><th>Service fee</th><th>Success fee</th><th>Created</th></tr></thead>
      <tbody>${workspaceData.engagements.map(item => `
        <tr><td>${escapeHTML(clientNames.get(item.client_id) || "Unmatched client")}</td>
        <td>${escapeHTML(item.agreement_reference || "—")}</td>
        <td><span class="aa-status">${escapeHTML(item.agreement_status || "—")}</span></td>
        <td>${money(item.total_service_fee, item.currency || "KES")}</td>
        <td>${escapeHTML(item.success_fee_percent ?? 0)}%</td>
        <td>${dateLabel(item.created_at)}</td></tr>`).join("")}</tbody>
    </table></div>`;
  })() : '<div class="aa-empty">No engagements have been recorded yet.</div>';

  return `
    <h4 class="aa-section-title">Engagement register</h4>
    <div class="aa-panel">
      <h4>Create a client engagement</h4>
      <form id="aa-engagement-form">
        <div class="aa-form-grid">
          <div class="aa-field"><label for="aa-engagement-client">Client *</label><select id="aa-engagement-client" name="client_id" required><option value="">Select a client</option>${clientOptions}</select></div>
          <div class="aa-field"><label for="aa-engagement-service">Service *</label><select id="aa-engagement-service" name="service_id" required><option value="">Select a service</option>${serviceOptions}</select></div>
          <div class="aa-field"><label for="aa-engagement-reference">Agreement reference</label><input id="aa-engagement-reference" name="agreement_reference" maxlength="100" placeholder="Leave blank to generate automatically"></div>
          <div class="aa-field"><label for="aa-engagement-status">Agreement status *</label><select id="aa-engagement-status" name="agreement_status" required><option value="draft">Draft</option><option value="sent">Sent for signature</option><option value="signed">Signed</option><option value="active">Active</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></div>
          <div class="aa-field"><label for="aa-engagement-date">Agreement date</label><input id="aa-engagement-date" name="agreement_date" type="date"></div>
          <div class="aa-field"><label for="aa-engagement-fee">Agreed service fee *</label><input id="aa-engagement-fee" name="total_service_fee" type="number" min="0" step="0.01" required placeholder="Enter agreed fee"></div>
          <div class="aa-field"><label for="aa-engagement-success-fee">Success fee (%)</label><input id="aa-engagement-success-fee" name="success_fee_percent" type="number" min="0" max="100" step="0.01" value="0" required></div>
          <div class="aa-field"><label for="aa-engagement-currency">Currency</label><input id="aa-engagement-currency" name="currency" value="KES" maxlength="3" required></div>
          <div class="aa-field"><label for="aa-engagement-installments">Number of instalments</label><input id="aa-engagement-installments" name="payment_installments" type="number" min="0" max="12" value="2" required></div>
          <div class="aa-field"><label for="aa-engagement-interval">Days between instalments</label><input id="aa-engagement-interval" name="installment_interval_days" type="number" min="1" max="365" value="30" required></div>
          <div class="aa-field"><label for="aa-engagement-first-due">First instalment due date</label><input id="aa-engagement-first-due" name="first_due_date" type="date"></div>
        </div>
        <p class="aa-note">The standard service fee is a guide only. Enter the fee agreed in writing. For financing mandates, enter the applicable success fee; use 0% where none applies. Instalments are generated from the first due date at the interval shown.</p>
        <div class="aa-actions"><button class="aa-btn primary" type="submit" ${workspaceData.clients.length && workspaceData.services.some(item => item.active) ? "" : "disabled"}>Create engagement and schedule</button></div>
      </form>
    </div>
    <div class="aa-panel">
      <h4>Engagements (${workspaceData.engagements.length})</h4>
      ${table}
    </div>
  `;
}

function renderDocuments() {
  const options = workspaceData.clients.map((item) =>
    `<option value="${escapeHTML(item.id)}">${escapeHTML(item.client_name)}${item.organisation_name ? " — " + escapeHTML(item.organisation_name) : ""}</option>`
  ).join("");
  return `
    <h4 class="aa-section-title">Private client documents</h4>
    <div class="aa-panel">
      <h4>Upload a document to a client record</h4>
      <form id="aa-document-form">
        <div class="aa-form-grid">
          <div class="aa-field full"><label for="aa-document-client">Client *</label><select id="aa-document-client" required><option value="">Select a client</option>${options}</select></div>
          <div class="aa-field"><label for="aa-document-type">Document category</label><select id="aa-document-type"><option value="company_kyc">Company KYC</option><option value="individual_kyc">Individual KYC</option><option value="financial">Financial information</option><option value="transaction">Transaction / contract</option><option value="other">Other</option></select></div>
          <div class="aa-field"><label for="aa-document-file">Choose file *</label><input id="aa-document-file" type="file" required accept=".pdf,.jpg,.jpeg,.png,.webp,.xlsx,.xls,.doc,.docx"></div>
        </div>
        <div class="aa-actions"><button class="aa-btn primary" type="submit" ${workspaceData.clients.length ? "" : "disabled"}>Upload privately</button></div>
      </form>
      <p class="aa-note">Files are stored in the private client-documents bucket. The application accepts PDF, image, spreadsheet and Word document formats up to 10 MB. Never upload passwords or authentication tokens.</p>
   
    </div>

    <div class="aa-panel">
      <h4>Bulk Client Document Import</h4>
      <p class="aa-note">
        Upload multiple documents or select an entire client folder.
        Documents will be stored in private client storage.
      </p>

      <form id="aa-bulk-document-form">
        <div class="aa-form-grid">
          <div class="aa-field full">
            <label for="aa-bulk-document-client">Select client *</label>
            <select id="aa-bulk-document-client" required>
              <option value="">Select a client</option>${options}
            </select>
          </div>

          <div class="aa-field full">
            <label for="aa-bulk-document-files">
              Select multiple files or an entire client folder *
            </label>
            <input
              id="aa-bulk-document-files"
              type="file"
              multiple
              webkitdirectory
              directory
              required
            >
          </div>
        </div>

        <div id="aa-bulk-document-status" class="aa-note" aria-live="polite">
          Choose the client folder in the Windows folder picker, then click
          “Select Folder” (or “Select”). The picker may show folders but hide
          files while folder selection is active; that is normal. The portal
          will list the files after the folder is selected. Maximum 10 MB per
          file. Supported formats: PDF, images, Excel and Word documents.
        </div>

        <div class="aa-actions">
          <button
            class="aa-btn primary"
            type="submit"
            ${workspaceData.clients.length ? "" : "disabled"}
          >
            Import documents privately
          </button>
        </div>
      </form>
    </div>

    <div class="aa-panel">
      <h4>Import existing client folders</h4>
      <p class="aa-note">Select the parent folder containing your client folders. Amanzi will group files by folder name, match exact names against existing client and organisation records, and show a review before importing. Unmatched folders can be registered as prospective clients using the folder name as a temporary label. All files remain in private client storage.</p>
      <form id="aa-folder-client-import-form">
        <div class="aa-field full">
          <label for="aa-folder-client-import-files">Select the parent folder containing client folders *</label>
          <input id="aa-folder-client-import-files" type="file" multiple webkitdirectory directory required>
        </div>
        <div id="aa-folder-client-import-preview" class="aa-note" aria-live="polite">No folders selected yet.</div>
        <div class="aa-actions">
          <button class="aa-btn primary" type="submit">Review and import client folders</button>
        </div>
      </form>
      <p class="aa-note">Folder names are only used as provisional client labels when no exact existing match is found. Contact names, email addresses and other KYC details are not guessed. You can complete those details in Clients after import. Maximum 10 MB per file; supported formats: PDF, JPG, PNG, Excel and Word.</p>
    </div>

    <div class="aa-panel aa-drive-import">
      <h4>Import client folders from Google Drive</h4>
      <p class="aa-note">Connect your Google account, select the parent folder containing client folders, and review the matches before importing. Only files in the folder you select are processed. Google access is read-only; documents are copied into Amanzi's private client storage.</p>
      <div class="aa-form-grid">
        <div class="aa-field full">
          <label for="aa-drive-api-key">Google API key (restricted to Amanzi website)</label>
          <input id="aa-drive-api-key" type="password" autocomplete="off" placeholder="Paste the regenerated, website-restricted API key">
        </div>
      </div>
      <div class="aa-actions">
        <button type="button" class="aa-btn primary" id="aa-drive-select-folder">Connect Google Drive and select parent folder</button>
        <button type="button" class="aa-btn" id="aa-drive-clear-key">Clear saved API key</button>
      </div>
      <div id="aa-drive-import-status" class="aa-note" role="status" aria-live="polite">Google Drive import will be ready after the one-time API key replacement and restriction step.</div>
    </div>

    <div class="aa-panel">
      <h4>Document register (${workspaceData.documents.length})</h4>
      <div class="aa-form-grid">
        <div class="aa-field"><label for="aa-document-search">Search documents</label><input id="aa-document-search" type="search" placeholder="Search file name or client"></div>
        <div class="aa-field"><label for="aa-document-filter-client">Filter by client</label><select id="aa-document-filter-client"><option value="">All clients</option>${options}</select></div>
      </div>
      <div id="aa-document-register" style="margin-top:12px">${documentTable(workspaceData.documents, 0)}</div>
    </div>
  `;
}

function documentTable(documents, page = 0) {
  if (!documents.length) return '<div class="aa-empty">No matching document records.</div>';
  const clientNames = new Map(workspaceData.clients.map((item) => [item.id, item.client_name]));
  const pageCount = Math.max(1, Math.ceil(documents.length / DOCUMENT_PAGE_SIZE));
  const safePage = Math.min(Math.max(0, page), pageCount - 1);
  const start = safePage * DOCUMENT_PAGE_SIZE;
  const visible = documents.slice(start, start + DOCUMENT_PAGE_SIZE);
  return `
    <p class="aa-note">Showing ${start + 1}–${Math.min(start + visible.length, documents.length)} of ${documents.length} documents. Page ${safePage + 1} of ${pageCount}.</p>
    <div class="aa-table-wrap"><table class="aa-table">
      <thead><tr><th>Client</th><th>Document</th><th>Category</th><th>Uploaded</th><th>Actions</th></tr></thead>
      <tbody>${visible.map((item) => `
        <tr><td>${escapeHTML(clientNames.get(item.client_id) || "Unmatched client")}</td>
        <td>${escapeHTML(item.document_name)}</td><td>${escapeHTML(item.document_type || "—")}</td>
        <td>${dateTimeLabel(item.uploaded_at)}</td>
        <td><div class="aa-actions" style="margin:0">
          <button type="button" class="aa-btn" data-view="${escapeHTML(item.id)}">View</button>
          <button type="button" class="aa-btn" data-download="${escapeHTML(item.id)}">Download</button>
          <button type="button" class="aa-btn" data-delete-document="${escapeHTML(item.id)}">Delete</button>
        </div></td></tr>`).join("")}</tbody>
    </table></div>
    <div class="aa-actions">
      <button type="button" class="aa-btn" data-document-page="${safePage - 1}" ${safePage === 0 ? "disabled" : ""}>Previous</button>
      <button type="button" class="aa-btn" data-document-page="${safePage + 1}" ${safePage >= pageCount - 1 ? "disabled" : ""}>Next</button>
    </div>
  `;
}

function renderPayments() {
  const engagementMap = new Map(workspaceData.engagements.map(item => [item.id, item]));
  const clientMap = new Map(workspaceData.clients.map(item => [item.id, item.client_name]));
  const invoiceMap = new Map(workspaceData.invoices.map(item => [item.payment_schedule_id, item]));
  const rows = workspaceData.payments.map(item => {
    const engagement = engagementMap.get(item.engagement_id);
    const invoice = invoiceMap.get(item.id);
    const selected = status => item.payment_status === status ? "selected" : "";
    const invoiceAction = invoice
      ? `<span class="aa-status">${escapeHTML(invoice.invoice_number)}</span> <button type="button" class="aa-btn" data-print-invoice="${escapeHTML(invoice.id)}">Print</button> <button type="button" class="aa-btn" data-email-invoice="${escapeHTML(invoice.id)}">Prepare email</button>`
      : item.payment_status === "waived" ? "—" : `<button type="button" class="aa-btn primary" data-create-invoice="${escapeHTML(item.id)}">Generate invoice</button>`;
    return `<tr><td>${escapeHTML(clientMap.get(engagement?.client_id) || "Unmatched client")}</td>
      <td>${escapeHTML(item.installment_number)}</td><td>${money(item.amount, engagement?.currency || "KES")}</td>
      <td>${dateLabel(item.due_date)}</td>
      <td><select data-payment-status="${escapeHTML(item.id)}" aria-label="Update payment status">
        <option value="pending" ${selected("pending")}>Pending</option>
        <option value="paid" ${selected("paid")}>Paid</option>
        <option value="overdue" ${selected("overdue")}>Overdue</option>
        <option value="waived" ${selected("waived")}>Waived</option>
      </select></td><td>${dateLabel(item.paid_at)}</td><td>${invoiceAction}</td></tr>`;
  }).join("");

  return `
    <h4 class="aa-section-title">Payment schedule & invoicing (${workspaceData.payments.length})</h4>
    <div class="aa-panel">
      ${workspaceData.payments.length ? `<div class="aa-table-wrap"><table class="aa-table">
        <thead><tr><th>Client</th><th>Instalment</th><th>Amount</th><th>Due date</th><th>Payment status</th><th>Paid date</th><th>Invoice</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>` : '<div class="aa-empty">No payment instalments have been recorded yet. Create an engagement with a service fee to generate its schedule.</div>'}
    </div>
    <div class="aa-panel">
      <h4>Invoices issued (${workspaceData.invoices.length})</h4>
      ${workspaceData.invoices.length ? `<div class="aa-table-wrap"><table class="aa-table"><thead><tr><th>Invoice</th><th>Client</th><th>Amount</th><th>Issued</th><th>Due</th><th>Status</th><th>Actions</th></tr></thead><tbody>${workspaceData.invoices.map(invoice => `<tr><td>${escapeHTML(invoice.invoice_number)}</td><td>${escapeHTML(clientMap.get(invoice.client_id) || "Client")}</td><td>${money(invoice.amount, invoice.currency)}</td><td>${dateLabel(invoice.issue_date)}</td><td>${dateLabel(invoice.due_date)}</td><td><span class="aa-status">${escapeHTML(invoice.invoice_status)}</span></td><td><button type="button" class="aa-btn" data-print-invoice="${escapeHTML(invoice.id)}">Print</button> <button type="button" class="aa-btn" data-email-invoice="${escapeHTML(invoice.id)}">Prepare email</button></td></tr>`).join("")}</tbody></table></div>` : '<p class="aa-note">No invoices have been issued yet.</p>'}
    </div>
    <p class="aa-note">Generate one invoice per scheduled instalment. Print opens a print-ready invoice that can be saved as PDF. Prepare email opens a draft in your email application; automatic sending and PDF attachment will be enabled after the business email sender is configured. Payment status must only be updated after confirming receipt.</p>
  `;
}

function invoiceDetails(invoiceId) {
  const invoice = workspaceData.invoices.find(item => item.id === invoiceId);
  if (!invoice) return null;
  const engagement = workspaceData.engagements.find(item => item.id === invoice.engagement_id);
  const clientRecord = workspaceData.clients.find(item => item.id === invoice.client_id);
  return { invoice, engagement, clientRecord };
}

function printInvoice(invoiceId) {
  const details = invoiceDetails(invoiceId);
  if (!details) { showMessage("Invoice details could not be found. Refresh the page and try again.", "error"); return; }
  const { invoice, engagement, clientRecord } = details;
  const recipient = clientRecord?.organisation_name || clientRecord?.client_name || "Client";
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHTML(invoice.invoice_number)}</title><style>
    @page{size:A4 portrait;margin:12mm 16mm 15mm}*{box-sizing:border-box}
    body{font:12px Arial,sans-serif;color:#183b2a;margin:0 auto;max-width:178mm;line-height:1.55;position:relative}
    .letterhead-band{height:27mm;margin:-12mm -16mm 10mm;background:linear-gradient(112deg,#003820 0%,#106840 57%,#98c8a8 100%);clip-path:polygon(0 0,100% 0,100% 42%,58% 78%,0 100%)}
    .page-watermark{position:fixed;z-index:-1;inset:34% 10% 24%;background:url('/assets/amanzi-logo.png') center/72% auto no-repeat;opacity:.055;pointer-events:none}
    header{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #b9cdbf;padding:0 0 13px;margin-bottom:22px;position:relative}
    header img{width:46mm;height:20mm;object-fit:contain;object-position:right center}
    h1{color:#003820;font:700 22px Georgia,serif;margin:0}small{color:#66756b}.gold{color:#9a7100}
    .meta{margin:22px 0;display:grid;grid-template-columns:1fr 1fr;gap:18px}
    .panel{background:#f3f7f3;border-left:3px solid #b8860b;padding:14px;margin-top:24px}
    table{width:100%;border-collapse:collapse;margin:22px 0}th,td{padding:10px 8px;border-bottom:1px solid #dce5dd;text-align:left}th{background:#eaf1ec;color:#003820}
    .amounts{margin:18px 0 18px auto;width:58%;max-width:330px}.amounts div{display:flex;justify-content:space-between;gap:12px;padding:5px 0}
    .total{border-top:1px solid #b9c9bd;margin-top:5px;padding-top:9px;font-size:17px;font-weight:bold;color:#003820}
    .vat-note{font-size:11px;color:#53675a}
    .foot{margin-top:34px;border-top:1px solid #b9cdbf;padding-top:10px;color:#66756b;font-size:10px;display:flex;justify-content:space-between;gap:12px}
    .foot strong{color:#003820}.foot .tagline{font:italic 12px Georgia,serif;color:#9a7100}
    @media print{body{width:auto;max-width:none;margin:0}button{display:none}}
    </style></head><body><div class="letterhead-band"></div><div class="page-watermark"></div>
    <header><div><h1>INVOICE</h1><strong>${escapeHTML(invoice.invoice_number)}</strong></div><img src="/assets/amanzi-logo.png" alt="Amanzi Africa logo"></header>
    <div class="meta"><div><strong>Bill to</strong><br>${escapeHTML(recipient)}<br>${escapeHTML(clientRecord?.email || "")}<br>${escapeHTML(clientRecord?.phone || "")}</div><div><strong>Invoice date:</strong> ${dateLabel(invoice.issue_date)}<br><strong>Due date:</strong> ${dateLabel(invoice.due_date)}<br><strong>Engagement:</strong> ${escapeHTML(engagement?.agreement_reference || "—")}</div></div>
    <table><thead><tr><th>Description</th><th>Reference</th><th>Amount (excl. VAT)</th></tr></thead><tbody><tr><td>Professional services — instalment ${escapeHTML(workspaceData.payments.find(item=>item.id===invoice.payment_schedule_id)?.installment_number || "")}</td><td>${escapeHTML(engagement?.agreement_reference || "—")}</td><td>${money(invoice.amount,invoice.currency)}</td></tr></tbody></table>
    <div class="amounts"><div><span>Subtotal (exclusive of VAT)</span><strong>${money(invoice.amount,invoice.currency)}</strong></div><div><span>VAT</span><span>Where applicable, charged separately</span></div><div class="total"><span>Total before applicable VAT</span><strong>${money(invoice.amount,invoice.currency)}</strong></div></div>
    <p class="vat-note">All Amanzi Africa prices and fees are quoted exclusive of VAT. VAT will be charged separately where applicable.</p>
    <div class="panel"><strong>Payment instructions</strong><br><strong>Option 1 — M-PESA</strong><br>Send payment to M-PESA number: <strong>0119691616</strong><br><br><strong>Option 2 — Stanbic Bank Kenya</strong><br>Account name: <strong>Teresa Gaudensia Abongo</strong><br>Account number: <strong>0100018730876</strong><br><br>Please quote invoice number ${escapeHTML(invoice.invoice_number)} as your payment reference and email your payment confirmation to amanziafrica@outlook.com.</div>
    <div class="foot"><div><strong>Amanzi Africa</strong><br>P. O. Box 1600 00232, Ruiru, Kenya<br>amanziafrica@outlook.com · amanzi-africa.vercel.app</div><div style="text-align:right"><span class="tagline">Juhudi Leo, Imara Kesho</span><br>This invoice was generated from the Amanzi Africa client engagement register.</div></div>
    <script>window.onload=()=>window.print()<\/script></body></html>`;
  const popup = window.open("", "_blank");
  if (!popup) { showMessage("Your browser blocked the invoice window. Allow pop-ups for this site and try again.", "error"); return; }
  popup.document.open(); popup.document.write(html); popup.document.close();
}

function prepareInvoiceEmail(invoiceId) {
  const details = invoiceDetails(invoiceId);
  if (!details) { showMessage("Invoice details could not be found.", "error"); return; }
  const { invoice, engagement, clientRecord } = details;
  if (!clientRecord?.email) { showMessage("This client record has no email address. Add the email before preparing the invoice.", "error"); return; }
  const subject = encodeURIComponent(`Amanzi Africa invoice ${invoice.invoice_number}`);
  const body = encodeURIComponent(`Dear ${clientRecord.client_name || "Client"},\n\nPlease find the details of your Amanzi Africa invoice below.\n\nInvoice: ${invoice.invoice_number}\nEngagement: ${engagement?.agreement_reference || "—"}\nAmount due: ${money(invoice.amount, invoice.currency)}\nDue date: ${invoice.due_date || "As agreed"}\n\nPlease quote the invoice number when making payment. The print-ready invoice can be saved as a PDF and attached to this email.\n\nKind regards,\nAmanzi Africa\namanziafrica@outlook.com`);
  window.location.href = `mailto:${encodeURIComponent(clientRecord.email)}?subject=${subject}&body=${body}`;
}

function renderServices() {
  if (!workspaceData.services.length) {
    return '<h4 class="aa-section-title">Service catalogue</h4><div class="aa-empty">No services have been added yet.</div>';
  }
  return `
    <h4 class="aa-section-title">Service catalogue</h4>
    <p class="aa-note">All listed service fees are exclusive of VAT. VAT will be charged separately where applicable.</p>
    <div class="aa-panel"><div class="aa-table-wrap"><table class="aa-table">
      <thead><tr><th>Service</th><th>Description</th><th>Standard fee</th><th>Status</th></tr></thead>
      <tbody>${workspaceData.services.map((item) => `
        <tr><td><strong>${escapeHTML(item.service_name)}</strong></td><td>${escapeHTML(item.description || "—")}</td>
        <td>${item.standard_fee == null ? "To be agreed" : money(item.standard_fee, item.currency || "KES")}</td>
        <td><span class="aa-status">${item.active ? "Active" : "Inactive"}</span></td></tr>`).join("")}</tbody>
    </table></div></div>
  `;
}

function attachEnquiryEvents() {
  document.querySelectorAll("[data-enquiry-status]").forEach((select) => {
    select.addEventListener("change", async () => {
      const enquiryId = select.dataset.enquiryStatus;
      const nextStatus = select.value;
      select.disabled = true;
      const { error } = await client.from("public_enquiries").update({ status: nextStatus }).eq("id", enquiryId);
      select.disabled = false;
      if (error) {
        showMessage(`Unable to update enquiry status: ${error.message}`, "error");
        await loadWorkspaceData();
        return;
      }
      const record = workspaceData.enquiries.find(item => item.id === enquiryId);
      if (record) record.status = nextStatus;
      showMessage("Enquiry follow-up status updated.", "success");
      renderSection("enquiries");
    });
  });

  document.querySelectorAll("[data-convert-enquiry]").forEach((button) => {
    button.addEventListener("click", async () => {
      const enquiryId = button.dataset.convertEnquiry;
      const enquiry = workspaceData.enquiries.find(item => item.id === enquiryId);
      if (!enquiry || enquiry.status === "converted" || enquiry.status === "closed") return;

      const displayName = enquiry.organisation_name || enquiry.full_name;
      if (!window.confirm(`Move ${displayName} to onboarding? The existing prospective client record will be reused; no duplicate record or login invitation will be created.`)) return;

      button.disabled = true;
      button.textContent = "Updating…";
      let clientId = enquiry.client_id || null;

      if (!clientId && enquiry.email) {
        const { data: matches, error: lookupError } = await client
          .from("clients")
          .select("id")
          .ilike("email", enquiry.email.trim())
          .limit(1);
        if (lookupError) {
          button.disabled = false;
          button.textContent = "Link client record";
          showMessage(`Could not find the existing client record: ${lookupError.message}`, "error");
          return;
        }
        clientId = matches?.[0]?.id || null;
      }

      if (!clientId) {
        const { data: created, error: createError } = await client
          .from("clients")
          .insert({
            client_name: enquiry.full_name,
            organisation_name: enquiry.organisation_name || null,
            email: enquiry.email?.trim().toLowerCase() || null,
            phone: enquiry.phone || null,
            country: enquiry.country || "Kenya",
            client_status: "onboarding"
          })
          .select("id")
          .single();
        if (createError) {
          button.disabled = false;
          button.textContent = "Link client record";
          showMessage(`Client record could not be linked or created: ${createError.message}`, "error");
          return;
        }
        clientId = created.id;
      } else {
        const { error: clientError } = await client.from("clients")
          .update({ client_status: "onboarding" }).eq("id", clientId);
        if (clientError) {
          button.disabled = false;
          button.textContent = "Move client to onboarding";
          showMessage(`The existing client record was found, but its status could not be updated: ${clientError.message}`, "error");
          return;
        }
      }

      const { error: enquiryError } = await client.from("public_enquiries")
        .update({ client_id: clientId, status: "converted" }).eq("id", enquiryId);
      if (enquiryError) {
        showMessage(`Client record is available, but the enquiry could not be updated: ${enquiryError.message}`, "error");
      } else {
        showMessage("Existing client record moved to onboarding. No duplicate was created and no login invitation was sent.", "success");
      }
      await loadWorkspaceData();
      renderSection("enquiries");
    });
  });
}

function validateDocumentFile(file) {
  const allowedExtensions = new Set(["pdf", "jpg", "jpeg", "png", "webp", "xlsx", "xls", "doc", "docx"]);
  const extension = String(file.name || "").split(".").pop().toLowerCase();

  if (!allowedExtensions.has(extension)) {
    return "This file type is not in the approved upload list.";
  }
  if (file.size > 10 * 1024 * 1024) {
    return "The file exceeds the 10 MB per-file storage limit.";
  }
  return null;
}

async function uploadClientDocument(clientId, file, documentType = "other", relativePath = "") {
  const safeSegment = (value) => String(value || "")
    .replace(/[^a-zA-Z0-9._ -]/g, "_")
    .replace(/^\.+|\.+$/g, "")
    .trim() || "file";

  // Preserve the selected folder's subfolder structure without allowing
  // path traversal or unsafe characters into the private storage path.
  const relativeSegments = String(relativePath || file.name)
    .split(/[\\/]/)
    .filter(Boolean)
    .map(safeSegment);
  const safeRelativePath = relativeSegments.join("/");
  const uniquePrefix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const storagePath = `${clientId}/bulk-${uniquePrefix}/${safeRelativePath}`;

  const { error: uploadError } = await client.storage
    .from(DOCUMENT_BUCKET)
    .upload(storagePath, file, { upsert: false, contentType: file.type || undefined });

  if (uploadError) {
    return { success: false, error: uploadError.message };
  }

  const { error: recordError } = await client.from("client_documents").insert({
    client_id: clientId,
    document_name: relativeSegments.join(" / "),
    storage_path: storagePath,
    document_type: documentType
  });

  if (recordError) {
    const { error: cleanupError } = await client.storage
      .from(DOCUMENT_BUCKET)
      .remove([storagePath]);

    return {
      success: false,
      error: `Document record could not be saved: ${recordError.message}${cleanupError ? `. Storage cleanup also needs attention: ${cleanupError.message}` : ". The uploaded file was removed."}`
    };
  }

  return { success: true };
}

function getFilteredDocuments() {
  const searchTerm = (document.getElementById("aa-document-search")?.value || "").trim().toLowerCase();
  const clientId = document.getElementById("aa-document-filter-client")?.value || "";
  const clientNames = new Map(workspaceData.clients.map((item) => [item.id, item.client_name]));
  return workspaceData.documents.filter((item) => {
    if (clientId && item.client_id !== clientId) return false;
    const searchable = [item.document_name, item.document_type, clientNames.get(item.client_id)]
      .join(" ").toLowerCase();
    return !searchTerm || searchable.includes(searchTerm);
  });
}

function attachDocumentRegisterEvents() {
  const search = document.getElementById("aa-document-search");
  const filter = document.getElementById("aa-document-filter-client");
  const register = document.getElementById("aa-document-register");
  if (!register) return;
  const bindPageButtons = () => {
    register.querySelectorAll("[data-document-page]").forEach((button) => {
      button.addEventListener("click", () => {
        documentPage = Number(button.dataset.documentPage);
        register.innerHTML = documentTable(getFilteredDocuments(), documentPage);
        bindPageButtons();
        attachDocumentActionEvents();
      });
    });
  };
  const refresh = () => {
    documentPage = 0;
    register.innerHTML = documentTable(getFilteredDocuments(), documentPage);
    bindPageButtons();
    attachDocumentActionEvents();
  };
  search?.addEventListener("input", refresh);
  filter?.addEventListener("change", refresh);
  bindPageButtons();
  attachDocumentActionEvents();
}

function attachClientDeleteEvents() {
  document.querySelectorAll("[data-client-invite]").forEach((button) => {
    button.addEventListener("click", async () => {
      const clientId = button.dataset.clientInvite;
      const record = workspaceData.clients.find((item) => item.id === clientId);
      if (!record || record.user_id || !record.email) return;
      if (!window.confirm(`Send a secure Amanzi Africa client-portal invitation to ${record.email}?`)) return;

      button.disabled = true;
      const originalLabel = button.textContent;
      button.textContent = "Sending…";
      const { data, error } = await client.functions.invoke("invite-client", {
        body: { client_id: clientId }
      });

      if (error) {
        let failure = data?.error || error.message || "The invitation could not be sent.";
        if (error.context && typeof error.context.json === "function") {
          try {
            const responseBody = await error.context.json();
            failure = responseBody?.error || failure;
          } catch (_) {}
        }
        button.disabled = false;
        button.textContent = originalLabel;
        showMessage(failure, "error");
        return;
      }

      showMessage(data?.message || "Client portal access updated.", "success");
      await loadWorkspaceData();
      renderSection("clients");
    });
  });

  document.querySelectorAll("[data-client-status]").forEach((button) => {
    button.addEventListener("click", async () => {
      const clientId = button.dataset.clientStatus;
      const record = workspaceData.clients.find((item) => item.id === clientId);
      if (!record) return;
      const nextStatus = button.dataset.nextStatus;
      const verb = nextStatus === "inactive" ? "deactivate" : "reactivate";
      if (!window.confirm(`Are you sure you want to ${verb} ${record.client_name}?`)) return;
      button.disabled = true;
      const { error } = await client.from("clients").update({ client_status: nextStatus }).eq("id", clientId);
      if (error) {
        button.disabled = false;
        showMessage(`Client status could not be changed: ${error.message}`, "error");
        return;
      }
      showMessage(`Client marked ${nextStatus}.`, "success");
      await loadWorkspaceData();
      renderSection("clients");
    });
  });
  document.querySelectorAll("[data-delete-client]").forEach((button) => {
    button.addEventListener("click", async () => {
      const clientId = button.dataset.deleteClient;
      const record = workspaceData.clients.find((item) => item.id === clientId);
      if (!record) return;
      if (record.user_id) {
        showMessage("This client is linked to a login account. It cannot be deleted here; mark it inactive instead.", "error");
        return;
      }
      if (workspaceData.documents.some((item) => item.client_id === clientId)) {
        showMessage("This client still has documents. Delete or retain those records first, then try again.", "error");
        return;
      }
      if (workspaceData.engagements.some((item) => item.client_id === clientId)) {
        showMessage("This client has engagement history and cannot be permanently deleted. Change its status to inactive instead.", "error");
        return;
      }
      const confirmation = window.prompt(`To permanently delete the empty client record for "${record.client_name}", type DELETE:`);
      if (confirmation !== "DELETE") return;
      button.disabled = true;
      const { error } = await client.from("clients").delete().eq("id", clientId);
      if (error) {
        button.disabled = false;
        showMessage(`Client could not be deleted: ${error.message}`, "error");
        return;
      }
      showMessage("Empty client record deleted.", "success");
      await loadWorkspaceData();
      renderSection("clients");
    });
  });
}

function attachDocumentActionEvents() {
  document.querySelectorAll("[data-delete-document]").forEach((button) => {
    button.addEventListener("click", async () => {
      const documentId = button.dataset.deleteDocument;
      const record = workspaceData.documents.find((item) => item.id === documentId);
      if (!record) return;
      const confirmed = window.confirm(`Permanently delete "${record.document_name}" from private storage and the document register?`);
      if (!confirmed) return;
      button.disabled = true;
      button.textContent = "Deleting…";
      const { error: storageError } = await client.storage.from(DOCUMENT_BUCKET).remove([record.storage_path]);
      if (storageError) {
        button.disabled = false;
        button.textContent = "Delete";
        showMessage(`The stored file could not be deleted: ${storageError.message}. The register has not been changed.`, "error");
        return;
      }
      const { error: recordError } = await client.from("client_documents").delete().eq("id", documentId);
      if (recordError) {
        button.disabled = false;
        button.textContent = "Delete";
        showMessage(`The file was removed from storage, but its database record could not be deleted: ${recordError.message}. Please contact support before retrying.`, "error");
        return;
      }
      showMessage("Document permanently deleted from private storage and the register.", "success");
      await loadWorkspaceData();
      renderSection("documents");
    });
  });
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", async () => {
      const record = workspaceData.documents.find((item) => item.id === button.dataset.view);
      if (!record) return;
      button.disabled = true;
      button.textContent = "Preparing…";
      const { data, error } = await client.storage.from(DOCUMENT_BUCKET).createSignedUrl(record.storage_path, 60);
      button.disabled = false;
      button.textContent = "View";
      if (error || !data?.signedUrl) {
        showMessage(`Unable to open this document securely: ${error?.message || "No secure link was returned."}`, "error");
        return;
      }
      window.open(data.signedUrl, "_blank", "noopener,noreferrer");
    });
  });
  document.querySelectorAll("[data-download]").forEach((button) => {
    button.addEventListener("click", async () => {
      const record = workspaceData.documents.find((item) => item.id === button.dataset.download);
      if (!record) return;
      button.disabled = true;
      button.textContent = "Preparing…";
      const { data, error } = await client.storage.from(DOCUMENT_BUCKET).download(record.storage_path);
      button.disabled = false;
      button.textContent = "Download";
      if (error) {
        showMessage(`Unable to retrieve this document: ${error.message}`, "error");
        return;
      }
      const url = URL.createObjectURL(data);
      const link = document.createElement("a");
      link.href = url;
      link.download = record.document_name || "client-document";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    });
  });
}

function attachSectionEvents() {
  const engagementForm = document.getElementById("aa-engagement-form");
  if (engagementForm) {
    const serviceSelect = engagementForm.querySelector('[name="service_id"]');
    const feeInput = engagementForm.querySelector('[name="total_service_fee"]');
    const successFeeInput = engagementForm.querySelector('[name="success_fee_percent"]');
    const installmentsInput = engagementForm.querySelector('[name="payment_installments"]');
    serviceSelect?.addEventListener("change", () => {
      const option = serviceSelect.selectedOptions[0];
      const standardFee = option?.dataset.standardFee;
      feeInput.value = standardFee !== undefined && standardFee !== "" ? standardFee : "";
      successFeeInput.value = option?.dataset.serviceName === "Amanzi Capital Access" ? "3" : "0";
      if (Number(feeInput.value) === 0) installmentsInput.value = "0";
      else if (Number(installmentsInput.value) < 1) installmentsInput.value = "2";
    });
    feeInput?.addEventListener("change", () => {
      if (Number(feeInput.value) === 0) installmentsInput.value = "0";
      else if (Number(installmentsInput.value) < 1) installmentsInput.value = "2";
    });
    engagementForm.addEventListener("submit", async event => {
      event.preventDefault();
      const button = engagementForm.querySelector('button[type="submit"]');
      const values = Object.fromEntries(new FormData(engagementForm).entries());
      const serviceFee = Number(values.total_service_fee);
      const installments = serviceFee > 0 ? Number(values.payment_installments) : 0;
      if (!Number.isFinite(serviceFee) || serviceFee < 0) {
        showMessage("Enter a valid agreed service fee.", "error");
        return;
      }
      if (serviceFee > 0 && (!values.first_due_date || installments < 1)) {
        showMessage("For a fee-bearing engagement, select the first instalment due date and at least one instalment.", "error");
        return;
      }
      button.disabled = true;
      button.textContent = "Creating engagement…";
      const { data, error } = await client.rpc("admin_create_engagement_with_schedule", {
        p_client_id: values.client_id,
        p_service_id: values.service_id,
        p_agreement_reference: values.agreement_reference.trim() || null,
        p_agreement_status: values.agreement_status,
        p_agreement_date: values.agreement_date || null,
        p_success_fee_percent: Number(values.success_fee_percent),
        p_total_service_fee: serviceFee,
        p_currency: values.currency.trim().toUpperCase(),
        p_payment_installments: installments,
        p_installment_interval_days: Number(values.installment_interval_days),
        p_first_due_date: values.first_due_date || null
      });
      button.disabled = false;
      button.textContent = "Create engagement and schedule";
      if (error) {
        showMessage("Engagement was not created: " + error.message, "error");
        return;
      }
      showMessage("Engagement " + (data?.agreement_reference || "") + " created with " + (data?.installments_created || 0) + " scheduled instalment(s).", "success");
      await loadWorkspaceData();
      activeSection = "engagements";
      renderSection("engagements");
    });
  }

  document.querySelectorAll("[data-create-invoice]").forEach(button => {
    button.addEventListener("click", async () => {
      button.disabled = true;
      button.textContent = "Generating…";
      const { data, error } = await client.rpc("admin_create_invoice", { p_payment_schedule_id: button.dataset.createInvoice });
      if (error) {
        button.disabled = false;
        button.textContent = "Generate invoice";
        showMessage("Invoice could not be generated: " + error.message, "error");
        return;
      }
      showMessage(`Invoice ${data?.invoice_number || ""} generated successfully.`, "success");
      await loadWorkspaceData();
      renderSection("payments");
    });
  });

  document.querySelectorAll("[data-print-invoice]").forEach(button => {
    button.addEventListener("click", () => printInvoice(button.dataset.printInvoice));
  });
  document.querySelectorAll("[data-email-invoice]").forEach(button => {
    button.addEventListener("click", () => prepareInvoiceEmail(button.dataset.emailInvoice));
  });

  document.querySelectorAll("[data-payment-status]").forEach(select => {
    select.addEventListener("change", async () => {
      const paymentId = select.dataset.paymentStatus;
      const nextStatus = select.value;
      const previous = workspaceData.payments.find(item => item.id === paymentId)?.payment_status || "pending";
      select.disabled = true;
      const { data, error } = await client.rpc("admin_update_payment_status", {
        p_payment_id: paymentId,
        p_payment_status: nextStatus
      });
      if (error) {
        select.value = previous;
        select.disabled = false;
        showMessage("Payment status was not changed: " + error.message, "error");
        return;
      }
      const record = workspaceData.payments.find(item => item.id === paymentId);
      if (record) {
        record.payment_status = data?.payment_status || nextStatus;
        record.paid_at = data?.paid_at || null;
      }
      showMessage("Payment status updated.", "success");
      await loadWorkspaceData();
      renderSection("payments");
    });
  });

  document.querySelectorAll("[data-read-notification]").forEach((button) => {
    button.addEventListener("click", async () => {
      const notificationId = button.dataset.readNotification;
      button.disabled = true;
      const { error } = await client.from("admin_notifications")
        .update({ is_read: true }).eq("id", notificationId);
      if (error) {
        button.disabled = false;
        showMessage(`Could not update notification: ${error.message}`, "error");
        return;
      }
      const record = workspaceData.notifications.find(item => item.id === notificationId);
      if (record) record.is_read = true;
      renderSection(activeSection);
    });
  });

  const clientForm = document.getElementById("aa-client-form");
  if (clientForm) {
    clientForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const button = clientForm.querySelector('button[type="submit"]');
      button.disabled = true;
      const values = Object.fromEntries(new FormData(clientForm).entries());
      const payload = {
        client_name: values.client_name.trim(),
        organisation_name: values.organisation_name.trim() || null,
        email: values.email.trim() || null,
        phone: values.phone.trim() || null,
        country: values.country.trim() || "Kenya",
        registration_number: values.registration_number.trim() || null,
        client_status: values.client_status || "prospective"
      };

      // Check for an existing client using the same normalized email before inserting.
      // This preserves existing client IDs and any portal account already linked to them.
      if (payload.email) {
        const normalizedEmail = payload.email.toLowerCase();
        const { data: emailRecords, error: lookupError } = await client
          .from("clients")
          .select("id,client_name,email,user_id")
          .not("email", "is", null);

        if (lookupError) {
          button.disabled = false;
          showMessage(`We could not verify whether this client already exists: ${lookupError.message}. No record was created.`, "error");
          return;
        }

        const existingClient = (emailRecords || []).find((record) =>
          String(record.email || "").trim().toLowerCase() === normalizedEmail
        );

        if (existingClient) {
          button.disabled = false;
          const loginNote = existingClient.user_id
            ? " Its existing portal login link has been preserved."
            : " Its existing client record has been preserved.";
          showMessage(`A client with this email already exists (${existingClient.client_name}). No duplicate was created.${loginNote} Use the existing record in the Clients list.`, "info");
          await loadWorkspaceData();
          activeSection = "clients";
          renderSection("clients");
          return;
        }
      }

      const { error } = await client.from("clients").insert(payload);
      button.disabled = false;
      if (error) {
        if (error.code === "23505" && payload.email) {
          showMessage("A client with this email already exists. No duplicate was created; refresh the Clients list and use the existing record.", "info");
        } else {
          showMessage(`Client could not be saved: ${error.message}`, "error");
        }
        return;
      }
      showMessage("Client record saved successfully.", "success");
      await loadWorkspaceData();
      activeSection = "clients";
      renderSection("clients");
    });
  }

  const search = document.getElementById("aa-client-search");
  if (search) {
    search.addEventListener("input", () => {
      const term = search.value.trim().toLowerCase();
      const filtered = workspaceData.clients.filter((item) =>
        [item.client_name, item.organisation_name, item.email, item.phone]
          .some((value) => String(value || "").toLowerCase().includes(term))
      );
      document.getElementById("aa-client-table").innerHTML = clientTable(filtered, true);
      attachClientDeleteEvents();
    });
  }

  attachClientDeleteEvents();
  attachDocumentRegisterEvents();

  const documentForm = document.getElementById("aa-document-form");
  if (documentForm) {
    documentForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const button = documentForm.querySelector('button[type="submit"]');
      const clientId = document.getElementById("aa-document-client").value;
      const file = document.getElementById("aa-document-file").files[0];
      const documentType = document.getElementById("aa-document-type").value;

      if (!clientId || !file) {
        showMessage("Select a client and a file before uploading.", "error");
        return;
      }
      const validationError = validateDocumentFile(file);
      if (validationError) {
        showMessage(validationError, "error");
        return;
      }
      const allowedTypes = [
        "application/pdf", "image/jpeg", "image/png", "image/webp",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/vnd.ms-excel",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ];
      if (file.type && !allowedTypes.includes(file.type)) {
        showMessage("This file type is not in the approved upload list.", "error");
        return;
      }

      button.disabled = true;
      button.textContent = "Uploading…";
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const storagePath = `${clientId}/${Date.now()}-${safeName}`;
      const { error: uploadError } = await client.storage
        .from(DOCUMENT_BUCKET)
        .upload(storagePath, file, { upsert: false, contentType: file.type || undefined });

      if (uploadError) {
        button.disabled = false;
        button.textContent = "Upload privately";
        showMessage(`Upload failed: ${uploadError.message}`, "error");
        return;
      }

      const { error: recordError } = await client.from("client_documents").insert({
        client_id: clientId,
        document_name: file.name,
        storage_path: storagePath,
        document_type: documentType
      });

      if (recordError) {
        // Do not leave an untracked file behind if its metadata record failed.
        await client.storage.from(DOCUMENT_BUCKET).remove([storagePath]);
        button.disabled = false;
        button.textContent = "Upload privately";
        showMessage(`The file uploaded but its record could not be saved: ${recordError.message}. The untracked file was removed where permitted.`, "error");
        return;
      }

      showMessage("Document uploaded and recorded in private storage.", "success");
      await loadWorkspaceData();
      renderSection("documents");
    });
  }

  const bulkDocumentForm = document.getElementById("aa-bulk-document-form");
  if (bulkDocumentForm) {
    const bulkFileInput = document.getElementById("aa-bulk-document-files");
    const bulkStatus = document.getElementById("aa-bulk-document-status");

    // Folder-selection dialogs often hide files until the user confirms
    // the folder. Once selected, the browser exposes the actual file list.
    bulkFileInput?.addEventListener("change", () => {
      const selectedFiles = Array.from(bulkFileInput.files || []);
      if (!bulkStatus) return;
      if (!selectedFiles.length) {
        bulkStatus.textContent = "No files selected yet. Choose a folder and confirm it using the folder picker's Select Folder button.";
        return;
      }
      const preview = selectedFiles.slice(0, 4).map((file) =>
        file.webkitRelativePath || file.name
      ).join(" • ");
      const more = selectedFiles.length > 4 ? ` • and ${selectedFiles.length - 4} more` : "";
      bulkStatus.textContent = `${selectedFiles.length} file(s) detected. ${preview}${more}. Maximum 10 MB per file.`;
    });

    bulkDocumentForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const button = bulkDocumentForm.querySelector('button[type="submit"]');
      const clientId = document.getElementById("aa-bulk-document-client").value;
      const fileInput = document.getElementById("aa-bulk-document-files");
      const status = document.getElementById("aa-bulk-document-status");
      const files = Array.from(fileInput.files || []);

      if (!clientId || !files.length) {
        showMessage("Select a client and at least one file before importing.", "error");
        return;
      }

      const invalidFiles = files
        .map((file) => ({ name: file.name, error: validateDocumentFile(file) }))
        .filter((item) => item.error);

      if (invalidFiles.length) {
        const details = invalidFiles.slice(0, 5)
          .map((item) => `${item.name}: ${item.error}`)
          .join(" | ");
        const remaining = invalidFiles.length > 5
          ? ` | and ${invalidFiles.length - 5} more invalid file(s)`
          : "";
        showMessage(`Import stopped. Correct the following files first: ${details}${remaining}`, "error");
        return;
      }

      button.disabled = true;
      const originalLabel = button.textContent;
      let uploaded = 0;
      const failures = [];

      try {
        for (let index = 0; index < files.length; index += 1) {
          const file = files[index];
          button.textContent = `Importing ${index + 1} of ${files.length}…`;
          if (status) {
            status.textContent = `Importing ${index + 1} of ${files.length}: ${file.name}`;
          }

          try {
            const result = await uploadClientDocument(
              clientId,
              file,
              "other",
              file.webkitRelativePath || file.name
            );
            if (result.success) {
              uploaded += 1;
            } else {
              failures.push(`${file.name}: ${result.error}`);
            }
          } catch (error) {
            failures.push(`${file.name}: ${error.message || "Unexpected upload error"}`);
          }
        }
      } finally {
        button.disabled = false;
        button.textContent = originalLabel;
      }

      fileInput.value = "";
      if (status) {
        status.textContent = `Import finished: ${uploaded} of ${files.length} file(s) saved successfully.`;
      }

      if (uploaded > 0) {
        await loadWorkspaceData();
        renderSection("documents");
      }

      if (failures.length) {
        const details = failures.slice(0, 5).join(" | ");
        const remaining = failures.length > 5
          ? ` | and ${failures.length - 5} more failure(s)`
          : "";
        showMessage(`Imported ${uploaded} of ${files.length} files. Some files failed: ${details}${remaining}`, "error");
      } else {
        showMessage(`Successfully imported all ${uploaded} document(s) to the selected client record.`, "success");
      }
    });
  }


  // Import a parent directory containing multiple client folders. Each folder is
  // matched by exact normalized client/contact or organisation name. Ambiguous
  // matches are never guessed; unmatched folders create prospective placeholders
  // only after the administrator confirms the import.
  const folderImportForm = document.getElementById("aa-folder-client-import-form");
  if (folderImportForm) {
    const folderInput = document.getElementById("aa-folder-client-import-files");
    const folderPreview = document.getElementById("aa-folder-client-import-preview");

    const normalizeFolderName = (value) => String(value || "")
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");

    const getFolderGroups = (files) => {
      const groups = new Map();
      files.forEach((file) => {
        const segments = String(file.webkitRelativePath || file.name).split(/[\\\\/]/).filter(Boolean);
        const folderName = segments.length >= 3 ? segments[1] : (segments[0] || "Unsorted files");
        if (!groups.has(folderName)) groups.set(folderName, []);
        groups.get(folderName).push({ file, relativePath: segments.length >= 3 ? segments.slice(2).join("/") : file.name });
      });
      return groups;
    };

    const findFolderMatch = (folderName) => {
      const key = normalizeFolderName(folderName);
      if (!key) return [];
      return workspaceData.clients.filter((record) =>
        [record.client_name, record.organisation_name]
          .some((value) => normalizeFolderName(value) === key)
      );
    };

    folderInput?.addEventListener("change", () => {
      const files = Array.from(folderInput.files || []);
      if (!files.length) {
        folderPreview.textContent = "No folders selected yet.";
        return;
      }
      const groups = getFolderGroups(files);
      const rows = Array.from(groups.entries()).map(([name, items]) => {
        const matches = findFolderMatch(name);
        const status = matches.length === 1
          ? "Matches existing record: " + (matches[0].organisation_name || matches[0].client_name)
          : matches.length > 1
            ? "Needs manual matching — more than one possible record"
            : "New prospective record will be created using this folder name";
        return "<li><strong>" + escapeHTML(name) + "</strong> — " + items.length + " file(s). " + escapeHTML(status) + "</li>";
      });
      folderPreview.innerHTML = "<strong>" + groups.size + " client folder(s), " + files.length + " file(s) detected.</strong><ul>" + rows.join("") + "</ul>";
    });

    folderImportForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const button = folderImportForm.querySelector('button[type="submit"]');
      const files = Array.from(folderInput?.files || []);
      if (!files.length) {
        showMessage("Select the parent folder containing your client folders first.", "error");
        return;
      }

      const invalidFiles = files.map((file) => ({ name: file.webkitRelativePath || file.name, error: validateDocumentFile(file) })).filter(item => item.error);
      if (invalidFiles.length) {
        showMessage("Import stopped. " + invalidFiles.slice(0, 5).map(item => item.name + ": " + item.error).join(" | "), "error");
        return;
      }

      const groups = getFolderGroups(files);
      const plans = Array.from(groups.entries()).map(([name, items]) => ({ name, items, matches: findFolderMatch(name) }));
      const ambiguous = plans.filter(plan => plan.matches.length > 1);
      if (ambiguous.length) {
        showMessage("No files were imported. These folder names match more than one existing client record: " + ambiguous.map(plan => plan.name).join(", ") + ". Resolve those names in Clients before retrying.", "error");
        return;
      }

      const newCount = plans.filter(plan => plan.matches.length === 0).length;
      const existingCount = plans.length - newCount;
      const confirmed = window.confirm(
        "Review import: " + plans.length + " client folder(s), " + files.length + " document(s). " +
        existingCount + " folder(s) will use an exact existing client match. " +
        newCount + " new prospective client record(s) will be created using folder names as temporary client labels. " +
        "No contact names, emails or KYC details will be invented. Continue?"
      );
      if (!confirmed) return;

      button.disabled = true;
      const originalLabel = button.textContent;
      let createdClients = 0;
      let reusedClients = 0;
      let uploaded = 0;
      const failures = [];

      try {
        for (let groupIndex = 0; groupIndex < plans.length; groupIndex += 1) {
          const plan = plans[groupIndex];
          let clientRecord = plan.matches[0] || null;

          if (clientRecord) {
            reusedClients += 1;
          } else {
            button.textContent = "Registering " + (groupIndex + 1) + " of " + plans.length + "…";
            const { data, error } = await client.from("clients").insert({
              client_name: plan.name,
              country: "Kenya",
              client_status: "prospective"
            }).select("id,client_name,organisation_name,email,user_id").single();

            if (error || !data) {
              failures.push(plan.name + ": client record could not be created — " + (error?.message || "No record returned"));
              continue;
            }
            clientRecord = data;
            workspaceData.clients.unshift(data);
            createdClients += 1;
          }

          for (let fileIndex = 0; fileIndex < plan.items.length; fileIndex += 1) {
            const item = plan.items[fileIndex];
            button.textContent = "Uploading " + plan.name + " (" + (fileIndex + 1) + "/" + plan.items.length + ")…";
            const result = await uploadClientDocument(clientRecord.id, item.file, "other", item.relativePath);
            if (result.success) uploaded += 1;
            else failures.push(plan.name + " / " + item.file.name + ": " + result.error);
          }
        }
      } catch (error) {
        failures.push(error.message || "Unexpected folder import error");
      } finally {
        button.disabled = false;
        button.textContent = originalLabel;
      }

      folderInput.value = "";
      folderPreview.textContent = "Import complete. " + createdClients + " new prospective client record(s), " +
        reusedClients + " existing client record(s) matched, and " + uploaded + " document(s) stored privately.";
      await loadWorkspaceData();
      renderSection("documents");

      if (failures.length) {
        showMessage("Folder import partially completed. " + createdClients + " new clients; " + reusedClients +
          " existing clients matched; " + uploaded + " documents uploaded. Issues: " +
          failures.slice(0, 6).join(" | ") + (failures.length > 6 ? " | plus " + (failures.length - 6) + " more." : ""), "error");
      } else {
        showMessage("Folder import completed: " + createdClients + " new prospective clients created, " +
          reusedClients + " existing client records reused, and " + uploaded + " documents uploaded to private storage.", "success");
      }
    });
  }

  if (typeof attachGoogleDriveImport === "function") attachGoogleDriveImport();

}

const forgotPasswordButton = document.getElementById("forgot-password");
forgotPasswordButton?.addEventListener("click", async () => {
  const email = emailInput.value.trim();
  if (!email) {
    showMessage("Enter your account email address first, then select Forgot your password.", "error");
    emailInput.focus();
    return;
  }
  forgotPasswordButton.disabled = true;
  const originalText = forgotPasswordButton.textContent;
  forgotPasswordButton.textContent = "Sending recovery email…";
  const redirectTo = window.location.origin + window.location.pathname;
  const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo });
  forgotPasswordButton.disabled = false;
  forgotPasswordButton.textContent = originalText;
  if (error) {
    showMessage("We could not send the recovery email: " + error.message, "error");
    return;
  }
  showMessage("If an account exists for this email, a password-recovery link will be sent. Check your inbox and spam folder.", "success");
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  submitButton.textContent = "Signing in…";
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
    submitButton.disabled = false;
    submitButton.textContent = "Sign in securely";
    passwordInput.value = "";
  }
});

(async function restoreSession() {
  const { data, error } = await client.auth.getSession();
  if (error) {
    showMessage("Unable to restore your session. Please sign in again.", "error");
    return;
  }
  if (data.session) await verifyAdministrator(data.session.user);
})();
