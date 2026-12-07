# Amanzi Africa internal assessment workspace — validation plan

## Environment and safety

- Development branch: `amanzi-integrated-phase1`.
- Production Supabase project: `amanzi-africa-client-portal` (`ycerajvpuvhesmoigmms`).
- The production database has **not** received the internal-assessment SQL.
- Do not apply `supabase/sql/internal_assessment_reports.sql` to production during validation.
- The project currently has no Supabase development branch. Creating one was quoted at **US$0.01344 per hour**. Obtain Teresa's explicit approval before creating it; check current pricing again at that time.
- Do not copy production client records into a test environment. Use synthetic test businesses and test users only.

## Pre-test review

- [ ] Confirm the Supabase test branch is available and healthy.
- [ ] Apply the reviewed SQL to the test branch only.
- [ ] Confirm the `amanzi_internal` schema exists and is not exposed through the Data API.
- [ ] Confirm no direct table privileges are granted to `anon` or `authenticated`.
- [ ] Confirm each public RPC rejects anonymous and non-admin users.
- [ ] Confirm an authorised test administrator can call each RPC.
- [ ] Confirm the existing `private.is_admin()` function and existing portal access controls remain unchanged.

## Functional test cases

1. Sign in as a test administrator and confirm the assessment workspace loads.
2. Confirm synthetic client records appear in the client selector.
3. Create a Business Intelligence draft with all domains scored; verify weighted score and letter grade.
4. Create a Debt & Transaction Risk draft with one or more domains unassessed; verify score and grade remain null.
5. Confirm risk flags, evidence gaps, recommendations and analyst notes persist.
6. Open a saved report; confirm viewing is recorded in the audit log.
7. Mark a draft as reviewed; verify the status and reviewer metadata.
8. Finalise a reviewed report; verify it becomes locked.
9. Confirm a draft cannot be finalised directly and a reviewed report cannot be moved back to draft.
10. Print a report; confirm export is logged before the browser print dialog opens.
11. Sign in as a non-admin and confirm all report RPCs reject access.
12. Sign out and confirm no report data is available.
13. Verify no report information is returned to the public readiness assessment or public website.

## Website checks

- [ ] Check the seven product cards expand and collapse on desktop and mobile.
- [ ] Check the individual product illustrations and text remain readable at narrow widths.
- [ ] Follow every Start Here link and confirm the readiness assessment loads.
- [ ] Complete the assessment using dummy values and confirm the result is presented without sending or storing financial data.
- [ ] Check navigation, telephone/email links, brochure link and footer.
- [ ] Confirm no client financial records, internal report content or credentials are present in public repository files.

## Release gate

No production database migration or public website deployment until all test cases pass, the security findings are reviewed, and Teresa explicitly approves the release.
