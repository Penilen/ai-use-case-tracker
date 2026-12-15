# AI Use-Case Tracker

## Project Overview

The AI Use-Case Tracker is a secure web application for the Brainster AI Implementers Academy. Employees report AI use cases. Managers review submissions and analyze weekly productivity savings.

Read [PRODUCT.md](PRODUCT.md) for product context, user workflows and scope. Follow [DESIGN.md](DESIGN.md) for Burgundy Forest Editorial UI implementation and accessibility rules. Design guidance does not change functional or security requirements.

## Technology Stack

- Build the UI with React, TypeScript, Vite, Tailwind CSS and React Router.
- Use the Supabase JavaScript Client with Supabase Auth and PostgreSQL.
- Use Git and GitHub for version control and collaboration, and Netlify for deployment.

## Architecture

- Build a client-side single-page application.
- Use Supabase for authentication, database access and authorization. The mandatory version requires no separate custom backend.
- Organize code by feature and keep the folder structure simple.
- Store SQL migrations in `supabase/migrations/`.

### Planned repository structure

```text
.agents/skills/
public/
src/components/
src/pages/
src/features/
src/hooks/
src/lib/
src/types/
supabase/migrations/
docs/
.env.example
.gitignore
AGENTS.md
PROJECT_ROADMAP.md
README.md
package.json
```

## Database

The Phase 01 database design has been implemented and verified. Use exactly three application tables in `public`.

| Required table | Purpose and relationships |
| --- | --- |
| `departments` | Stores departments referenced by profiles and use cases. |
| `profiles` | Stores user profiles. Each profile references `auth.users`. |
| `use_cases` | Stores submissions. Each use case references its author's profile and a department. |

| Required foreign key | References |
| --- | --- |
| `profiles.id` | `auth.users.id` |
| `profiles.department_id` | `departments.id` |
| `use_cases.user_id` | `profiles.id` |
| `use_cases.department_id` | `departments.id` |

Use UUID primary keys. Generate department and use case IDs with `gen_random_uuid()`. Reuse the Auth UUID for profiles. Cascade deletion from Auth to profiles and restrict deletion on the other three foreign keys. A user's department and a use case's department are independent.

All columns are required except `manager_comment`. Use UUIDs for foreign keys, `timestamptz` with a `now()` default for timestamps, `numeric` for weekly hours and text for the remaining fields.

- `departments` — `id`, unique `name`.
- `profiles` — `id`, `full_name`, `department_id`, `role` (default `employee`), `created_at`.
- `use_cases` — `id`, `user_id`, `title`, `problem`, `ai_tool`, `department_id`, `hours_saved_per_week`, `status` (default `Idea`), `manager_comment` (default NULL), `created_at`, `updated_at`.

Require at least one non-whitespace character in `name`, `full_name`, `title` and `problem`. Reject empty strings and whitespace-only input, including tabs and newlines. Weekly hours must be finite and non-negative. Allow zero and fractions, and reject NaN and both infinities.

Enforce these allowed values in the database and preserve their capitalization.

- Roles — `employee`, `manager`
- Statuses — `Idea`, `Testing`, `In use`, `Rejected`
- AI tools — `ChatGPT`, `Claude`, `Copilot`, `Gemini`, `Other`

### Applied Phase 01 migrations

Before executing any migration, inspect the hosted Supabase project. Confirm the target, PostgreSQL version, existing Auth users, database objects, exposed schemas, ownership and effective privileges. Resolve conflicts and identify any users needing profiles before enabling registration triggers.

Use timestamped files in `supabase/migrations/` in the following order. Apply each in a transaction and record its verification results.

1. `<timestamp>_create_application_schema.sql` — Create the private function schema and public tables with constraints. Enable RLS and revoke broad grants immediately. Index both department foreign keys and `use_cases(user_id, created_at DESC)`.
2. `<timestamp>_seed_departments.sql` — Seed Sales, Marketing, Finance, HR and IT without duplicates. Leave demo use cases for Step 9.
3. `<timestamp>_create_security_functions.sql` — Define the four private functions below and restrict their privileges.
4. `<timestamp>_create_application_triggers.sql` — Attach the profile creation, use case validation and timestamp triggers.
5. `<timestamp>_configure_access_policies.sql` — Create exactly six RLS policies and grant only the required access.

## Security Rules

