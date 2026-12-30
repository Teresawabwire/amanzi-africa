# Verification evidence reconciliation — 30 December 2026

**Scope:** Documentation reconciliation for PR #31; synthetic/non-production only.
**PR state:** Open, draft and unmerged.
**Verified PR head at review:** `ffced0407b8d54c373d4c888dead398223496a25`.

## Current automated test evidence

GitHub Actions was queried directly for the exact PR head above:

- Push event: run **52767840962**, Financial engine tests, completed **SUCCESS**.
- Pull-request event: run **52767851383**, Financial engine tests, completed **SUCCESS**.

The workflow executes the repository's Node test suite. These results confirm automated tests passed on this exact commit. They do not establish rendered PDF correctness, interactive browser QA, independent formula verification, Deployment acceptance or production clearance.

## Reconciliation of the 34-case verification register

The current `docs/independent-calculation-verification-register.md` lists cases V01–V34. The automated test file `tests/independent-calculation-verification.test.js` contains 34 corresponding test declarations. The register's earlier sentence saying a passing run confirms “these 28 assertions” is stale and inconsistent with its 34-case heading and the test file. The correct count is **34 automated synthetic test cases**.

This correction does not claim 34 independent reviewer workpapers. Automated expected-value assertions and independent Credit & Risk recalculation/sign-off are separate evidence. The reviewer name, review date, workpaper references, variances and disposition remain outstanding.

## Remaining independent acceptance evidence

1. Credit & Risk must independently recalculate all material formulas and document coverage beyond the selected 34 cases.
2. Deployment must provide current-preview desktop/mobile interactive QA, including Hasibu Lite print and Save-as-PDF outputs.
3. CR-010 remains open: the official letterhead source PDF is not accessible to the current working connection, so exact artwork cannot yet be derived or visually compared. The existing custom HTML header/footer remains in `hasibu-lite.js`.
4. Staging security regression tests require a confirmed staging project identity and authorised staging execution. No Supabase permission or Auth settings were changed.
5. Production merge, deployment, real-client document ingestion, OCR/AI and automated credit decisions remain prohibited under the current clearance.

## Acceptance status

**Automated synthetic test gate: PASS on the exact head above.**
**Independent formula verification: PENDING.**
**Rendered Hasibu official-letterhead output: BLOCKED by source-artwork access.**
**Interactive desktop/mobile QA: PENDING.**
**Staging security execution: BLOCKED pending confirmed staging target and execution authority.**
**Production use: NOT APPROVED.**

PR #31 must remain open, draft and unmerged.
