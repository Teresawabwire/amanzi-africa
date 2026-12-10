# Enquiry Acknowledgement and Calendly Follow-up Automation

**Status:** Implementation specification only. No production function, email provider, webhook, database object or outbound email has been configured by this document.

## 1. Objective

Every valid public enquiry should receive a prompt, reliable acknowledgement email that:
1. Thanks the person for contacting Amanzi Africa.
2. Confirms receipt without implying acceptance, eligibility or funding approval.
3. Provides the verified complimentary 15-minute Calendly booking link.
4. Explains that the relevant document checklist will be sent after the introductory conversation is booked (or supplied through the agreed secure workflow).
5. Reminds the person not to email sensitive identity or financial documents unless Amanzi has provided an approved secure channel.
6. Gives a monitored reply/contact route.

A separate post-booking workflow should send the correct checklist for the booked pathway/service, with a secure upload route only after the client journey is ready.

## 2. Verified current state (10 December 2026)

- Public enquiries are inserted directly from `apply.js` into `public.public_enquiries` using the Supabase browser client and publishable key.
- A database trigger currently processes new enquiries by creating/linking a prospective client and generating an admin notification.
- The production project has one active Edge Function: `invite-client`. No enquiry acknowledgement function or generic email dispatch function was found.
- The existing Calendly account has one active event type: **Amanzi Africa | Complimentary Introduction**, 15 minutes, instant booking.
- The verified booking URL is `https://calendly.com/teresanyangi-wabwire/amanzi-africa-complimentary-introduction`; it matches the link currently displayed on the website.
- The event description states that the discussion is introductory and not a credit decision or commitment to provide financing.
- The event type currently has one optional free-text preparation question. No booking webhook or enquiry-matching workflow was verified.
- No email provider credentials, verified transactional sender configuration, delivery webhook, or idempotent email outbox was verified in this audit.

**Conclusion:** the website's browser confirmation is not an email acknowledgement. Calendly is connected and the correct event exists, but there is no verified end-to-end email automation.

## 3. Proposed event-driven architecture

### A. Enquiry received

1. Visitor submits the public enquiry form.
2. Existing server-side database trigger creates/links the prospective client and admin notification.
3. In the same database transaction, enqueue an acknowledgement event/outbox record keyed by the enquiry ID and template version.
4. A server-side worker/Edge Function claims the queued record and sends the email through an approved transactional email provider.
5. Store provider message ID, attempt count, timestamps and final delivery state.
6. Retry transient failures with bounded backoff; do not retry permanent invalid-recipient or suppression errors indefinitely.
7. A unique idempotency constraint prevents duplicate acknowledgement sends for the same enquiry/template.

Do not send email from the visitor's browser. Do not expose email provider credentials or service-role keys in website JavaScript.

### B. Booking completed

1. Receive a signed/verified Calendly webhook for a newly created booking.
2. Verify webhook signature, event type, timestamp and replay protection.
3. Match the invitee to the enquiry using normalized email plus a booking correlation reference where available. Email alone is not sufficient when ambiguous.
4. If a confident match exists, mark the booking as scheduled and enqueue the relevant checklist email.
5. If no confident match exists, place it in a controlled review queue; do not attach it to the wrong client.
6. Cancellations and reschedules update booking status and do not trigger a second checklist unless policy requires it.
7. The checklist email is separately idempotent by booking ID, checklist version and recipient.

Calendly webhook capability, signing details, subscription permissions and available payload fields must be verified against the connected account and current official API documentation before implementation.

### C. Checklist selection and secure document handoff

Use a controlled mapping from service/pathway to approved checklist version:
- Financial Consultation: light preparation information; no sensitive document request by default.
- CreditReady: business KYC, director KYC where appropriate, financial statements/accounts, bank statements, existing debt, and management information.
- Working Capital Solutions: above as relevant, plus contracts/LPOs, invoices/receivables, buyer and supplier information, inventory/operating cycle.
- Business Growth Advisory: business profile, performance information, growth plan, budget/forecast and key commercial assumptions.
- Finance Partner / Capital Access: mandate-specific checklist confirmed by Credit & Risk/Founder; avoid implying a generic funding eligibility list.
- Institutional / partnership enquiry: institutional profile, mandate, target segments, instrument/partnership interest and proposed discussion topics; no SME KYC checklist.

A checklist must be version-controlled and approved. Do not attach a generic full KYC list to every enquiry. The email should direct the client to the authenticated portal or another approved private channel. Do not request bank statements, IDs or other sensitive files by ordinary email.

## 4. Draft acknowledgement email

**Subject:** Thank you for contacting Amanzi Africa

Hello {{first_name}},

Thank you for getting in touch with Amanzi Africa. We have received your enquiry and appreciate the opportunity to understand your business, financing or partnership objectives.

The next step is to arrange a complimentary 15-minute introductory conversation so we can understand what you are looking to achieve and identify an appropriate way forward.

**Book your conversation:**  
https://calendly.com/teresanyangi-wabwire/amanzi-africa-complimentary-introduction

After you book, we will share the relevant preparation or document checklist for your enquiry and explain the appropriate secure way to provide any supporting information that may be needed.

Please do not email bank statements, identity documents or other confidential financial records in reply to this message. We will provide an appropriate secure channel if supporting documents are required.

This acknowledgement confirms receipt only. It is not an assessment, financing approval or commitment to provide funding.

Kind regards,  
Amanzi Africa  
amanziafrica@outlook.com  
Juhudi Leo, Imara Kesho

