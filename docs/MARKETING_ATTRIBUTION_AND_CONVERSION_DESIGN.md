# Amanzi Africa Marketing Attribution and Conversion Design

**Status:** Review specification only. This document does not change the production website, database, analytics configuration, campaign accounts or client records.

## 1. Purpose

Create a reliable, privacy-conscious measurement path from marketing activity to commercial outcomes:

**Campaign/content → website visit → pathway/service interest → enquiry → qualified conversation → discovery call → proposal → paid engagement → collected revenue → financing outcome / partner referral.**

Marketing owns campaign attribution and aggregate performance. Sales owns individual prospect follow-up and qualification. Credit & Risk owns independent assessment. Founder retains reserved decisions. Marketing must not receive confidential client financial documents, credit opinions or Hasibu Passport contents.

## 2. Verified current-state audit

Repository and database source inspected on 10 December 2026:

- The public `apply.html` enquiry form collects name, enquiry type, organisation, email, telephone, country, service interest, message and consent to use the information to respond to the enquiry.
- `apply.js` reads URL parameters `pathway`, `utm_source`, `utm_medium`, `utm_campaign` and `utm_content`; it also retains a landing-page path and referrer hostname in session storage.
- On submission, the current implementation appends these values to the free-text `public_enquiries.message` field under a `[Campaign attribution]` label. It does not store them in dedicated structured columns.
- The enquiry form currently sends a confirmation message in the browser and displays the Calendly link. This is not evidence of an automated acknowledgement email.
- The existing Calendly URL is `https://calendly.com/teresanyangi-wabwire/amanzi-africa-complimentary-introduction`. Attribution persistence through the external booking journey has not been verified.
- The verified `public_enquiries` table has no dedicated first-touch, last-touch, campaign, landing-page or click-ID columns. Its current fields include identity/contact details, client type, organisation, service interest, free-text message, consent, status, timestamps and client link.
- The existing schema includes clients, engagements, invoices and payment schedule records, which may support downstream commercial outcome reporting after safe, consistent linkage and reconciliation.
- No dedicated Marketing role exists in the current profile role constraint. Existing roles are admin, client_admin, finance_ops and client.
- No live production analytics/tag manager, ad platform conversion pixel, or completed analytics connection has been verified in this audit. Do not infer traffic or campaign performance from the absence of data.
- The existing enquiry trigger creates/links a prospective client and admin notification. No schema or trigger changes are proposed by this audit.

**Key finding:** attribution capture is partially present but fragile: campaign data is embedded in a free-text client message rather than stored as structured, validated, queryable fields. This prevents reliable reporting and risks mixing internal tracking metadata with the visitor's own enquiry narrative.

## 3. Audience and channel model

Keep two clear audience journeys with separate campaign taxonomies:

### SME / business audience
- Primary channels: TikTok, Facebook and Instagram.
- Message territory: orders, customers, stock, working capital, cash-flow timing, finance readiness and business growth.
- Primary destination: `businesses.html`, relevant service pages or `apply.html?pathway=business`.
- Primary conversion: valid business enquiry or booked introductory conversation.
- Secondary conversion: qualified discovery, paid consultation/mandate and collected fee.

### Institutional / capital-partner audience
- Primary channels: LinkedIn and X.
- Message territory: structured agribusiness opportunities, transaction evidence, stronger deal flow, risk intelligence, aggregation and better-informed capital decisions.
- Primary destination: `capital-partners-agribusiness.html` or relevant institutional insight.
- Primary conversion: institutional enquiry or partner conversation.
- Secondary conversion: qualified partner discussion, information exchange under agreed controls, referral or documented mandate.

Do not compare raw engagement rates across channels as if they were equivalent commercial outcomes. Report each audience and funnel separately.

## 4. Attribution data model

Use structured, bounded fields. Do not place campaign data in the free-text message field once structured fields are available.

Recommended enquiry attribution fields (migration proposal only):
- `attribution_first_source`, `attribution_first_medium`, `attribution_first_campaign`, `attribution_first_content`;
- `attribution_last_source`, `attribution_last_medium`, `attribution_last_campaign`, `attribution_last_content`;
- `first_landing_path`, `last_landing_path`;
- `first_referrer_host`, `last_referrer_host`;
- `pathway` (business, capital_partner, general, unknown);
- `campaign_id` (internal controlled code, nullable);
- `attribution_captured_at`;
- optional platform click identifiers only where there is a defined purpose, lawful basis, retention rule and security control.

