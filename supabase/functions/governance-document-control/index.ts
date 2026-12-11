import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const ALLOWED_ORIGINS = new Set([
  "https://amanzi-africa.vercel.app",
  "https://teresawabwire.github.io",
]);

const BUCKET = "governance-controlled-documents";
const CONTROLLED_REF = "AA-GOV-2026-001";

const ENVELOPES = [
  {
    envelopeId: "1f230610-855c-8d22-81d9-501894eee498",
    documentReference: "AA-CR-IGS-001",
    folder: "AA-CR-IGS-001",
    mainName: "AA-CR-IGS-001.pdf",
    mainArtifact: "executed_standard",
    certificateName: "AA-CR-IGS-001_DocuSign_Certificate.pdf",
    certificateArtifact: "standard_completion_certificate",
  },
  {
    envelopeId: "33e47959-1c70-8b17-820a-b4d7ea4f6fd8",
    documentReference: "AA-CR-IGS-001-DCN-01",
    folder: "AA-CR-IGS-001-DCN-01",
    mainName: "AA-CR-IGS-001_Document_Control_Addendum_01.pdf",
    mainArtifact: "executed_addendum",
    certificateName: "AA-CR-IGS-001-DCN-01_DocuSign_Certificate.pdf",
    certificateArtifact: "addendum_completion_certificate",
  },
] as const;

function corsHeaders(origin: string) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

function json(body: Record<string, unknown>, status: number, origin: string) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(origin), "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function concatBytes(...parts: Uint8Array[]) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let offset = 0;
  for (const part of parts) { out.set(part, offset); offset += part.length; }
  return out;
}

function derLength(length: number): Uint8Array {
  if (length < 128) return new Uint8Array([length]);
  const bytes: number[] = [];
  let n = length;
  while (n > 0) { bytes.unshift(n & 255); n >>>= 8; }
  return new Uint8Array([0x80 | bytes.length, ...bytes]);
}

function pemToPkcs8(pem: string): Uint8Array {
  const clean = pem.replace(/-----BEGIN [^-]+-----|-----END [^-]+-----|\s/g, "");
  const binary = atob(clean);
  const der = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  if (pem.includes("BEGIN PRIVATE KEY")) return der;
  if (!pem.includes("BEGIN RSA PRIVATE KEY")) {
    throw new Error("The configured DocuSign key must be a PKCS#8 or RSA PKCS#1 PEM private key.");
  }
  const version = new Uint8Array([0x02, 0x01, 0x00]);
  const rsaAlgorithm = new Uint8Array([
    0x30, 0x0d, 0x06, 0x09, 0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x01, 0x05, 0x00,
  ]);
  const octet = concatBytes(new Uint8Array([0x04]), derLength(der.length), der);
  const content = concatBytes(version, rsaAlgorithm, octet);
  return concatBytes(new Uint8Array([0x30]), derLength(content.length), content);
}

function base64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function base64UrlText(value: string): string {
  return base64Url(new TextEncoder().encode(value));
}

