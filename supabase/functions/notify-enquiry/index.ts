// Amanzi Africa notifications.
// One existing Edge Function handles customer acknowledgements and the admin event queue.
// Webhooks authenticate with x-amanzi-webhook-secret. Never expose secrets in browser code.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-amanzi-webhook-secret",
};

const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const supabase = supabaseUrl && serviceRoleKey
  ? createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } })
  : null;

function escapeHtml(value: unknown): string {
  const replacements: Record<string, string> = {
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  };
  return String(value ?? "").replace(/[&<>"']/g, (character) => replacements[character] ?? character);
}

async function sendEmail(to: string, subject: string, html: string, idempotencyKey: string) {
  const resendKey = Deno.env.get("RESEND_API_KEY");
  const fromEmail = Deno.env.get("AMANZI_FROM_EMAIL");
  if (!resendKey || !fromEmail) throw new Error("Email service is not configured.");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${resendKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey
    },
    body: JSON.stringify({ from: fromEmail, to: [to], subject, html })
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Email delivery failed (${response.status}): ${detail.slice(0, 700)}`);
  }
}

async function handlePublicEnquiry(body: Record<string, any>) {
  const enquiry = body.record ?? {};
  const enquiryId = String(enquiry.id ?? "");
  const customerEmail = String(enquiry.email ?? "").trim();
  const customerName = String(enquiry.full_name ?? "").trim();

  if (!enquiryId || !customerEmail || !customerName) {
    return new Response("Enquiry is missing required fields", { status: 400 });
  }

  const name = escapeHtml(customerName);
  const service = escapeHtml(enquiry.service_interest);
  const customerHtml = `
    <div style="font-family:Arial,sans-serif;color:#173b29;line-height:1.7;max-width:640px">
      <h2 style="color:#003820">Thank you for contacting Amanzi Africa</h2>
      <p>Dear ${name},</p>
      <p>We have received your enquiry about <b>${service}</b>.</p>
      <p>Our team will review the information you provided and contact you using the details submitted. If we need additional information, we will request it through an appropriate secure channel.</p>
      <p><b>Please do not email confidential financial or identity documents</b> unless our team has provided you with a secure submission route.</p>
      <p>Kind regards,<br><b>Amanzi Africa</b><br><a href="mailto:amanziafrica@outlook.com">amanziafrica@outlook.com</a></p>
      <p style="font-size:12px;color:#68766d">This is an acknowledgement of your enquiry, not an offer of financing or confirmation of service engagement.</p>
    </div>`;

  await sendEmail(
    customerEmail,
    "We have received your enquiry | Amanzi Africa",
    customerHtml,
    `amanzi-enquiry-${enquiryId}-customer`
  );

  return Response.json({ ok: true, customer_acknowledgement: true }, { headers: corsHeaders });
}

function eventLabel(eventType: string): string {
  const labels: Record<string, string> = {
    new_enquiry: "New enquiry received",
    client_created: "New client record created",
    client_updated: "Client record updated",
    client_account_linked: "Client portal account linked"
  };
  return labels[eventType] ?? "Client activity";
}

async function handleAdminNotification(body: Record<string, any>) {
  if (!supabase) {
    return new Response("Supabase service configuration is missing", { status: 503 });
  }

  const notificationId = String(body.record?.id ?? "");
  if (!notificationId) return new Response("Notification ID is missing", { status: 400 });

  const { data: queued, error: readError } = await supabase
    .from("admin_notifications")
    .select("*")
    .eq("id", notificationId)
    .maybeSingle();

  if (readError || !queued) {
    return new Response(readError?.message ?? "Notification not found", { status: 404 });
  }
  if (queued.status !== "pending") {
    return Response.json({ ok: true, skipped: true, status: queued.status }, { headers: corsHeaders });
  }

  // Claim the row before sending so duplicate webhook deliveries do not send twice.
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

  if (claimError) return new Response(claimError.message, { status: 500 });
  if (!claimed) return Response.json({ ok: true, skipped: true }, { headers: corsHeaders });

  const payload = claimed.payload ?? {};
  const label = eventLabel(claimed.event_type);
  const contactName = payload.client_name ?? payload.contact_name ?? "Amanzi Africa contact";
  const details: Array<[string, unknown]> = [
    ["Event", label],
    ["Client / contact", contactName],
    ["Organisation", payload.organisation_name],
    ["Email", payload.email],
    ["Telephone", payload.phone],
    ["Country", payload.country],
    ["Client type", payload.client_type],
    ["Service interest", payload.service_interest],
    ["Client record ID", claimed.client_id],
    ["Enquiry ID", claimed.enquiry_id]
  ].filter(([, value]) => value !== null && value !== undefined && String(value).trim() !== "");

  const rows = details.map(([key, value]) =>
    `<tr><th style="text-align:left;padding:8px;border-bottom:1px solid #e5ece7;color:#315640">${escapeHtml(key)}</th><td style="padding:8px;border-bottom:1px solid #e5ece7">${escapeHtml(value)}</td></tr>`
  ).join("");

  const message = payload.message
    ? `<h3>Enquiry message</h3><p style="white-space:pre-wrap">${escapeHtml(payload.message)}</p>`
    : "";
  const changes = payload.changed_fields && Object.keys(payload.changed_fields).length
    ? `<h3>Changed information</h3><pre style="white-space:pre-wrap;background:#f5f8f5;padding:12px">${escapeHtml(JSON.stringify(payload.changed_fields, null, 2))}</pre>`
    : "";

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:680px;margin:auto;color:#20372a">
      <div style="background:#003820;color:#fff;padding:18px 22px">
        <strong style="letter-spacing:1px">AMANZI AFRICA</strong>
        <div style="margin-top:6px;color:#e5d39a">${escapeHtml(label)}</div>
      </div>
      <div style="padding:20px 22px">
        <p>A client-management event has been recorded in the Amanzi Africa portal.</p>
        <table style="border-collapse:collapse;width:100%">${rows}</table>
        ${message}${changes}
        <p style="margin-top:24px;color:#65766a;font-size:12px">This is an automated notification. Sign in to the Amanzi Africa administrator portal to review the record.</p>
      </div>
    </div>`;

  try {
    const adminEmail = claimed.recipient_email || Deno.env.get("AMANZI_NOTIFICATION_EMAIL") || "amanziafrica@outlook.com";
    await sendEmail(adminEmail, claimed.subject, html, `amanzi-notification-${notificationId}`);

    const { error: updateError } = await supabase
      .from("admin_notifications")
      .update({ status: "sent", sent_at: new Date().toISOString(), last_error: null })
      .eq("id", notificationId);
    if (updateError) throw new Error(`Email sent but status could not be saved: ${updateError.message}`);

    return Response.json({ ok: true, notification_id: notificationId }, { headers: corsHeaders });
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    await supabase
      .from("admin_notifications")
      .update({ status: "failed", last_error: detail })
      .eq("id", notificationId);
    return Response.json({ ok: false, error: detail }, { status: 502, headers: corsHeaders });
  }
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });

  const webhookSecret = Deno.env.get("AMANZI_WEBHOOK_SECRET");
  const suppliedSecret = request.headers.get("x-amanzi-webhook-secret");
  if (!webhookSecret || !suppliedSecret || suppliedSecret !== webhookSecret) {
    return new Response("Unauthorized", { status: 401 });
  }

  let body: Record<string, any>;
  try {
    body = await request.json();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  if (body.schema === "public" && body.table === "public_enquiries" && body.type === "INSERT") {
    try {
      return await handlePublicEnquiry(body);
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      console.error("Customer enquiry acknowledgement failed:", detail);
      return new Response("Customer acknowledgement email failed", { status: 502 });
    }
  }

  if (body.schema === "public" && body.table === "admin_notifications" &&
      (body.type === "INSERT" || body.type === "UPDATE")) {
    return await handleAdminNotification(body);
  }

  return Response.json({ ok: true, ignored: true }, { headers: corsHeaders });
});
