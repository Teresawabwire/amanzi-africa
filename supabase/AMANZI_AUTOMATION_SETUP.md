# Amanzi Africa client automation and email notifications

This deployment is staged on branch `upgrade/client-automation-seo`. It does not change the live `main` branch.

## What the migration does

- Adds a normalised unique index for non-empty client email addresses. The migration stops with a clear error if duplicate client emails already exist.
- Adds `public_enquiries.client_id` so every enquiry can remain linked to its client history.
- Creates a private `admin_notifications` queue.
- Creates or matches a prospective client automatically whenever a public enquiry is inserted.
- Keeps repeated enquiries for the same email under one client record.
- Logs client creation, material updates and portal-account linking events.
- Backfills enquiry-to-client links where an existing client email matches.
- Adds an administrator-only retry function for failed email notifications.

## Apply the SQL migration

1. Open the Amanzi Africa Supabase project.
2. Open **SQL Editor** and create a new query.
3. Copy the complete file `supabase/migrations/202611300001_client_enquiry_notifications.sql`.
4. Run it once.
5. If it stops because duplicate client email addresses exist, do not remove the protection. Review the duplicate rows first and resolve them deliberately.

The existing `handle_new_user()` function and its auth trigger are not replaced by this migration.

## Email delivery prerequisites

The database queue works independently of email delivery. To send email automatically, configure:

- A Resend account and API key.
- A sender domain verified with Resend.
- A sender address on that verified domain (set as `EMAIL_FROM`).
- The administrator recipient remains `amanziafrica@outlook.com`.

A GitHub Pages address is a website host, not a verified email-sending domain. Do not use a guessed sender address. Until a sender domain is verified, notification rows remain safely recorded in the database queue.

## Deploy the Edge Function

Deploy `supabase/functions/send-admin-notification/index.ts` as the Supabase Edge Function named `send-admin-notification`.

Set these function secrets in Supabase:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `RESEND_API_KEY`
- `EMAIL_FROM`
- `NOTIFICATION_WEBHOOK_SECRET`

Use a long random value for `NOTIFICATION_WEBHOOK_SECRET`. Do not put any of these secrets in GitHub or browser JavaScript.

## Configure the database webhook

In Supabase, open **Database → Webhooks** and create a webhook:

- Table: `public.admin_notifications`
- Events: **INSERT** and **UPDATE**
- Type: HTTP request / Supabase Edge Function
- Function: `send-admin-notification`
- Method: POST
- Add header: `x-amanzi-webhook-secret: <the same NOTIFICATION_WEBHOOK_SECRET>`

The function processes only rows whose status is `pending`. Its claim step prevents duplicate sends if a webhook is delivered more than once. Failed sends are marked `failed` with the provider error retained.

## Important rollout order

1. Review and apply the SQL migration.
2. Verify a test enquiry creates exactly one client record and one `new_enquiry` notification.
3. Deploy the Edge Function and configure the webhook after the sender domain is verified.
4. Test a client insert and client update from the administrator portal.
5. Only then merge the feature branch into `main`.

