# Amanzi Africa — Domain and Hosting Transition Checklist

**Status:** Planning checklist only. No domain has been purchased, DNS changed, hosting moved or production deployment triggered.

## 1. Ownership and registration

- [ ] Select and approve the permanent Amanzi Africa domain name.
- [ ] Register it in the legal entity's name where the registrar supports this, or ensure the company has documented control and transfer rights.
- [ ] Use a company-controlled email address for registrar ownership and renewal notices.
- [ ] Enable multi-factor authentication, registrar lock and account recovery controls.
- [ ] Record the registrar, registrant, renewal date, payment owner and recovery contact in Amanzi's secure records.
- [ ] Enable automatic renewal only against an approved company payment method and confirm renewal notices reach more than one authorised contact.
- [ ] Keep registrar credentials and recovery codes out of GitHub, website code and ordinary email.

## 2. Keep the application architecture stable

**Recommended default:** register the permanent domain with the chosen provider (including Safaricom if selected), but keep the existing application on Vercel and the database/private document storage on Supabase.

Domain registration, DNS management and web application hosting are separate services. Buying a domain from Safaricom does not, by itself, require moving the Amanzi application to Safaricom hosting.

Do not migrate application hosting unless a confirmed technical, contractual or regulatory requirement makes it necessary. A hosting move would add avoidable risk to the client portal, authentication, private document storage, payment callbacks and ongoing maintenance.

## 3. DNS and Vercel connection

- [ ] Confirm the registrar allows the required DNS records and gives Amanzi control of DNS or custom nameservers.
- [ ] Add the approved domain to the existing Amanzi Vercel project.
- [ ] Use the exact DNS record values shown in Vercel for the apex domain and any `www` subdomain. Do not guess A, ALIAS or CNAME values.
- [ ] Decide the canonical hostname (apex or `www`) and configure one permanent redirect to it.
- [ ] Keep the existing Vercel domain available as a controlled fallback during the transition.
- [ ] Wait for DNS verification and Vercel SSL/TLS certificate issuance before announcing the new domain.
- [ ] Confirm HTTPS, redirects, root page, all public pages, Insights articles, forms and client/admin login routes.

## 4. Application configuration to review

Before cutover, identify and update only the settings that contain the old public base URL:

- [ ] Canonical URLs, Open Graph URLs and social-sharing metadata.
- [ ] XML sitemap and robots references.
- [ ] Authentication redirect/allowed-origin settings in Supabase.
- [ ] Supabase Storage CORS/origin settings, if currently restricted by hostname.
- [ ] Booking and enquiry return URLs.
- [ ] Safaricom M-PESA callback and result URLs once the payment integration is approved.
- [ ] Email links, sender-domain configuration and SPF/DKIM/DMARC records if Amanzi adopts domain-based email.
- [ ] Any external analytics, Search Console or social profile website links.

Keep Supabase project URL, database records, storage bucket and access policies unchanged unless a separate approved migration plan is produced.

## 5. Cutover and rollback sequence

1. Confirm domain ownership, DNS control and registrar recovery access.
2. Add the domain to Vercel and apply the exact DNS values Vercel provides.
3. Verify HTTPS and the canonical redirect.
4. Update and QA public absolute URLs, authentication redirects, forms and callbacks.
5. Test client and administrator sign-in, private document access and enquiry routing using authorised test accounts only.
6. Verify all public routes, images, forms, SEO metadata and sitemap on the permanent domain.
7. Monitor errors and form delivery after cutover.
8. Retain the previous Vercel hostname during the agreed transition period.
9. If a critical issue occurs, restore the prior DNS/redirect configuration and investigate before retrying.

## 6. Release gate

- [ ] Domain name and registrant details approved by Amanzi.
- [ ] DNS access and renewal ownership documented.
- [ ] Vercel domain verification and SSL are READY.
- [ ] Supabase authentication and private storage still work.
- [ ] Public pages, enquiry flow and booking links pass QA.
- [ ] M-PESA callbacks are updated only after the collection integration is approved.
- [ ] Rollback route is documented and tested.
- [ ] Final cutover is authorised by Amanzi.

**This checklist does not authorise domain purchase, DNS changes, hosting migration or production deployment.**
