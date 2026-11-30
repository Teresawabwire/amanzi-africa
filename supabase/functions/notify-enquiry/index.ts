// Amanzi Africa enquiry email notifications.
// Invoked by a Supabase Database Webhook on INSERT into public.public_enquiries.
// Secrets are configured in Supabase Edge Function secrets, never in browser code.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-amanzi-webhook-secret",
};

function escapeHtml(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character] as string);
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const webhookSecret = Deno.env.get("AMANZI_WEBHOOK_SECRET");
  const suppliedSecret = request.headers.get("x-amanzi-webhook-secret");
  if (!webhookSecret || !suppliedSecret || suppliedSecret !== webhookSecret) {
    return new Response("Unauthorized", { status: 401 });
  }

  const resendKey = Deno.env.get("RESEND_API_KEY");
  const fromEmail = Deno.env.get("AMANZI_FROM_EMAIL");
  const adminEmail = Deno.env.get("AMANZI_NOTIFICATION_EMAIL") || "amanziafrica@outlook.com";
  if (!resendKey || !fromEmail) {
    return new Response("Email service is not configured", { status: 503 });
  }

  let body: { type?: string; table?: string; schema?: string; record?: Record<string, unknown> };
  try {
    body = await request.json();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  if (body.type !== "INSERT" || body.table !== "public_enquiries" ||
      body.schema !== "public" || !body.record) {
    return new Response("Ignored event", { status: 200 });
  }

  const enquiry = body.record;
  const enquiryId = String(enquiry.id ?? "");
  const customerEmail = String(enquiry.email ?? "").trim();
  const customerName = String(enquiry.full_name ?? "").trim();
  if (!enquiryId || !customerEmail || !customerName) {
    return new Response("Enquiry is missing required fields", { status: 400 });
  }

  const name = escapeHtml(customerName);
  const organisation = escapeHtml(enquiry.organisation_name || "Not provided");
  const email = escapeHtml(customerEmail);
  const phone = escapeHtml(enquiry.phone);
  const country = escapeHtml(enquiry.country);
  const clientType = escapeHtml(enquiry.client_type);
  const service = escapeHtml(enquiry.service_interest);
  const message = escapeHtml(enquiry.message || "No additional message provided").replace(/\n/g, "<br>");
  const enquiryDate = escapeHtml(enquiry.created_at || new Date().toISOString());

  async function sendEmail(to: string, subject: string, html: string, keySuffix: string) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${resendKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `amanzi-enquiry-${enquiryId}-${keySuffix}`,
      },
      body: JSON.stringify({ from: fromEmail, to: [to], subject, html }),
    });
    if (!response.ok) {
      const detail = await response.text();
      console.error("Resend delivery failed:", response.status, detail.slice(0, 500));
      throw new Error(`Email delivery failed (${response.status})`);
    }
  }

  const adminHtml = `
    <div style="font-family:Arial,sans-serif;color:#173b29;line-height:1.6;max-width:680px">
      <h2 style="color:#003820">New Amanzi Africa enquiry</h2>
      <p>A new enquiry has been submitted through the Amanzi Africa website.</p>
      <table cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%">
        <tr><td><b>Name</b></td><td>${name}</td></tr>
        <tr><td><b>Client type</b></td><td>${clientType}</td></tr>
        <tr><td><b>Organisation</b></td><td>${organisation}</td></tr>
        <tr><td><b>Email</b></td><td>${email}</td></tr>
        <tr><td><b>Phone</b></td><td>${phone}</td></tr>
        <tr><td><b>Country</b></td><td>${country}</td></tr>
        <tr><td><b>Service interest</b></td><td>${service}</td></tr>
        <tr><td><b>Message</b></td><td>${message}</td></tr>
        <tr><td><b>Received</b></td><td>${enquiryDate}</td></tr>
        <tr><td><b>Enquiry ID</b></td><td>${escapeHtml(enquiryId)}</td></tr>
      </table>
      <p>Sign in to the Amanzi Africa administrator portal to review and follow up.</p>
    </div>`;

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

  const results = await Promise.allSettled([
    sendEmail(adminEmail, `New website enquiry: ${customerName}`, adminHtml, "admin"),
    sendEmail(customerEmail, "We have received your enquiry | Amanzi Africa", customerHtml, "customer"),
  ]);

  const failed = results.filter((result) => result.status === "rejected");
  if (failed.length) {
    console.error("One or more enquiry notification emails failed:", failed.length);
    return new Response(JSON.stringify({ ok: false, failed: failed.length }), {
      status: 502,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
