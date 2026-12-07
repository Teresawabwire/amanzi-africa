# Amanzi Africa website and client workspace

Development work is maintained on **`amanzi-upgrade-2`**. Do not deploy this branch or merge it into `main` until the release checks below are complete and approved.

## Brand and entity
- Legal entity: Amanzi Africa Agritech Limited
- Trading brand: Amanzi Africa
- Brand palette: forest `#003820`, leaf `#106840`, fresh `#189040`, sage `#98C8A8`, mist `#EAF1EC`, antique gold `#B8860B`
- Typography: DM Sans and Libre Baskerville
- Tagline: Juhudi Leo, Imara Kesho

## Current site structure
- `assessment.js`: browser-only 15-question business readiness self-assessment; answers are not transmitted or stored
- Public enquiry form includes optional, non-sensitive screening bands for sector, years trading, turnover range, funding range/purpose, transaction evidence and financial-record availability. These are submitted only when the visitor chooses them and consents; they are stored in the existing enquiry message field for administrator review.
- Client portal onboarding milestones cover company KYC, director KYC, business profile, 12-month bank statements, buyer/supplier information, contracts/LPOs/invoices and signed engagement. Admins can classify or reclassify private documents so imported files can be mapped to the checklist.
- `index.html`: public website, expandable service pathways and public enquiry form
- `script.js`: mobile navigation and Supabase enquiry submission
- `styles.css`: public site and privacy notice styles
- `privacy.html`: public privacy notice
- `portal.html`: administrator workspace
- `portal.js`: administrator workspace, enquiry triage, client management, engagements, document and payment records, and role-based access
- `client-portal.html`: dedicated client sign-in and workspace
- `portal.css`: portal and workspace styling
- `drive-import.js`: read-only Google Drive folder importer for administrator use
- `supabase/upgrade-2.0-schema.sql`: schema reference

## Supabase
- Project: `ycerajvpuvhesmoigmms`
- Private document bucket: `client-documents`
- Maximum file size: 10 MB
- Allowed formats: PDF, JPG/JPEG, PNG, WEBP, DOC/DOCX, XLS/XLSX
- Public enquiries use the `public_enquiries` insert policy. A database trigger creates/reuses a prospective client record and an administrator notification.
- Client files must remain in private storage and be accessed only through authenticated policies or short-lived signed URLs.
- Never place a service-role key or other secret in browser code or this repository.

## Service pathways
Financial Consultation (KES 4,000); Amanzi Capital Access (fee agreed in writing); Amanzi CreditReady (KES 20,000); Amanzi Working Capital Solutions (KES 35,000); Amanzi Business Growth Advisory (KES 50,000); Amanzi Finance Partner (KES 100,000); Amanzi Fundraising (fee agreed in writing). A 3% success fee applies only where expressly agreed in writing for the relevant financing engagement.

## Business readiness assessment
- 15 questions across financial capacity, trading history, cash-flow management, transaction quality and documentation.
- The public self-assessment calculates a preliminary profile locally in the visitor's browser; no personal or financial answers are transmitted or stored.
- Results are educational only and must not be represented as a credit score, credit decision, eligibility decision or funding guarantee.
- Detailed underwriting/readiness review remains a separate human-led process using verified supporting information.

## Release checklist — not yet cleared
1. Test the public enquiry form end-to-end with a controlled test submission and verify enquiry, prospective client and notification records; remove test records safely after verification.
2. Test administrator login, client invitation, first-time client password setup, client login, document upload, view/download and administrator review using a controlled test account.
3. Test the Google Drive importer with a non-sensitive sample folder after the Google API key is correctly restricted and supplied by the administrator.
4. Confirm email invitation delivery and recovery-email delivery in the production Auth configuration.
5. Enable Supabase leaked-password protection and review the remaining security checks.
6. Have the privacy notice and consent wording reviewed for the Kenya Data Protection Act and applicable cross-border processing requirements.
7. Confirm the final approved engagement agreement, schedules, service-specific document checklists and payment workflow. Do not treat draft wording as a signed legal instrument.
8. Confirm all service fees, including Capital Access and Fundraising, in the engagement scope before publishing any additional fee claims.
9. Complete mobile, accessibility, browser and operational testing before promoting the development branch.

## Deployment
The live website remains on the existing production branch. This development branch is intentionally isolated. Once the release checklist is completed, review the branch diff and approve a controlled release; do not publish unfinished client workflows or expose client documents through public links.
