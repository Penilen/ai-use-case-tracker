# AI Use-Case Tracker roadmap

**Academy submission deadline — extended to 17 December 2026. Exact submission time to be confirmed.** Prioritize mandatory Academy functionality, security and deployment. Defer CSS-001 semantic token consolidation until mandatory functionality is complete.

**Phases 00–08 complete within the accepted QA scope. Phase 09 development, testing and deployment are complete. Academy submission awaits owner confirmation.**

The numbered steps follow the Academy specification's suggested order. Checked items are complete. Unchecked items are pending.

## 1. Set up Supabase

- [x] Create a Supabase Free project.
- [x] Disable email confirmation and save the settings.

## 2. Set up GitHub and project instructions

- [x] Analyze requirements and plan the application architecture.
- [x] Verify the local development environment.
- [x] Create and clone the public GitHub repository.
- [x] Create, review and commit `AGENTS.md`.
- [x] Initialize the frontend with React, TypeScript, Vite and Tailwind CSS.
- [x] Run lint and production build checks successfully.
- [x] Visually verify the placeholder page.
- [x] Configure `.gitignore` and commit `.env.example`.
- [x] Open the initial setup pull request (#1) from `chore/project-setup` to `main`.
- [x] Merge PR #1 into `main` at `3c2bec6`.

## 3. Plan and migrate the database

Tasks 01.01–01.11 are complete.

- [x] Design the `departments`, `profiles` and `use_cases` tables, relationships and constraints.
- [x] Approve the [database and security plan](AGENTS.md#database), including six RLS policies, restricted grants and three triggers.
- [x] Inspect the hosted Supabase database before executing any migrations.
- [x] Write and review all five migrations in `supabase/migrations/`.
- [x] Apply all five migrations manually in order through the Supabase SQL Editor.
- [x] Verify three application tables, five departments, four security functions, three triggers and six RLS policies.
- [x] Verify ownership, table, column and function permissions and exclusion of `private` from the Data API.
- [x] Verify automatic employee profile creation, all seven invalid signup causes in Auth logs and manual manager promotion.
- [x] Test allowed and denied operations through the Data API. The [final hosted run](docs/database-security-testing.md#final-hosted-run) recorded 73 PASS, 0 FAIL, 0 BLOCKED.
- [x] Verify cleanup left 0 Auth users, 0 profiles, 0 use cases and 5 departments.
- [x] Task 01.11 — PR #2 merged `feature/database-security` into `main` at `c8a5cb7`, completing Phase 01.

Before using the Supabase CLI, reconcile its migration history with the hosted database. Do not replay the manually applied migrations.

## 4. Implement authentication and deploy

- [x] Task 02.0 — Impeccable Setup & Visual Design Foundation. The product owner approved [PRODUCT.md](PRODUCT.md) and [DESIGN.md](DESIGN.md).
- [x] Task 02.1 — Supabase Client Integration. Validate public configuration and verify anonymous department access with a read-only request.
- [x] Task 02.2 — Authentication State & Profile Management. Mount the shared provider and synchronize sessions with database profiles.
- [x] Task 02.3 — Implement employee registration with Supabase departments and trigger-based profile creation.
- [x] Task 02.3 — Complete [current acceptance checks](docs/qa/test-execution.md#current-acceptance) on 13 December 2026, including hosted signup, profile loading, session persistence after refresh, duplicate rejection and password enforcement. Both reported defects are closed.
- [x] Commit Task 02.3 after approval.
- [x] Task 02.4 — Implement login, registration links and logout with the shared AuthProvider. Run local simulations.
- [x] Task 02.4 — Complete [current acceptance checks](docs/qa/test-execution.md#task-024-login-and-logout) on 13 December 2026. The owner verified employee login, session persistence, logout, navigation and registration regression in Chrome Incognito.
- [x] Commit Task 02.4 after approval.
- [x] Task 02.5 — Add dedicated public routes, profile and role guards, unauthorized and missing page states, and the responsive authenticated layout with three placeholder pages.
- [x] Add `public/_redirects` containing the single line `/* /index.html 200` for SPA routing. Verify the built file and local preview paths.
- [x] Task 02.5 — Separate initial loading from same-session revalidation and verify the [lifecycle policy](README.md#authentication-lifecycle) locally.
- [x] Task 02.5 — Complete [current acceptance](docs/qa/test-execution.md#task-025-routing-and-layout) on 13 December 2026. All 41 routing checks passed. Close BUG-AUTH-002 for refresh and tab-return flicker after nine manager and five employee retests.
- [x] Commit Task 02.5 after approval.
- [x] Task 02.6.2 — Install [reference-only Unslop](README.md#unslop-reference-only) locally for explicit use. Verify archive integrity, attribution, metadata and unchanged Impeccable files.
- [x] Task 02.6.2 complete — The product owner manually verified Codex autocomplete for both `$unslop` and `$impeccable`. Both checks passed.
- [x] Task 02.6 — Implement and accept the UI/UX refinement. UX-AUTH-001 closed within scope.
  - [x] Task 02.6.3 — Complete the read-only Unslop source audit. Record the [audit findings and visual observations](DESIGN.md#direction-c--hybrid-editorial-workspace) separately.
  - [x] Task 02.6.4 — Specify Direction C, Hybrid Editorial Workspace. The product owner approved the direction after reviewing concepts and screenshots. Authentication layout implementation was approved for Task 02.6.5.
  - [x] Task 02.6.5 — Refine the 39/61 authentication split, Manrope 650 headings and shared Login (416px) and Registration (512px) variants. Correct password pairing across the desktop breakpoint.
  - [x] Task 02.6.6 — Add one completion bar above five unchanged vertical password rules. Enhance the native Department picker with a centered trigger and platform fallback. The owner passed [V01–V08](docs/qa/test-execution.md#hybrid-editorial-authentication-ui).
  - [x] Department decision — Retain native selection with progressive enhancement. Any custom replacement requires separate approval.
  - [x] Task 02.6.7 — Editorial Workspace accepted for employees and managers on desktop and mobile. Reduced the sidebar from 288px to 252px, refined active links and icons, aligned workspace content and compacted the account row with initials and labeled sign-out icons. Offline Chrome measured a 294px expanded manager header. [N01–N07](docs/qa/test-execution.md#editorial-workspace-navigation) passed, including real-session sign-out for both roles and employee denial on direct manager URLs.
  - [x] Task 02.6.8 — Refined recovery presentation in CSS. [Recovery QA](docs/qa/test-execution.md#recovery-and-sign-out-navigation) passed 51/51 offline checks and 9/9 owner criteria, including two covered by the 6/6 sign-out retest. BUG-AUTH-003 Closed — Verified. Successful sign-out replaces the current route with `/login`.
  - [x] Task 02.6.9 — Complete the audit and five [locally verified corrections](docs/qa/test-execution.md#targeted-accessibility-and-compatibility-corrections). Owner checks A01–A04 passed. Retain comprehensive accessibility checks, including zoom, reflow, contrast, forced colors and screen-reader behavior, plus extended hosted authentication verification.
- [x] Task 02.7 — [Focused pre-deployment authentication QA](docs/qa/test-execution.md#focused-authentication-qa) complete. Existing owner evidence and three additional lifecycle simulations support PR review.
- Deferred — LIFE-M02 remains **Partial**. Natural hosted renewal, expiry and manager gating during renewal remain unverified. Prolonged loading and profile failure recovery passed locally with simulated responses.
- Retain incomplete [registration and route cases](docs/qa/test-execution.md#task-025-routing-and-layout), including full department UUID comparison, rapid submissions, network and validation focus checks, password managers, responsive errors, accessibility and browser compatibility.
- [x] Phase 08 repeated targeted Data API checks. Local simulations covered rate limiting, logout failure and both signup responses. Preserve controlled QA accounts and reconcile test data separately from grading data.
- [x] Task 02.8 — PR #4 merged `feature/auth` into `main` at `5e2575c`, completing Phase 02.

### Phase 03 — Initial Netlify deployment complete

- [x] Connected GitHub and configured automatic deployments from `main`. Netlify successfully built `5e2575c` with `npm run build` and published `dist` on 14 December 2026.
- [x] Configured `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Netlify. Set the Supabase Site URL to the production URL. Email confirmation is disabled.
- [x] Verified public HTTPS access to [AI Use-Case Tracker](https://ai-use-case-tracker-5wlj.netlify.app) in Incognito. Production functional checks passed **13/13** (employee 7/7, manager and general 6/6), including protected routes, SPA refresh and the GitHub footer.

**Follow-up verification**

- [x] Product owner confirmed automatic Netlify redeployment after a subsequent merge to `main`. The Phase 04 production login and logout checks closed the outstanding smoke test.
- [x] ROUTE-M09 — Phase 08.3A covered production direct entry and refresh across all five named routes.

## 5. Implement employee use case management

### Phase 04 — Employee use cases complete

- [x] Tasks 04.1–04.4 — Inspect the existing contracts and implement owner-scoped listing, creation, editing and confirmed deletion for employees and managers.
- [x] List each employee's own use cases newest first, showing title, AI tool, hours saved per week and status.
- [x] Require a title, problem description, AI tool, department and non-negative hours saved per week on the form. Load department options from the database.
- [x] Ensure every new use case starts with status `Idea` and no manager comment.
- [x] Show employees the status and manager comment as read-only fields.
- [x] Verify employees cannot access others' records or set review fields.
- [x] Task 04.5 — [Local acceptance and targeted security regression](docs/qa/test-execution.md#phase-04-employee-crud). Owner checks passed 19/19 functional and 5/5 visual. Hosted checks passed 9/9. Offline fixes passed 14/14 plus CRUD-R07.
- [x] Task 04.6 — Prepare documentation and review the release on `feature/use-case-form`.
- [x] PR #6 merged `083665c` into `main` at `727bb58`. Netlify Deploy Preview passed 5/5 checks.
- [x] Netlify automatically deployed the merge. [Production acceptance](docs/qa/test-execution.md#phase-04-release) passed 9/9, including login and logout.
- [x] Phase 09 — AC03–AC05 passed in production, including ownership isolation and temporary case deletion.
- Accepted gaps — comprehensive Safari CRUD coverage and hosted delayed account switching. CRUD-SESSION-01 passed in local Chrome with simulated responses.

## 6. Create the manager account

- [x] Register the separate controlled manager test account and verify its initial `employee` role.
- [x] Assign `manager` manually with a targeted administrative SQL update. See [setup history](docs/qa/test-execution.md#manager-test-account). Keep grading credentials separate from QA records.

## 7. Implement manager review

- [x] 05.1–05.2 — Inspect permissions and implement manager-wide listings with author and department names, validated batches and server-side status and department filters.
- [x] 05.3 — Enable review comments and status changes (Idea, Testing, In use, Rejected). Preserve drafts during authorized revalidation and verify saves against the original version.
- [x] 05.4 — Verify manager review of own and employee records, protected fields, stale writes and cleanup. See [separate QA results](docs/qa/test-execution.md#phase-05-manager-review) and [limitations](docs/qa/bug-reports.md#phase-05-manager-review).
- [x] 05.5 — [PR #8](https://github.com/Penilen/ai-use-case-tracker/pull/8) merged at `4641d38`. Netlify preview passed 6/6 and live production acceptance passed 6/6.
- [x] 05.6 — [PR #9](https://github.com/Penilen/ai-use-case-tracker/pull/9) merged the documentation. Local and remote `main` matched at `6f681d9`.
- MR-R06 passed in simulation. Hosted same-user session replacement remains unverified. AC06–AC08 passed in both final production runs.

## 8. Build the analytics dashboard with a custom Codex skill

### Phase 06 — Custom Codex Skill

- [x] 06.1 — Inspect the repository and approve client-side TypeScript aggregation over one complete, validated analytics dataset shared by all four metrics. Retrieve it independently of Manager Review filters.
- [x] 06.2 — Create `.agents/skills/add-dashboard-metric/SKILL.md` and validate its YAML, structure and Git eligibility.
- [x] 06.3 — Explicitly invoke `$add-dashboard-metric` for a read-only weekly savings plan. See [verification evidence](docs/qa/test-execution.md#phase-06-custom-codex-skill).
- [x] 06.4.1 — Commit the skill locally as `425bbf5`.
- [x] PR #10 merged. Verified the tracked skill on synchronized `main` at `3d40572`.

The original skill was committed, integrated and used during Phase 07.3. The project owner reviewed the usage evidence. Neither Impeccable nor Unslop fulfills it.

### Phase 07 — Analytics Dashboard (complete)

- [x] 07.1–07.2 — Plan the dashboard and validate one shared, paginated submission dataset.
- [x] 07.3–07.6 — Implement all four metrics using `$add-dashboard-metric`. Sum weekly hours overall and by submission department for `In use` only. Count submissions by status and rank AI tools across all statuses.
- [x] 07.7 — Complete responsive Concept C design and panel alignment using `$unslop` and `$impeccable`.
- [x] 07.7.4 — [Local acceptance](docs/qa/test-execution.md#analytics-local-acceptance) passed with 48/48 automated and 14/14 manual checks.
- [x] PR #11 merged all seven dashboard commits into `main` at `8e8fedf`. Netlify published the release.
- [x] [Production acceptance](docs/qa/test-execution.md#analytics-production-acceptance) passed 8/8, including comparison of all four metrics with Manager Review.

### Phase 08 — QA & Security Testing (scoped closure)

- [x] 08.1–08.2 — Review evidence and security. Hosted runtime 35/35, submission cleanup 4/4 and separate SEC11-F cleanup passed. All five migrations matched within the inspected scope. Targeted SEC17 review found no privileged credentials.
- [x] 08.3 — Production authentication and routing passed 32/32 operator checks. Natural hosted renewal remains partial.
- [x] 08.4 — Local Chrome passed 125/125 assertions with mocked Supabase. Offline analytics passed 48/48. Accessibility coverage is partial.
- 08.5 — Defect resolution was unnecessary. No confirmed application defect required correction.
- [x] 08.6 — [Close the verified scope and retain accepted limitations](docs/qa/test-execution.md#phase-086--scoped-qa-closure). Final Academy acceptance remains mandatory.

## 9. Prepare the demo

### Phase 09 — Final Deployment & Submission (submission pending)

- [x] Task 1 local preparation — [Login configuration and release procedure](README.md#academy-demo-release), [baseline and offline evidence](docs/qa/test-execution.md#phase-09--submission-preparation).

- [x] [Hosted provisioning](README.md#hosted-demo-dataset) — Three profiles anonymized, nine cases added to the original three. Owner SQL confirmed 12 cases across five departments, 11 comments and 15.25 weekly hours.
- [x] [Dedicated manager](docs/qa/test-execution.md#phase-09--hosted-provisioning-and-manager-access) — Registration, promotion, production login, manager navigation and three direct Data API reads confirmed.
- [x] [Release readiness](docs/qa/test-execution.md#phase-09--release-readiness) — Neutral demo identity, fresh-session privacy and hosted object inventory checked within scope. Local sign-in and four metrics verified against hosted data. Netlify public demo variables configured.
- [x] Confirm the final README covers local setup, deployment, demo access, verification and custom skill evidence. Keep private credentials out of version control.

- [x] Sample volume and coverage exceed the minimum of 10 cases across three departments.
- [x] Automated AC09 reconciliation passed before, during and after the temporary case.
- [x] Verify both configured demo values on deployed Login and successful demo manager sign-in (AC06).
- [x] Add the project GitHub link to the authenticated footer in Task 02.5.
- [x] Production footer destination verified and anonymous repository request returned HTTP 200.

## 10. Evaluate and submit

### Requirements Traceability Matrix

Source — Academy *AI Use-Case Tracker Project Spec*, “Submission and evaluation”, in original order. [PR #13 production automation](docs/qa/test-execution.md#phase-09--automated-production-acceptance) passed all eleven criteria. The [owner private-browser run](docs/qa/test-execution.md#phase-09--owner-acceptance-and-release-closure) passed 24/24 steps covering the same 11 criteria. The two runs are separate sources of evidence.

| ID | Mandatory evaluation criterion | Production evidence | Automated | Owner private run |
| --- | --- | --- | --- | --- |
| AC01 | HTTPS URL opens and Login loads without errors | HTTPS 200, Login ready without errors | PASS | PASS |
| AC02 | New user can sign up, log in and log out | Immediate signup, logout and password sign-in | PASS | PASS |
| AC03 | Employee creates a case and sees it under My Use Cases as Idea | Owner list and fresh read showed Idea | PASS | PASS |
| AC04 | Employee edits and deletes their own case | Edited hours persisted, owner deletion verified from both sessions | PASS | PASS |
| AC05 | Employee cannot see others’ cases | Only own row visible, known peer ID returned zero rows | PASS | PASS |
| AC06 | Demo manager logs in and sees all cases including the grader’s | Displayed credentials worked and all 13 titles matched | PASS | PASS |
| AC07 | Manager filters by status and department, changes status and adds a comment | Status, department and combined filtering, persisted In use and comment | PASS | PASS |
| AC08 | Employee sees the updated status and comment on return | Employee reload and fresh read matched both review fields | PASS | PASS |
| AC09 | Dashboard figures match the data | All four metrics matched three complete snapshots | PASS | PASS |
| AC10 | Refreshing any page avoids a server 404 | All five named routes returned 200 on reload | PASS | PASS |
| AC11 | Footer links to the GitHub repository | Footer URL matched the public GitHub repository (HTTP 200) | PASS | PASS |

- [x] Netlify published main at `23dd7519755c80ace17b8e709b900f61cdefc6ce`. HTTPS, SPA fallback and immediate registration verified.
- [x] Owner confirmed Supabase settings and Netlify build configuration. Deployment metadata established main as the source branch. The final screenshots did not show the branch setting.
- [x] Complete the private-browser evaluation. The original 12 submissions and 15.25 weekly hours were restored. No production defects were confirmed.
- [ ] Submit the [live Netlify URL](https://ai-use-case-tracker-5wlj.netlify.app/) as the sole Academy deliverable and confirm submission.

Keep Supabase active through grading. Optional cleanup of the two zero-submission employee accounts requires separate owner confirmation of both UUIDs.

**Optional UI enhancement** — Add sequential row numbering to the Manager Review use-case list to improve readability. Outside the mandatory criteria.
