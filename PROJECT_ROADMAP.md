# AI Use-Case Tracker roadmap

**Phase 01 — Database & Security is complete.**

Phase 00 — Project Planning & Setup is complete. Phase 02 remains open. Task 02.3 implementation and current acceptance checks are complete. Task 02.4 implementation and current acceptance checks are complete.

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
- [ ] Task 02.5 — Redirect unauthenticated users who visit protected routes to the login page.
- [ ] Add `public/_redirects` containing the single line `/* /index.html 200` for SPA routing.
- [ ] Task 02.6 — Refine the visual composition, review department menu positioning and the custom dropdown proposal and obtain final UX-AUTH-001 approval.
- [ ] Task 02.7 — Complete outstanding manual registration checks, including loading and recovery, duplicate submission, full department UUID comparison, accessibility, password managers and responsive error states.
- [ ] Task 02.7 — Verify hosted manager login and logout when an approved account is available, rapid submissions, network recovery, error focus and request behavior, password managers and detailed accessibility.
- [ ] Phase 08 — Cover authorization and API edge cases, isolated automation, rate limits, profile and logout failure recovery and both signup session outcomes. Reconcile the four earlier test accounts and the additional Task 02.4 employee account before controlled cleanup after testing.
- [ ] Verify authentication and merge the branch through a GitHub pull request.
- [ ] Connect Netlify to the GitHub repository for automatic deployments from `main`.
- [ ] Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Netlify.
- [ ] Set the Supabase Site URL to the Netlify production URL.
- [ ] Deploy to Netlify and verify the deployed app.

## 5. Implement employee use case management

- [ ] Let employees create, read, update and delete their own use cases.
- [ ] List each employee's own use cases newest first, showing title, AI tool, hours saved per week and status.
- [ ] Require a title, problem description, AI tool, department and non-negative hours saved per week on the form. Load department options from the database.
- [ ] Ensure every new use case starts with status `Idea` and no manager comment.
- [ ] Show employees the status and manager comment as read-only fields.
- [ ] Verify employees cannot access others' records or set review fields.

## 6. Create the manager account

- [ ] Create the account and verify its initial role is `employee`.
- [ ] Manually assign the `manager` role in the Supabase Dashboard.

## 7. Implement manager review

- [ ] Show managers all use cases with each author's name.
- [ ] Provide filters by status and department.
- [ ] Let managers add or edit comments and change the status to `Idea`, `Testing`, `In use` or `Rejected`.
- [ ] Verify managers can manage their own records but can only change review fields on others' records.

## 8. Build the analytics dashboard with a custom Codex skill

- [ ] Create the mandatory original, reusable Phase 06 Codex skill under `.agents/skills/`. Impeccable cannot fulfill this requirement.
- [ ] Use the skill at least once during development of the manager dashboard.
- [ ] Commit the skill to the repository.
- [ ] Show total weekly hours saved, counting only use cases with status `In use`.
- [ ] Show the number of use cases per status.
- [ ] Show weekly hours saved by department.
- [ ] Show the most used AI tools.

## 9. Prepare the demo

- [ ] Add at least 10 sample use cases across at least 3 departments.
- [ ] Display the demo manager account's email and password on the login page.
- [ ] Add a footer link to the project's public GitHub repository.

## 10. Evaluate and submit

- [ ] Run all 11 official evaluation checks against the live app in a private browser window.
- [ ] Keep the Supabase project active until grading.
- [ ] Submit the live Netlify URL.