async function createDocusignAssertion() {
  const integrationKey = Deno.env.get("DOCUSIGN_INTEGRATION_KEY");
  const userId = Deno.env.get("DOCUSIGN_USER_ID");
  const privateKeyPem = Deno.env.get("DOCUSIGN_RSA_PRIVATE_KEY");
  const oauthHost = Deno.env.get("DOCUSIGN_OAUTH_HOST") || "account.docusign.com";
  if (!integrationKey || !userId || !privateKeyPem) throw new Error("DocuSign integration credentials are not configured.");

  const key = await crypto.subtle.importKey(
    "pkcs8",
    pemToPkcs8(privateKeyPem),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlText(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = base64UrlText(JSON.stringify({
    iss: integrationKey,
    sub: userId,
    aud: oauthHost,
    iat: now - 30,
    exp: now + 3600,
    scope: "signature impersonation",
  }));
  const unsigned = header + "." + payload;
  const signature = new Uint8Array(await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    key,
    new TextEncoder().encode(unsigned),
  ));
  return unsigned + "." + base64Url(signature);
}

async function getDocusignToken() {
  const oauthHost = Deno.env.get("DOCUSIGN_OAUTH_HOST") || "account.docusign.com";
  const assertion = await createDocusignAssertion();
  const response = await fetch("https://" + oauthHost + "/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });
  if (!response.ok) {
    // Do not return the provider response, assertion, key material or token to callers.
    throw new Error("DocuSign authentication failed. Check integration-key configuration and user consent.");
  }
  const token = await response.json();
  if (!token.access_token) throw new Error("DocuSign did not return an access token.");
  return String(token.access_token);
}

async function sha256(bytes: Uint8Array) {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  return Array.from(digest).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function retrievePdf(apiBase: string, accountId: string, envelopeId: string, documentId: string, token: string) {
  const response = await fetch(
    `${apiBase}/restapi/v2.1/accounts/${accountId}/envelopes/${envelopeId}/documents/${documentId}`,
    { headers: { Authorization: `Bearer ${token}`, Accept: "application/pdf" } },
  );
  if (!response.ok) throw new Error("DocuSign document retrieval failed for a controlled envelope.");
  const contentType = response.headers.get("content-type") || "";
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (!contentType.toLowerCase().includes("pdf") ||
      bytes.length < 5 ||
      new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") {
    throw new Error("DocuSign response was not a valid PDF.");
  }
  if (bytes.length > 10 * 1024 * 1024) throw new Error("A governance PDF exceeds the private bucket size limit.");
  return bytes;
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (!origin || !ALLOWED_ORIGINS.has(origin)) return new Response("Origin not permitted.", { status: 403 });
  if (req.method === "OPTIONS") return new Response("ok", { status: 204, headers: corsHeaders(origin) });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405, origin);

  const authorization = req.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return json({ error: "Administrator sign-in is required." }, 401, origin);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const accountId = Deno.env.get("DOCUSIGN_ACCOUNT_ID");
  const apiBase = (Deno.env.get("DOCUSIGN_BASE_URI") || "").replace(/\\/+$/, "");
  if (!supabaseUrl || !anonKey || !serviceKey || !accountId || !apiBase) {
    return json({ error: "The secure document-control service is not configured." }, 503, origin);
  }

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    const { data: authData, error: authError } = await userClient.auth.getUser();
    if (authError || !authData.user) return json({ error: "The administrator session is invalid." }, 401, origin);
    const { data: profile, error: profileError } = await admin
      .from("profiles").select("role").eq("id", authData.user.id).maybeSingle();
    if (profileError || profile?.role !== "admin") return json({ error: "Administrator permission is required." }, 403, origin);

    const body = await req.json().catch(() => ({}));
    if (body?.action !== "file_approved_governance_envelopes") {
      return json({ error: "Unsupported document-control action." }, 400, origin);
    }

    const token = await getDocusignToken();
    const results: Record<string, unknown>[] = [];

    for (const envelope of ENVELOPES) {
      const envelopeResponse = await fetch(
        `${apiBase}/restapi/v2.1/accounts/${accountId}/envelopes/${envelope.envelopeId}`,
        { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" } },
      );
      if (!envelopeResponse.ok) throw new Error("Could not verify a controlled DocuSign envelope.");
      const envelopeInfo = await envelopeResponse.json();
      if (envelopeInfo.status !== "completed") throw new Error("A controlled envelope is not completed; filing stopped.");

      const listResponse = await fetch(
        `${apiBase}/restapi/v2.1/accounts/${accountId}/envelopes/${envelope.envelopeId}/documents`,
        { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" } },
      );
      if (!listResponse.ok) throw new Error("Could not verify the DocuSign document manifest.");
      const manifest = await listResponse.json();
      const primary = (manifest.envelopeDocuments || []).find((d: Record<string, unknown>) =>
        d.documentId === "1" && d.name === envelope.mainName
      );
      const certificate = (manifest.envelopeDocuments || []).find((d: Record<string, unknown>) =>
        d.documentId === "certificate"
      );
      if (!primary || !certificate) throw new Error("The expected signed PDF or completion certificate is missing.");

      const artifacts = [
        { documentId: "1", fileName: envelope.mainName, artifactType: envelope.mainArtifact, pageCount: Array.isArray(primary.pages) ? primary.pages.length : null },
        { documentId: "certificate", fileName: envelope.certificateName, artifactType: envelope.certificateArtifact, pageCount: Array.isArray(certificate.pages) ? certificate.pages.length : 1 },
      ];

      for (const artifact of artifacts) {
        const bytes = await retrievePdf(apiBase, accountId, envelope.envelopeId, artifact.documentId, token);
        const checksum = await sha256(bytes);
        const storagePath = `${CONTROLLED_REF}/${envelope.folder}/${artifact.fileName}`;

        const { data: existingRecord, error: lookupError } = await admin
          .from("governance_document_register")
          .select("id, sha256, storage_path")
          .eq("envelope_id", envelope.envelopeId)
          .eq("document_id", artifact.documentId)
          .maybeSingle();
        if (lookupError) throw new Error("Could not check the controlled document register.");
        if (existingRecord && (existingRecord.sha256 !== checksum || existingRecord.storage_path !== storagePath)) {
          throw new Error("A previously filed artifact differs from the newly retrieved DocuSign document. Manual review required.");
        }

        if (!existingRecord) {
          const { data: existingObject, error: storageReadError } = await admin.storage.from(BUCKET).download(storagePath);
          if (existingObject) {
            const existingBytes = new Uint8Array(await existingObject.arrayBuffer());
            if (await sha256(existingBytes) !== checksum) {
              throw new Error("A file already exists at the controlled path with a different checksum.");
            }
          } else {
            if (existingRecord) throw new Error("The register points to a missing private-storage object; manual reconciliation required.");
            if (storageReadError && !/not found|404/i.test(storageReadError.message)) {
              throw new Error("Private storage could not be checked safely; filing stopped.");
            }
            const { error: uploadError } = await admin.storage.from(BUCKET).upload(storagePath, bytes, {
              contentType: "application/pdf",
              cacheControl: "0",
              upsert: false,
            });
            if (uploadError) throw new Error("Private storage upload failed; no filing confirmation issued.");
          }

          const { error: insertError } = await admin.from("governance_document_register").insert({
            controlled_reference: CONTROLLED_REF,
            document_reference: envelope.documentReference,
            artifact_type: artifact.artifactType,
            envelope_id: envelope.envelopeId,
            document_id: artifact.documentId,
            file_name: artifact.fileName,
            storage_bucket: BUCKET,
            storage_path: storagePath,
            sha256: checksum,
            size_bytes: bytes.length,
            page_count: artifact.pageCount,
            docusign_status: "completed",
            executed_at: envelopeInfo.completedDateTime || null,
            filed_by: authData.user.id,
          });
          if (insertError) throw new Error("The file was stored but its register entry failed. Reconcile before retrying.");
        }

        results.push({
          documentReference: envelope.documentReference,
          artifactType: artifact.artifactType,
          fileName: artifact.fileName,
          storagePath,
          sha256: checksum,
          sizeBytes: bytes.length,
          pageCount: artifact.pageCount,
          status: "verified",
        });
      }
    }

    return json({
      success: true,
      controlledReference: CONTROLLED_REF,
      bucket: BUCKET,
      artifacts: results,
      message: "The four governance artifacts were retrieved from completed DocuSign envelopes, checksum-verified and recorded in private storage.",
    }, 200, origin);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Document-control processing failed.";
    return json({ error: message }, 500, origin);
  }
});
