# Website source QA — 11 December 2026

**Branch:** `website/simplified-public-navigation`  
**Pull request:** #6 — draft, unmerged  
**Latest preview commit:** `2d8a18010d6347386c111e6e3da49b3c8ea579b8`  
**Vercel preview:** https://amanzi-africa-kaye90kgh-teresagaudensiaabongowabwire-1496.vercel.app  
**Deployment state:** READY (Vercel deployment record inspected; this is a preview, not production).

## Changes completed in this review

- Updated the homepage social description to describe Amanzi as a financial intelligence, risk architecture and capital mobilisation platform.
- Reframed the homepage About heading and explanatory copy around fragmented business/transaction information, decision-ready intelligence, risk assessment and appropriate capital pathways.
- Updated the Insights page kicker to use the same platform identity.
- Existing business and capital-partner pages already carry the platform identity.

## Automated source checks

The four primary public pages were fetched from the PR branch and checked programmatically.

| Check | Home | Businesses | Capital partners | Insights |
|---|---:|---:|---:|---:|
| Exactly one H1 | PASS | PASS | PASS | PASS |
| Four primary navigation destinations present | PASS | PASS | PASS | PASS |
| Platform identity terms present | PASS | PASS | PASS | PASS |
| START HERE destination present | PASS | PASS | PASS | PASS |
| Client Login destination present | PASS | PASS | PASS | PASS |
| Canonical URL present | PASS | PASS | PASS | PASS |
| Meta description present | PASS | PASS | PASS | PASS |

## Release and QA limitations

The automated checks above validate source structure and required text. They do **not** establish that the rendered pages are visually correct or that browser interactions work.

Still required before PR approval/merge:
1. Human desktop and mobile visual inspection of the latest preview.
2. Browser checks of mobile menu open/close and navigation destinations.
3. Test START HERE and service-specific enquiry links.
4. Test Client Login routing without changing or exposing client data.
5. Check internal links, image loading/crops and console/network errors.
6. Confirm privacy notice and enquiry consent presentation.
7. Review the FX insight's external image and replace it only after the approved library image has been transferred and verified in the repository.

## Current disposition

**Source-level checks: PASS. Rendered/browser QA: PENDING. Production release: NOT AUTHORISED.**

Do not merge or promote this preview until the remaining checks are completed and the Founder explicitly approves release.
