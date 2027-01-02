# CCC financial-accounts upload — technical and security design

**Workstream:** CR-011 / AA-CR-CCC-001  
**Status:** Approved with conditions — controlled development and synthetic QA only; no live upload or activation  
**Scope:** Audited accounts and management accounts in PDF format, for the Cash Conversion Cycle (CCC) diagnostic  
**Authority:** AA-CR-CCC-001 — Approved with Conditions – Controlled Development and Synthetic QA Only; within AA-CR-MC-001 v1.0  
**Last reviewed:** 30 December 2026

## 1. Executive decision

AA-CR-CCC-001 authorises controlled implementation and synthetic QA only in non-production environments. It does not authorise real client documents, live ingestion, OCR/AI processing, production storage or policy changes, client-facing activation, or production use. The public CCC calculator's manual-entry workflow must remain available to every visitor. Keep its file input disabled and do not accept files from anonymous visitors. Synthetic test documents must contain no real client or personal data.

The document-assisted workflow must require an authenticated Amanzi client session and a verified mapping from the signed-in Auth user to exactly one active public.clients record. The upload must be linked to that client record, not merely to a browser-provided client ID.

Preferred design: isolate CCC financial statements in a dedicated **private** Storage bucket with a 10 MiB per-file limit and application/pdf allowlist, rather than changing the existing general-purpose client-documents bucket. The existing bucket supports other document classes and currently allows several MIME types; changing its restrictions would risk breaking existing portal uploads. The new bucket, metadata mapping and policies are proposed only. Do not create the bucket, alter schema, policies, Auth settings or production configuration under this design note.

No OCR, AI extraction or live financial-document processing is authorised by this workstream. Once separately approved, extraction may populate a draft review screen only. Neither the CCC engine nor a Hasibu report may receive extracted values until the client has reviewed and explicitly confirmed each required figure. Manual entry remains the fallback.

## 2. Verified current-state evidence

Read-only inspection of Supabase project ycerajvpuvhesmoigmms and PR #31 branch feature/shared-financial-engine-foundation on 30 December 2026 found:

- Supabase project status: ACTIVE_HEALTHY.
- public.clients, public.client_documents, public.profiles and related portal tables exist; RLS is enabled on the inspected public tables.
- public.client_documents already records client_id, optional engagement_id, document_name, storage_path, document_type and uploaded_at. Its current policies allow active clients to read their own document records and insert records for their own client record; admins can read, insert, update and delete.
- Existing Storage bucket client-documents is **private**, has a 10,485,760-byte (10 MiB) limit and allows PDF, common image, Word and Excel MIME types.
- Existing Storage policies scope client upload and read access to a first path segment matching a client UUID linked to auth.uid(); admin-only update and delete policies exist. No client delete policy was found.
- Seven object metadata rows currently exist in client-documents. Their names and contents were not inspected.
- Existing client portal code already uploads general client documents to client-documents, validates file extensions and a 10 MiB size in the browser, creates 60-second signed view URLs and downloads through the authenticated Storage client. Its browser-side extension check is not a substitute for server/bucket validation.
- The public CCC page has a disabled PDF file input and a preparation notice. ccc-diagnostic.js has no upload or file-processing handler. Manual CCC entry remains functional.
- The CCC page is public, whereas Storage policies require the authenticated role. Therefore the public calculator must not attempt an anonymous upload.
- Supabase Security Advisor also reports separate warnings: public.admin_create_invoice(uuid) is executable by anon and authenticated while marked SECURITY DEFINER, and leaked-password protection is disabled. These are not upload defects and were not changed. They require a separate security owner review before production release.

This evidence confirms a private document-storage foundation exists; it does not prove end-to-end upload, tenant-isolation, deletion or extraction acceptance for the CCC workflow.

## 3. Proposed user journey

1. Visitor can always use the existing six-field manual CCC form.
2. The document panel explains that PDF assistance is available only after client sign-in and approval. Anonymous visitors see a link to the client portal, not an active file input.
3. Authenticated client returns to the CCC workflow with an active session. The app obtains the user's identity from the verified Auth session and looks up the matching active clients.user_id record. Never trust a client ID supplied by the browser.
4. Before file selection/upload, show a clear purpose-limited consent statement: use of the accounts for the requested CCC diagnostic; optional retention in the client's private Amanzi document file; retention/deletion terms; who can access it; and whether any extraction service will be used. Consent must be unchecked by default.
5. Accept one PDF at a time, with a 10 MiB maximum. Validate the extension, declared MIME type and PDF signature/content server-side; do not rely on the filename or browser accept attribute.
6. Upload using the authenticated user's JWT to a path whose first segment is the verified client UUID. Do not expose a service-role/secret key to the browser. Do not use public buckets or public URLs.
7. Save a metadata record linked to the verified client. If metadata creation fails after upload, remove the newly uploaded object through the Storage API and report any cleanup failure for support follow-up.
8. Until extraction has separate written approval, do not parse the document. Show a status that the document is securely received for the approved purpose, not that figures have been extracted.
9. After separate extraction approval, show every extracted value, source page/reference and confidence/exception marker in a review form. Require the client to confirm or correct each value before calculating CCC. Preserve original extracted values and the client's confirmed values as distinct audit states.
10. On completion, display the CCC result and retain the source document only if the client gave the separately recorded retention consent. Provide a clear request route for correction/deletion in line with an approved retention policy.

## 4. Proposed storage and data model

### Preferred isolation

