# Amanzi Africa enquiry email notifications

This integration sends (1) a new-enquiry alert to the Amanzi administrator and
(2) an acknowledgement to the person who submitted the enquiry.

## Security design

- Email sending runs in a Supabase Edge Function, not in public browser JavaScript.
- The Resend API key and webhook shared secret are Supabase Edge Function secrets.
- A custom secret header authenticates the database webhook.
- No service-role key or email-provider key is placed in GitHub Pages code.
- The function only accepts INSERT events for public.public_enquiries.

## One-time setup required

### 1. Configure Resend

Create a Resend account and verify a sender domain/address. Use an address on a
domain you control as the sender; do not use an unverified address. Create an API
key with permission to send email.

### 2. Deploy the Edge Function

In Supabase, open Edge Functions and create/deploy a function named
`notify-enquiry` using `supabase/functions/notify-enquiry/index.ts`.

The accompanying `supabase/config.toml` sets `verify_jwt = false` because the
database webhook uses its own shared-secret header. Keep the shared-secret check
in the function enabled.

### 3. Add Edge Function secrets

In Supabase Edge Function secrets, add:

- `RESEND_API_KEY` = your Resend API key
- `AMANZI_FROM_EMAIL` = your verified sender, e.g. `Amanzi Africa <notifications@your-verified-domain>`
- `AMANZI_NOTIFICATION_EMAIL` = `amanziafrica@outlook.com`
- `AMANZI_WEBHOOK_SECRET` = a long, random secret you generate and keep private

Use the exact same `AMANZI_WEBHOOK_SECRET` value in the webhook header in step 4.
Never paste any of these secrets into GitHub files or public website code.

### 4. Create the Database Webhook

In Supabase, open Database Webhooks and create a webhook with:

- Name: `amanzi-new-enquiry-email`
- Table: `public.public_enquiries`
- Events: INSERT only
- Type: Supabase Edge Function
- Function: `notify-enquiry`
- HTTP method: POST
- Header: `x-amanzi-webhook-secret`
- Header value: the same value used for `AMANZI_WEBHOOK_SECRET`

Save the webhook. Do not enable UPDATE events; that would send duplicate acknowledgements
when enquiry statuses change.

## Test

Submit one genuine test enquiry using an email address you control. Confirm that:
1. the enquiry appears in the administrator portal;
2. the administrator receives the alert at amanziafrica@outlook.com;
3. the submitting address receives the acknowledgement.

If an email does not arrive, check Supabase Edge Function logs and Resend delivery
logs. The website enquiry form remains independent of email delivery: a successful
database submission is still shown as received even if email delivery is temporarily
unavailable.

## Important

This is a transactional acknowledgement only. It does not subscribe the person to
marketing messages, create a client login, or approve financing.