Template requirements:
- Use first name only when safely parsed; otherwise use a neutral greeting.
- Escape HTML output and encode the booking URL safely.
- Include a plain-text fallback.
- Do not include sensitive details from the enquiry message.
- Do not expose internal pipeline stage, staff notes or risk assessments.

## 5. Minimum data model proposal

Do not alter production until reviewed and approved.

### `email_outbox`
- `id` UUID primary key
- `event_type`: enquiry_acknowledgement, booking_checklist, operational_notice
- `enquiry_id` nullable FK
- `client_id` nullable FK
- `booking_reference` nullable text
- `recipient_email_normalized`
- `template_key`, `template_version`
- `idempotency_key` unique
- `status`: queued, processing, sent, delivered, failed, suppressed, needs_review
- `attempt_count`, `next_attempt_at`
- `provider_message_id`, `last_error_code` (sanitized; no message body or secrets)
- `created_at`, `sent_at`, `delivered_at`, `updated_at`

### `booking_events`
- `id` UUID primary key
- `provider` (Calendly)
- `provider_event_id` unique
- `event_type`: invitee.created, invitee.canceled, rescheduled, other supported events
- `enquiry_id` nullable FK; `client_id` nullable FK
- `invitee_email_normalized`
- `event_status`
- `occurred_at`, `received_at`
- `match_status`: matched, unmatched, ambiguous, manually_linked
- sanitized metadata only; avoid storing unnecessary booking answers or sensitive free text

### Consent and suppression
- Preserve the existing enquiry-response consent as its own purpose.
- Do not interpret it as consent to newsletters or ongoing marketing.
- Maintain a suppression mechanism for invalid addresses, hard bounces and opt-outs where legally required.
- Keep a separate optional marketing opt-in record only if Amanzi later introduces promotional subscriptions.

## 6. Security, privacy and operational controls

- Keep provider API keys in Supabase Edge Function secrets or the provider's approved secret store.
- Verify webhook signatures and reject untrusted requests.
- Use database constraints for idempotency; application-level "check then send" alone is not sufficient.
- Use least-privilege database access and RLS; the public browser must never read or write the outbox or webhook event tables directly.
- Sanitize logs. Do not log full enquiry messages, bank information, identity details, access tokens or provider secrets.
- Apply rate limiting and abuse protection to public enquiry submission.
- Use SPF, DKIM and DMARC on the approved sending domain before production email.
- Record send attempts and provider responses; distinguish accepted by provider from delivered to inbox.
- Provide a manual review queue for unmatched bookings and repeated failures.
- Do not automatically send a checklist to a person whose booking was cancelled.
- Agree retention and deletion rules for message metadata and webhook payloads.

## 7. Provider decision

No transactional email provider is confirmed in the current project. Options to evaluate include:
- Supabase Auth SMTP only if its documented purpose and configuration support the required transactional messages; do not assume it is a general-purpose marketing mail service.
- A transactional email provider such as Resend, Postmark, Amazon SES or another provider selected by Amanzi, subject to sender-domain verification, pricing, regional/data-processing terms and deliverability.
- Outlook is available for manually drafted/sent communications, but a connected Outlook mailbox is not itself a verified event-driven bridge from Supabase to an automatic acknowledgement workflow.

Before selecting a provider, confirm sender address/domain, DNS access, data-processing terms, sending limits, webhook support, costs and operational ownership. Do not send from a personal mailbox without an explicit decision.

## 8. Implementation and test plan

1. Confirm the sender identity/domain and select the transactional provider.
2. Verify Calendly webhook support and subscription permissions for the connected account.
3. Approve the acknowledgement and pathway-specific checklist templates.
4. Create outbox and booking-event schema in a non-production environment.
5. Implement the database enqueue trigger and authenticated server-side sender.
6. Implement signed Calendly webhook receiver, deduplication and matching review queue.
7. Add delivery and failure monitoring; define a manual resend control with idempotency.
8. Test in staging using controlled test recipients and test enquiry records.
9. Obtain Founder approval for production migration, secrets, webhook subscription and live sends.

Acceptance tests:
- Valid enquiry creates exactly one acknowledgement outbox record.
- Duplicate trigger delivery does not create duplicate emails.
- Invalid email, spam/honeypot and non-consented submissions do not send acknowledgement.
- Transient provider failure retries within policy; permanent failure is surfaced.
- Provider acceptance and final delivery are recorded as separate states where supported.
- Email uses the correct Calendly URL and accurate introductory wording.
- Booking event signature and replay checks pass; invalid signatures are rejected.
- Booking matches only the correct enquiry/client; ambiguous matches go to review.
- One booking creates at most one checklist send per template version.
- Cancelled bookings do not trigger a checklist.
- Correct checklist is selected for the booked service/pathway.
- No sensitive documents are requested by ordinary email.
- Marketing subscription consent is never inferred from enquiry-response consent.
- No provider secret or private client data appears in browser code or logs.

## 9. Release boundary and decisions required

This document does not deploy code, configure DNS, add secrets, subscribe Calendly webhooks, change database permissions or send any email.

Required decisions before live implementation:
- Approved transactional sender address and domain.
- Selected provider and its approved account/credentials.
- Approval of the acknowledgement email wording and checklist timing.
- Whether the checklist is sent immediately after booking or after a human review for ambiguous service requests.
- Confirmation of Calendly webhook capabilities and matching fields.
- Approval of staging and production migration plan.

**Recommended approach:** one enquiry-triggered acknowledgement email, followed by one booking-triggered service-specific checklist email. Both should be server-side, idempotent, logged and privacy-conscious.