Implementation rules:
1. First-touch fields are write-once for a prospect's acquisition journey; repeat visits must not overwrite them.
2. Last-touch fields update only under a documented attribution window and should not erase first-touch provenance.
3. Preserve both the original landing path and the conversion page.
4. Normalize and length-limit all values; accept only known UTM keys and strip control characters.
5. Treat source/medium/campaign as untrusted input, not proof of a paid click or a verified platform conversion.
6. Do not store full referrer URLs, query strings that may contain personal information, or arbitrary tracking payloads.
7. Do not put tracking identifiers into the free-text enquiry narrative, admin notification text or client-facing documents.
8. Repeat enquiries should link to the existing client record where correctly matched, while preserving each enquiry's own campaign touchpoints.

Do not introduce new production columns until a migration, RLS review, retention decision and test plan are approved.

## 5. UTM and campaign naming convention

Use lowercase, stable, readable values:

- `utm_source`: platform or origin, e.g. `linkedin`, `x`, `instagram`, `facebook`, `tiktok`, `partner_referral`, `email`.
- `utm_medium`: distribution type, e.g. `organic_social`, `paid_social`, `referral`, `email`, `event`, `organic_search`.
- `utm_campaign`: campaign objective + audience + period, e.g. `working_capital_sme_2026q4`, `agribusiness_dealflow_institutional_2026q4`.
- `utm_content`: creative or asset variant, e.g. `problem_hook_video01`, `cashflow_carousel02`, `founder_insight_post01`.
- `pathway`: `business`, `capital_partner` or `general`.

Avoid personal names, phone numbers, email addresses or client names in URLs and campaign codes.

## 6. Funnel definitions and management metrics

Every metric needs a definition, reporting period, source and accountable owner.

| Funnel stage | Count / measure | Definition | Owner |
|---|---|---|---|
| Reach | Impressions / reach | Platform-reported exposure; not deduplicated across channels | Marketing |
| Attention | Video completion, saves, shares, meaningful clicks | Platform-specific engagement; report definitions separately | Marketing |
| Website | Sessions and landing-page visits | Analytics sessions with source/medium and pathway where available | Marketing |
| Enquiry | Valid enquiries | Unique non-test enquiries after spam/duplicate handling | Marketing reports; Sales owns response |
| Qualified conversation | Sales-qualified prospects | Meets documented Sales checklist; not a credit approval | Sales |
| Discovery | Completed discovery calls | Call occurred and outcome recorded | Sales |
| Proposal | Proposals issued | Dated proposal with defined scope and fee | Sales |
| Paid engagement | Signed engagement + payment evidence | Signed mandate and confirmed payment under finance records | Sales/Finance |
| Collected revenue | Cash collected | Reconciled receipts/payments, net of reversals/refunds as applicable | Finance / Founder |
| Financing outcome | Application/referral and facility outcome | Separate requested, submitted, approved, accepted and disbursed states | Credit & Risk / Founder |
| Partner outcome | Qualified partner conversations and referrals | Recorded counterpart, mandate fit, next step and owner | Founder / Partnerships |

Core conversion ratios:
- Enquiry rate = valid enquiries / attributable website sessions.
- Qualification rate = Sales-qualified prospects / valid enquiries.
- Discovery completion rate = completed discovery calls / discovery calls booked.
- Proposal rate = proposals issued / completed discovery calls.
- Paid conversion = paid engagements / proposals issued.
- Collected revenue per paid engagement = reconciled collected fees / paid engagements.
- Channel acquisition cost = attributable campaign spend / valid attributable enquiries or paid engagements (report both where spend data exists).
- Time to first response and stage ageing = elapsed time from enquiry/stage entry to action.
- Partner conversion = qualified partner discussions progressing to a documented next step / qualified partner discussions.

Never calculate a conversion ratio with a missing or zero denominator. Show "not available" rather than zero where tracking is absent. Exclude known test enquiries from commercial performance reporting and label test records explicitly.

## 7. Website and booking journey

- Preserve audience-specific landing pages and pathway query values.
- Ensure all social bio links, campaign links and Insight CTAs use the approved UTM convention.
- Keep the public form limited to initial enquiry information. Do not invite bank statements, identity documents or confidential attachments on the public form.
- Preserve attribution when a visitor moves from an article or landing page to the enquiry form, subject to consent and applicable privacy rules.
- The current Calendly booking link should be tested for source persistence and booking-to-enquiry matching before claiming booking attribution works.
- If Calendly cannot carry and return the needed fields reliably, use a controlled booking follow-up question or a secure server-side integration only after provider capability and privacy review.
- A browser success message is not a substitute for an enquiry acknowledgement email. The email automation is a separate workstream and must have deduplication, delivery logging and verified sender configuration.
- Add conversion events only after selecting an analytics platform and reviewing its cookies, data transfers, retention and consent requirements.

