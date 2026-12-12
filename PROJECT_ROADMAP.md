# AI Use-Case Tracker roadmap

**Current phase — 01 · Database & Security**

Phase 00 — Project Planning & Setup is complete. Phase 01 covers Step 3 on `feature/database-security`.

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

- [x] Design the `departments`, `profiles` and `use_cases` tables, relationships and constraints.
- [x] Approve the [database and security plan](AGENTS.md#database), including six RLS policies, restricted grants and three triggers.
- [ ] Inspect the hosted Supabase database before executing any migrations.
- [ ] Write and review the five planned migrations in `supabase/migrations/`.
- [ ] Apply the migrations in order in the Supabase SQL Editor.
- [ ] Verify the schema, five departments, functions, triggers, grants and six RLS policies.
- [ ] Verify automatic employee profile creation and rejection of invalid registration data.
- [ ] Test allowed and denied operations directly through the Supabase Data API.
- [ ] Remove temporary test submissions and accounts and record verification results.

## 4. Implement authentication and deploy

- [ ] Integrate Supabase Auth on `feature/auth`.
- [ ] Implement email/password sign-up and login, plus logout.
- [ ] Redirect unauthenticated users who visit protected routes to the login page.
- [ ] Add `public/_redirects` containing the single line `/* /index.html 200` for SPA routing.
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

- [ ] Create a reusable Codex skill under `.agents/skills/`.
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