Create a dedicated private bucket such as ccc-financial-accounts with:
- private access only;
- maximum object size 10,485,760 bytes;
- allowed MIME type application/pdf;
- no public listing or public download;
- authenticated INSERT and SELECT policies scoped to the first path segment being a client UUID for which clients.user_id = auth.uid() and client status is active;
- admin-only operational access as explicitly approved;
- no client overwrite/upsert; use unique immutable object paths.

This bucket is a proposal, not a statement that it exists. It must not be created until the migration/configuration plan is reviewed and separately authorised.

### Metadata and consent

Before implementation, decide whether to:
- extend client_documents with a bucket identifier and explicit consent metadata; or
- create a dedicated CCC document/consent record with a foreign key to clients and, where appropriate, client_documents.

The record must capture at minimum: client ID, authenticated uploader ID, bucket ID, storage path, original filename, document category, verified content type, byte size, upload status/time, consent text/version, consent timestamp, purpose, retention choice, deletion status/time and audit actor. Do not store financial statement contents in ordinary logs.

Retention period and deletion triggers are not yet approved. Do not invent a period or silently retain indefinitely. A client document must not be deleted by editing storage.objects or metadata directly with SQL; deletion must use the Storage API and maintain a consistent audit record.

## 5. Security and privacy controls

- Require a verified, non-anonymous Auth user and an active client mapping.
- Check ownership server-side using the authenticated identity; ignore browser-supplied client IDs and role claims from editable user metadata.
- Keep the bucket private. Do not create public URLs. If temporary signed view links are approved, keep their lifetime short and never persist them in the database or logs.
- Keep service-role/secret keys exclusively server-side. Prefer the user's JWT and RLS for Storage operations.
- Enforce PDF type and 10 MiB limit at bucket/server boundary; also inspect PDF signature and reject malformed, encrypted or unsupported files according to a documented handling policy.
- Add upload rate/quantity limits and safe error handling. Do not expose raw Storage/database errors to end users.
- Use immutable unique object names; do not allow overwrite/upsert.
- Restrict document metadata SELECT/INSERT to the mapped client; admin operations must be role-checked using trusted server-side/app metadata or the established protected admin function.
- Record consent before upload. Consent to use for a CCC calculation and consent to retain the file are separate choices.
- Define retention, deletion, correction, access-request, incident and breach-handling processes before live use.
- No financial document content in analytics, console logs, error traces, test snapshots or public repository fixtures.
- Use synthetic PDFs only in development and QA.

## 6. Minimum acceptance test matrix

| ID | Test | Expected result |
|---|---|---|
| U01 | Anonymous visitor opens CCC page | Manual entry works; upload remains unavailable |
| U02 | Authenticated user has no client record | Upload blocked |
| U03 | Authenticated user maps to inactive client | Upload blocked |
| U04 | User A attempts path under Client B UUID | Storage denies upload and read |
| U05 | User A attempts to read/list Client B documents | No records or objects returned |
| U06 | Valid synthetic PDF at or below 10 MiB | Accepted only after required consent and ownership checks |
| U07 | File above 10 MiB | Rejected at server/bucket boundary |
| U08 | Non-PDF renamed with .pdf | Rejected by content validation |
| U09 | PDF with mismatched declared MIME type | Rejected or safely normalised by server policy |
| U10 | Empty, malformed or unsupported PDF | Rejected with safe error |
| U11 | Duplicate filename | Unique path; no overwrite |
| U12 | Upload succeeds but metadata insert fails | Object cleanup attempted through Storage API; failure is recorded |
| U13 | Retention consent declined | No persistent retained copy after the transient diagnostic workflow; document removed under the approved process |
| U14 | Client requests deletion after retention | Authorised deletion removes object and metadata consistently; audit record remains without document contents |
| U15 | Temporary view link expires | Link no longer grants access after expiry |
| U16 | Extracted values shown to client | No CCC calculation until each required value is reviewed and confirmed |
| U17 | Client corrects an extracted value | Confirmed value and correction are recorded separately from original extraction |
| U18 | Manual-entry route used | Existing CCC calculation and Hasibu flow remain available and unchanged |
| U19 | Keyboard-only use and drag/drop | File selection, status, progress and errors remain accessible without pointer-only interaction |
| U20 | Network interruption/retry | No duplicate object/metadata record; safe retry and cleanup behaviour |

Tests must also verify cross-client denial for metadata and Storage independently, not only the user interface.

## 7. Release gates

1. Deployment approves the data-flow, bucket, metadata, authentication and policy design.
2. Credit & Risk approves the permitted use of financial statements, extraction methodology (if any), human confirmation requirements, limitations and audit trail.
3. Privacy/records owner approves consent wording, retention period, deletion and access process.
4. Deployment supplies reproducible synthetic end-to-end tests, including negative cross-client access tests and deletion evidence.
5. Credit & Risk provides written clearance for the specific document workflow.
6. Founder gives separate written activation approval.

Until all gates close, keep the CCC upload disabled. This design does not authorise live document upload, OCR/AI, production configuration changes, schema or RLS changes, production deployment or production reliance.

## 8. Open decisions

- Confirm the responsible Privacy/records owner and approve retention/deletion schedule.
- Confirm whether the separate bucket and dedicated metadata/consent record are accepted.
- Confirm whether extraction is in scope for a later phase and, if so, approve the exact processing method/provider and data-transfer conditions.
- Confirm who may access retained statements internally and the audit requirements for each access.
- Confirm the user-facing route from the public CCC calculator to authenticated client upload.