## 8. Privacy, consent and access

- The existing enquiry consent is for responding to the requested enquiry. Do not treat it as consent to receive ongoing promotional marketing.
- Any newsletter, nurture or promotional subscription must use a separate, optional, affirmative opt-in with its own timestamp, notice/version and unsubscribe mechanism.
- Complete a Kenya Data Protection Act / ODPC compliance review for analytics cookies, pixels, cross-border processing, processor agreements, retention and data-subject rights before enabling third-party tracking.
- Prefer aggregate analytics and pseudonymous campaign codes. Do not expose individual prospect identity or conversion history to public ad platforms.
- Marketing may see campaign source, aggregate funnel metrics and limited lead-status outcomes needed to assess campaigns. It must not see bank statements, KYC files, detailed credit analysis or Hasibu Passport contents.
- Sales sees assigned prospects and follow-up status. Credit & Risk receives only referred cases and relevant evidence. Founder/admin has oversight.
- Enforce access with server-side authorization and Supabase RLS; hiding dashboard controls is not a security boundary.
- Set a documented retention schedule for raw analytics and attribution fields. Do not retain tracking identifiers indefinitely by default.

## 9. Implementation sequence

1. Confirm analytics approach and privacy posture; no vendor is assumed or connected.
2. Agree controlled UTM dictionary and campaign-code register.
3. Design migration for structured first-touch/last-touch attribution and pathway fields.
4. Review RLS so Marketing can read only permitted campaign and aggregate fields.
5. Implement safe capture in the public site without overwriting first touch or changing client-entered message text.
6. Instrument key events: landing view, pathway selection, CTA click, form start, form submit success/failure, booking click and completed booking where provider integration supports it.
7. Connect analytics with consent controls and a data-processing review.
8. Link enquiry → client → engagement → invoice/payment using internal IDs; report outcomes from reconciled business records, not ad-platform self-attribution alone.
9. Build a management dashboard with weekly and monthly funnel movement, channel quality, spend, response times, paid conversion, collected revenue and partner outcomes.
10. Pilot with test records, verify duplicates and attribution persistence, then obtain Founder approval before production release.

## 10. Acceptance tests

1. First-touch source/campaign is preserved when a visitor returns via a different campaign.
2. Last-touch is updated only according to the approved rule.
3. Campaign parameters survive navigation from landing page/article to enquiry form.
4. The visitor's message remains separate and unchanged by tracking metadata.
5. Missing UTM values are recorded as unknown/direct only under the documented rule, not fabricated.
6. Malformed or excessively long parameters are safely rejected or normalized.
7. Repeat enquiries link to the correct existing client without overwriting earlier enquiry attribution.
8. A test enquiry is excluded from commercial reporting.
9. Marketing cannot access private documents, KYC data, credit assessments or passport details.
10. Sales and Credit & Risk see only records permitted by their roles.
11. Enquiry, booking, engagement and payment events are deduplicated and traceable.
12. Dashboard totals reconcile to source enquiry and finance records for the same reporting period.
13. Marketing opt-in is distinct from enquiry-response consent.
14. Cookie/pixel behaviour respects the approved privacy and consent design.

## 11. Release boundary and open decisions

This is a design specification only. No analytics provider has been selected, no production migration or tracking tag has been installed, no advertising account has been connected, and no campaign has been launched by this document.

Decisions required before implementation:
- Approved analytics platform and whether to use a privacy-minimising/self-hosted option.
- Whether Amanzi intends to run paid campaigns now or initially measure organic and referral channels only.
- Named Marketing role owner and approved access scope.
- Attribution window and first-touch/last-touch reporting policy.
- Privacy notice/cookie notice wording, lawful basis, consent requirements and retention schedule.
- Whether Calendly booking events can be integrated reliably and lawfully.
- Approval of a staging migration and RLS test plan before production changes.

**Recommended starting point:** implement the controlled UTM dictionary and structured first-/last-touch fields first; keep paid pixels and third-party marketing automation out until traffic, consent and data-governance requirements are clear.
