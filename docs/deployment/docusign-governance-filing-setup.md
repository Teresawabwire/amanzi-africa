# DocuSign governance document filing — one-time setup

**Purpose:** retrieve the two specifically approved, completed governance envelopes and file their four PDF artifacts in private Supabase Storage. This function is not a general-purpose client-document importer.

## Security boundaries

- The function is restricted to an authenticated Amanzi administrator (profiles.role = admin).
- Only the two envelope IDs already allowlisted in the function can be retrieved.
- DocuSign credentials are server-side secrets only. Never commit them to Git, paste them into ChatGPT, place them in browser code, or add them to a GitHub issue.
- The destination bucket is private and has no client-facing Storage policies.
- The function verifies that both envelopes are completed, checks the expected document names, validates PDF signatures, computes SHA-256, verifies any existing stored object, and records the filing metadata.
- It does not modify the signed originals or approve production release.

## One-time DocuSign application setup

Use the **production** DocuSign environment because the connected account's API base URI is on the na4.docusign.net production host.

1. In DocuSign, open **Apps and Keys** and create an internal integration application named **Amanzi Governance Document Control**.
2. Configure it for **JSON Web Token (JWT) Grant** / service integration.
3. Add the redirect URI exactly as https://developers.docusign.com.
4. Generate an RSA key pair. Save the private key securely when DocuSign displays it; the private key cannot be retrieved again from the app screen after leaving that step. The public key is registered with the integration app.
5. Copy the Integration Key (Client ID).
6. Grant one-time individual consent while signed in as the Amanzi DocuSign account owner. Open the following URL after replacing YOUR_INTEGRATION_KEY with the new Integration Key:

   https://account.docusign.com/oauth/auth?response_type=code&scope=signature%20impersonation&client_id=YOUR_INTEGRATION_KEY&redirect_uri=https%3A%2F%2Fdevelopers.docusign.com

   Approve the requested access. The redirect page itself is not used to receive a token; the consent is what enables the server-side JWT flow.

## One-time Supabase secrets

In the Supabase Dashboard for the Amanzi project, open **Edge Functions → Secrets** and add these values. Keep them out of chat and source control.

| Secret name | Value |
|---|---|
| DOCUSIGN_INTEGRATION_KEY | Integration Key from the DocuSign app |
| DOCUSIGN_RSA_PRIVATE_KEY | Entire PEM private key, including BEGIN/END lines |
| DOCUSIGN_USER_ID | DocuSign User ID GUID for the account owner |
| DOCUSIGN_ACCOUNT_ID | DocuSign Account ID GUID |
| DOCUSIGN_BASE_URI | https://na4.docusign.net |
| DOCUSIGN_OAUTH_HOST | account.docusign.com |

The Supabase Edge Function runtime also needs its standard project variables: SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY. Do not copy a service-role key into the browser or GitHub.

## Deployment and controlled test

1. Review and merge the pull request containing the migration, Edge Function and admin action.
2. Apply the migration to create the private governance-controlled-documents bucket and governance_document_register table.
3. Deploy the governance-document-control Edge Function with JWT verification enabled.
4. Confirm the six DocuSign secrets are present without exposing their values in logs.
5. Sign in to the Amanzi administrator portal and use **File signed governance documents**.
6. Confirm exactly four artifacts are registered, each with a SHA-256 checksum and private storage path. Re-run the action to confirm it is idempotent and does not overwrite a changed object.
7. Credit & Risk independently checks the stored PDFs and certificates against the completed DocuSign envelope records. Only then may the filing be marked verified in Issue #16.

## Expected private filing structure

    governance-controlled-documents/
    └── AA-GOV-2026-001/
        ├── AA-CR-IGS-001/
        │   ├── AA-CR-IGS-001.pdf
        │   └── AA-CR-IGS-001_DocuSign_Certificate.pdf
        └── AA-CR-IGS-001-DCN-01/
            ├── AA-CR-IGS-001_Document_Control_Addendum_01.pdf
            └── AA-CR-IGS-001-DCN-01_DocuSign_Certificate.pdf

## Stop conditions

Stop and do not mark filing complete if authentication/consent fails, an envelope is not completed, a PDF name or signature check fails, a stored object has a different checksum, the register write fails, or any private-storage verification is unavailable. Preserve the error evidence without exposing tokens or private-key material.

**This workflow only files executed governance records. It does not authorise client-data processing, funder disclosure, automated credit decisions, or production release.**
