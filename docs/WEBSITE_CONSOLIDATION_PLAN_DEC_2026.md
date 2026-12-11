# Website Consolidation Plan — December 2026

## Approved direction

The public website navigation is being simplified to four primary destinations:

1. Home
2. For Businesses
3. For Capital Partners
4. Insights

The site logo remains a home link. Client Login remains a utility action and START HERE remains the primary conversion action. This is a navigation simplification, not a blanket reduction in the number of HTML files.

## Page inventory and treatment

### Primary public destinations
- `index.html` — Home; explain Amanzi's market-architect proposition and route visitors to the two audience journeys.
- `businesses.html` — Business services, fees, readiness guidance, FAQs and business enquiry pathway.
- `capital-partners-agribusiness.html` — Institutional proposition, structured agribusiness opportunities and partnership enquiry pathway.
- `insights.html` — Searchable library of educational and institutional articles.

### Retain as supporting public resources
- `capital-readiness-checklist.html` — Retain as a practical resource linked from the business journey and relevant articles; it does not need a top-level navigation item.
- `apply.html` — Retain as the enquiry/application workflow reached through START HERE and service-specific links.
- `privacy.html` — Retain as a legal/privacy destination linked in the footer.
- Individual insight/article pages — Retain as standalone, indexable pages for search discovery and sharing. They are content assets, not extra navigation destinations.

### Retain as operational/private pages
- Client portal and authentication pages — Retain for existing client access; keep excluded from search indexing.
- Admin portal and related operational pages — Retain for internal administration; keep excluded from public navigation and search indexing.

## Navigation implementation in this branch

The four primary public pages use a consistent navigation order:
- Home
- For businesses
- For capital partners
- Insights
- Client Login (utility)
- START HERE (primary action)

The public logo remains linked to Home. The supporting resources and operational pages are not being deleted or renamed in this change.

## Content and SEO safeguards

- Preserve existing article URLs, canonical URLs, metadata, internal links and useful page content.
- Do not redirect or delete article pages simply to reduce the visible page count.
- Keep the capital readiness checklist accessible from relevant business and insight content.
- Keep application, privacy, login and administration functions separate from the marketing navigation.
- Review any future page retirement individually for inbound links, search value, form dependencies and operational use before changing it.

## Release controls

- This branch is based on the current `main` branch.
- The existing draft PR #5 is intentionally not merged or modified because it is diverged from `main`; its work requires a separate reconciliation review.
- This change is for review only. It has not been deployed to production.
- Before release: run link/reference checks, inspect desktop and mobile navigation, verify CTA destinations and confirm portal access and page indexing controls.
- Production deployment requires the user's separate approval after review.
