# Amanzi Africa client automation and notifications

This deployment is staged on branch `upgrade/client-automation-seo`. The live `main` branch is unchanged.

## What the SQL migration does

- Stops safely if duplicate client email addresses exist; the unique email safeguard is not silently bypassed.
- Adds a normalised unique index for non-empty client email addresses.
- Adds `public_enquiries.client_id` so each enquiry remains attached to a client history.
- Creates a private `admin_notifications` queue.
- Creates or matches a prospective client automatically whenever a public enquiry is submitted.
- Keeps repeat enquiries for the same email under one client record and retains each enquiry separately.
- Logs client record creation, meaningful edits/enhancements and portal-account linking.
- Links an account only after Supabase confirms the email address; existing account-to-client links are never overwritten.
- Backfills historic enquiry links and safely links existing verified accounts only where no other client record is already assigned.
- Adds an administrator-only retry function for failed notification emails.

The existing `handle_new_user()` profile-creation function is not replaced.

## Apply the SQL migration

1. Open the Amanzi Africa Supabase project.
2. Open **SQL Editor** and create a new query.
3. Copy the complete file `supabase/migrations/202611300001_client_enquiry_notifications.sql`.
4. Run it once.
5. If it stops because duplicate client email addresses exist, do not remove the protection. Review the duplicate rows first and resolve them deliberately.

After it runs, submit one test enquiry and verify:
- One client record is created or matched.
- The enquiry has a `client_id`.
- One `new_enquiry` notification is present.
- The enquiry remains visible in the Enquiries tab.

## Email delivery: reuse the existing Edge Function

Amanzi already has the `notify-enquiry` Edge Function and its `verify_jwt = false` configuration. This branch extends that same function rather than creating a second email service.

The function uses the existing secret names:
- `AMANZI_WEBHOOK_SECRET`
- `RESEND_API_KEY`
- `AMANZI_FROM_EMAIL`
- `AMANZI_NOTIFICATION_EMAIL` (optional; defaults to `amanziafrica@outlook.com`)

It also uses Supabase's built-in `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` runtime secrets to securely update the notification queue. These secrets must never be copied into browser JavaScript or GitHub files.

The sender address in `AMANZI_FROM_EMAIL` must belong to a domain verified with Resend. The administrator recipient can remain `amanziafrica@outlook.com`. A GitHub Pages address is a website host, not an email-sending domain.

## Configure Database Webhooks

Keep the existing webhook on `public.public_enquiries`:
- Event: INSERT
- Function: `notify-enquiry`
- Header: `x-amanzi-webhook-secret: <the same AMANZI_WEBHOOK_SECRET>`

The updated function sends the customer acknowledgement for this event. The administrator email is sent by the notification queue to avoid duplicate admin messages.

Add a second Database Webhook:
- Table: `public.admin_notifications`
- Events: INSERT and UPDATE
- Function: `notify-enquiry`
- Method: POST
- Header: `x-amanzi-webhook-secret: <the same AMANZI_WEBHOOK_SECRET>`

The function processes only notification rows with status `pending`. It claims a row before sending to prevent duplicate delivery, marks successful sends as `sent`, and stores provider errors as `failed`. The administrator can retry failed messages from the portal after the webhook is active.

## Rollout order

The SQL migration must be applied before the updated portal JavaScript is published, because the portal reads the new notification table.

1. Review the feature branch.
2. Apply the SQL migration in Supabase.
3. Deploy the updated existing `notify-enquiry` Edge Function.
4. Add the `admin_notifications` Database Webhook and confirm the existing `public_enquiries` webhook still points to `notify-enquiry`.
5. Verify the Resend sender identity and secrets.
6. Merge the reviewed feature branch into `main` so GitHub Pages publishes the matching portal and website changes.
7. Submit a test enquiry and test a client record edit.
8. Confirm the client link, notification log, and administrator email before treating the workflow as live.

## SEO, AIO and AEO

- Public home and enquiry pages have canonical URLs, metadata and social-sharing previews.
- The home page includes organisation/service structured data and visible question-and-answer content.
- `robots.txt` and `sitemap.xml` identify the public pages.
- `llms.txt` is included as an experimental plain-language reference for AI crawlers. It is not a guaranteed ranking signal.
- The portal sign-in page is marked `noindex,nofollow`; client records and private documents are not included in the public sitemap.
