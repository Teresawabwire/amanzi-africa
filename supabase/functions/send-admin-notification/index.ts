import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const resendApiKey = Deno.env.get("RESEND_API_KEY") ?? "";
const emailFrom = Deno.env.get("EMAIL_FROM") ?? "";
const webhookSecret = Deno.env.get("NOTIFICATION_WEBHOOK_SECRET") ?? "";

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false }
});

function escapeHtml(value: unknown): string {
  const replacements: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };
  return String(value ?? "").replace(/[&<>"']/g, (character) => replacements[character] ?? character);
}

function readableEvent(eventType: string): string {
  const labels: Record<string, string> = {
    new_enquiry: "New enquiry received",
    client_created: "New client record created",
    client_updated: "Client record updated",
    client_account_linked: "Client portal account linked"
  };
  return labels[eventType] ?? "Client activity";
}

Deno.serve(async (request) => {
  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  if (!supabaseUrl || !serviceRoleKey || !resendApiKey || !emailFrom || !webhookSecret) {
    return Response.json(
      { error: "Notification function is missing one or more required environment secrets." },
      { status: 500 }
    );
  }

  if (request.headers.get("x-amanzi-webhook-secret") !== webhookSecret) {
    return new Response("Unauthorized", { status: 401 });
  }

  let webhook: { record?: { id?: string } };
  try {
    webhook = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const notificationId = webhook.record?.id;
  if (!notificationId) {
    return Response.json({ error: "Notification record ID is missing." }, { status: 400 });
  }

  const { data: queued, error: readError } = await supabase
    .from("admin_notifications")
    .select("*")
    .eq("id", notificationId)
    .maybeSingle();

  if (readError || !queued) {
    return Response.json({ error: readError?.message ?? "Notification not found." }, { status: 404 });
  }

  if (queued.status !== "pending") {
    return Response.json({ ok: true, skipped: true, status: queued.status });
  }

  // Claim the pending row so duplicate webhook deliveries cannot send duplicate emails.
  const { data: claimed, error: claimError } = await supabase
    .from("admin_notifications")
    .update({
      status: "processing",
      attempts: Number(queued.attempts ?? 0) + 1,
      processing_started_at: new Date().toISOString()
    })
    .eq("id", notificationId)
    .eq("status", "pending")
    .select("*")
    .maybeSingle();

  if (claimError) {
    return Response.json({ error: claimError.message }, { status: 500 });
  }
  if (!claimed) {
    return Response.json({ ok: true, skipped: true, reason: "Already claimed." });
  }

  const payload = claimed.payload ?? {};
  const eventLabel = readableEvent(claimed.event_type);
  const clientName = payload.client_name ?? payload.contact_name ?? "Amanzi Africa contact";
  const organisation = payload.organisation_name ?? "";
  const contactEmail = payload.email ?? "";
  const contactPhone = payload.phone ?? "";
  const service = payload.service_interest ?? "";
  const changedFields = payload.changed_fields ?? {};

  const details = [
    ["Event", eventLabel],
    ["Client / contact", clientName],
    ["Organisation", organisation],
    ["Email", contactEmail],
    ["Telephone", contactPhone],
    ["Service interest", service],
    ["Client record ID", claimed.client_id ?? ""],
    ["Enquiry ID", claimed.enquiry_id ?? ""]
  ].filter(([, value]) => value !== null && value !== undefined && String(value).trim() !== "");

  const rows = details.map(([label, value]) =>
    `<tr><th style="text-align:left;padding:8px;border-bottom:1px solid #e5ece7;color:#315640">${escapeHtml(label)}</th><td style="padding:8px;border-bottom:1px solid #e5ece7">${escapeHtml(value)}</td></tr>`
  ).join("");

  const message = payload.message
    ? `<h3>Enquiry message</h3><p style="white-space:pre-wrap">${escapeHtml(payload.message)}</p>`
    : "";

  const changes = Object.keys(changedFields).length
    ? `<h3>Changed information</h3><pre style="white-space:pre-wrap;background:#f5f8f5;padding:12px">${escapeHtml(JSON.stringify(changedFields, null, 2))}</pre>`
    : "";

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:680px;margin:auto;color:#20372a">
      <div style="background:#003820;color:#fff;padding:18px 22px">
        <strong style="letter-spacing:1px">AMANZI AFRICA</strong>
        <div style="margin-top:6px;color:#e5d39a">${escapeHtml(eventLabel)}</div>
      </div>
      <div style="padding:20px 22px">
        <p>A client-management event has been recorded in the Amanzi Africa portal.</p>
        <table style="border-collapse:collapse;width:100%">${rows}</table>
        ${message}
        ${changes}
        <p style="margin-top:24px;color:#65766a;font-size:12px">This is an automated notification. Sign in to the Amanzi Africa administrator portal to review the record.</p>
      </div>
    </div>
  `;

  const textBody = [
    "AMANZI AFRICA — " + eventLabel,
    ...details.map(([label, value]) => `${label}: ${String(value)}`),
    payload.message ? `Enquiry message: ${String(payload.message)}` : "",
    Object.keys(changedFields).length ? `Changed information: ${JSON.stringify(changedFields, null, 2)}` : ""
  ].filter(Boolean).join("\n");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${resendApiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: emailFrom,
        to: [claimed.recipient_email],
        subject: claimed.subject,
        html,
        text: textBody
      })
    });

    const responseBody = await response.text();
    if (!response.ok) {
      throw new Error(`Email provider returned ${response.status}: ${responseBody.slice(0, 1000)}`);
    }

    const { error: updateError } = await supabase
      .from("admin_notifications")
      .update({
        status: "sent",
        sent_at: new Date().toISOString(),
        last_error: null
      })
      .eq("id", notificationId);

    if (updateError) throw new Error(`Email sent, but delivery status could not be saved: ${updateError.message}`);

    return Response.json({ ok: true, notification_id: notificationId });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    await supabase
      .from("admin_notifications")
      .update({ status: "failed", last_error: errorMessage })
      .eq("id", notificationId);

    return Response.json({ error: errorMessage, notification_id: notificationId }, { status: 502 });
  }
});