- Enable row-level security (RLS) on every application table. Never rely on frontend restrictions for authorization.
- Anonymous and authenticated users can read departments for registration. Anonymous users have no access to profiles or use cases. Application users cannot write directly to departments or profiles.
- Every new use case starts with `status` set to `Idea` and no manager comment, including submissions by managers.
- Employees can create, read, update and delete only their own use cases. They cannot set or change `status` or `manager_comment`.
- Managers can read all use cases and update the review fields `status` and `manager_comment`. On their own use cases, they also have all employee CRUD permissions.
- On other users' use cases, managers may update only `status` and `manager_comment`. They cannot modify other fields or delete those records.
- Always assign new profiles the `employee` role. Users cannot assign or change their own role.
- Assign the `manager` role manually through the Supabase Dashboard.
- Prevent unauthorized ownership changes. Check authorship on creation and prevent unauthorized reassignment on update.
- Enforce restrictions on roles, ownership and review fields in the database on both `INSERT` and `UPDATE`.
- Use database triggers or functions to protect restricted fields where RLS alone is insufficient.
- The frontend must use only the Supabase anon or publishable key. Never store the `service_role` key in frontend code, the repository or Netlify environment variables.
- Never expose `service_role` keys or other secrets in client code, build output, logs or version control.
- Test authorization directly through the Supabase Data API. Verify allowed operations and attempts to bypass restrictions on row access, ownership, roles and review fields.

### Approved RLS policies

Each row represents one implemented policy. Use the authenticated UUID for ownership checks and `private.is_manager()` for manager checks.

| Table | Operation | Roles | Row access |
| --- | --- | --- | --- |
| `departments` | SELECT | `anon`, `authenticated` | All departments |
| `profiles` | SELECT | `authenticated` | Own profile or manager |
| `use_cases` | SELECT | `authenticated` | Owner or manager |
| `use_cases` | INSERT | `authenticated` | Caller must be the new owner |
| `use_cases` | UPDATE | `authenticated` | Owner or manager for both existing and resulting rows |
| `use_cases` | DELETE | `authenticated` | Owner only |

### Grants, functions and triggers

- Revoke broad table grants before granting column access. For use cases, allow authenticated users to select and delete subject to RLS. Limit inserts to `user_id` and the business fields (`title`, `problem`, `ai_tool`, `department_id`, `hours_saved_per_week`). Limit updates to business and review fields, with the trigger enforcing the caller's permissions.
- Keep `private` outside the Data API's exposed schemas. Deny application roles schema creation rights. Revoke default function execution from `PUBLIC`, `anon` and `authenticated`. Grant `authenticated` only the required schema usage and execution of `private.is_manager()`. Trigger functions need no direct application execution grants.
- Use trusted owners, an empty `search_path` and fully qualified references for both `SECURITY DEFINER` functions. Verify their owners can perform the required operations.
- `private.handle_new_user()` runs as definer after insertion into `auth.users`. Validate the metadata name and department UUID, require an existing department and create the employee profile. Ignore role metadata. Invalid data must abort registration.
- `private.is_manager()` is a stable, parameterless definer function. Check only the current `auth.uid()` against the stored profile role. Return false without a matching user and profile. Ensure the owner can read profiles without recursively invoking profile RLS.
- `private.guard_use_case_fields()` runs as invoker before insert or update. Reject invalid initial review values for every author. On update, compare old and new values with `IS DISTINCT FROM`. Protect `id`, `user_id`, `created_at` and `updated_at`. Reject unauthorized changes with `RAISE EXCEPTION`, including mixed permitted and forbidden edits. Do not add an administrative bypass or treat missing identity as privileged.
- `private.set_updated_at()` runs as invoker before update, after the guard. Set `updated_at` from the database clock.

## Coding Rules

- Use TypeScript and functional React components.
- Prefer simple, maintainable solutions. Avoid unnecessary dependencies and abstractions.
- Separate UI, data access and business logic.
- Handle loading, empty, success and error states.
- Validate input in both the application and the database.
- Write code, comments and documentation in English.
- Use concise English comments to explain the reasoning behind non-obvious logic, security decisions and complex implementation details.

## Development Commands

Setup was verified with Node.js 26.14.0 and npm 11.21.3. Run commands from the repository root.

| Task | Command | Setup verification |
| --- | --- | --- |
| Install dependencies | `npm install` | Dependencies installed and verified with `npm ls --depth=0` |
| Start the development server | `npm run dev` | Verified with `-- --host 127.0.0.1` (HTTP 200) |
| Run lint checks | `npm run lint` | Passed |
| Create a production build | `npm run build` | Passed |
| Preview the production build | `npm run preview` | Available after building, unverified |

## Git Workflow

- Keep `main` stable and deployable after initialization.
- Use a separate branch for each feature and make small, meaningful commits.
- Merge through GitHub pull requests.
- Never commit environment secrets. Keep `.env` files ignored and commit only variable names in `.env.example`.
- Never commit, push, merge or run destructive Git commands without explicit approval.

## AI-Assisted Development Workflow

OpenAI Codex is an approved replacement for Claude Code.

1. Inspect the existing repository before making changes.
2. Define acceptance criteria for one scoped task at a time. Avoid unrelated changes.
3. Explain architectural and security decisions before implementation.
4. Verify the implementation against the acceptance criteria.
5. Report changed files, tests and their results, risks and unresolved issues.

Keep `AGENTS.md` and `PROJECT_ROADMAP.md` updated as the project evolves. Store reusable Codex skills under `.agents/skills/`.

### Design skills

- Invoke `$impeccable` or `$unslop` only when the user explicitly requests that skill. Use one at a time. If both reviews are requested, separate them into distinct passes.
- Treat recommendations as advisory. Preserve Academy requirements, `PRODUCT.md` and `DESIGN.md` unless the product owner explicitly approves a change. Keep the original Phase 06 custom Codex skill requirement. Neither third-party skill satisfies it.
- Keep telemetry disabled. Use `DO_NOT_TRACK=1` for Impeccable. Obtain explicit approval before enabling hooks, using Live Mode or requesting elevated access.
- Unslop is [project-local and reference-only](README.md#unslop-reference-only). Script-dependent workflows are unavailable and prohibited. Do not run bundled scripts, install browser tooling, connect external services or upload screenshots or authenticated content.

## Current Scope

Phase 08 closed within the [accepted QA scope](docs/qa/test-execution.md#phase-086--scoped-qa-closure). Phase 09 preparation is in progress. Follow the [demo release procedure](README.md#academy-demo-release). Both VITE_DEMO_MANAGER variables are intentionally public. Keep private input labels out of Git. Run the one-time demo transaction before account registration, never as a migration or automated build step. Keep the demo variables unset until the owner approves a dedicated grading identity and all manager-visible data. Preserve the distinction between operator-confirmed production checks and local simulations. Final acceptance requires all eleven live checks in a private browser window. Use dedicated synthetic grading data and keep QA credentials private.

Phase 00 — Project Planning & Setup is complete. PR #1 merged into `main` at `3c2bec6`.

Phase 01 — Database & Security is complete. PR #2 merged `feature/database-security` into `main` at `c8a5cb7`, completing Task 01.11.

Task 02.0 — Impeccable Setup & Visual Design Foundation is complete. Task 02.1 — Supabase Client Integration is complete. Import the shared client from `src/lib/supabase.ts`.

Task 02.2 — Authentication State & Profile Management is complete. Use `useAuth` from `src/features/auth/AuthContext.ts` for session and profile state. Only a loaded database profile can supply the application role.

Task 02.3 — Employee Registration is available at `/register`. Send only `full_name` and `department_id` as sign-up metadata. The database trigger creates the employee profile. Current acceptance checks are complete. Committed in `321765a`. See [registration QA](docs/qa/test-execution.md#current-acceptance) for deferred checks.

Task 02.4 — Login and logout are implemented. Signed-out visitors see login at `/login`. [Current acceptance](docs/qa/test-execution.md#task-024-login-and-logout) is complete. Extended QA remains open. Keep session and profile changes in AuthProvider.

Task 02.5 — Protected routing and AppLayout are implemented. Keep protected pages under ResolveAuth and RequireAuth, with manager pages under RequireManager. RLS and triggers enforce data access. Analytics is live at `/manager/analytics` with all four metrics and manager-only access. [Current acceptance](docs/qa/test-execution.md#task-025-routing-and-layout) is complete for both roles. Preserve the designated employee and manager accounts for extended QA.

Follow the [profile freshness policy](README.md#authentication-lifecycle). During `revalidating`, shared routes may retain state, but manager controls and pages must wait for fresh authorization.

Phases 02–04 are complete. PR #6 merged Employee Use Cases at `727bb58`. Netlify automatically deployed the release. Production acceptance passed 9/9, including login and logout.

Phase 05 — Manager Review is live at `4641d38`. Keep ReviewDraftBoundary inside RequireAuth and above RequireManager so an authorized same-session check can hide the editor without losing its draft. Keep manager-wide reads separate from My Use Cases. Review updates may send only `status` and `manager_comment`. Match ID, owner and original `updated_at`, then verify exactly one matching result.

Phase 05 documentation closed with PR #9 and verified synchronization at `6f681d9`.

Use `$add-dashboard-metric` (`.agents/skills/add-dashboard-metric/SKILL.md`) when implementing or revising manager Analytics metrics. Record actual Phase 07 development use separately from the Phase 06 planning dry run.

The Academy deadline is 17 December 2026, with the exact submission time pending confirmation.

For My Use Cases, scope reads, updates and deletes to the authenticated owner even for managers. Match updates and deletes by record ID as well. Send only the five editable fields plus the owner UUID on creation. Require one returned row. Keep review fields read-only and use `src/lib/departments.ts` for both forms. Preserve database enforcement and [deferred QA](docs/qa/test-execution.md#phase-04-employee-crud).

Prioritize mandatory requirements over optional features and visual polish. Consult `PROJECT_ROADMAP.md` and follow the scope of the current approved task.
