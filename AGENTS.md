# AI Use-Case Tracker

## Project Overview

The AI Use-Case Tracker is a secure web application for the Brainster AI Implementers Academy. Employees report AI use cases. Managers review submissions and analyze weekly productivity savings.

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

Enforce these allowed values in the database and preserve their capitalization.

- Roles — `employee`, `manager`
- Statuses — `Idea`, `Testing`, `In use`, `Rejected`
- AI tools — `ChatGPT`, `Claude`, `Copilot`, `Gemini`, `Other`

## Security Rules

- Enable row-level security (RLS) on every application table. Never rely on frontend restrictions for authorization.
- All authenticated users can read `departments`.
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

## Coding Rules

- Use TypeScript and functional React components.
- Prefer simple, maintainable solutions. Avoid unnecessary dependencies and abstractions.
- Separate UI, data access and business logic.
- Handle loading, empty, success and error states.
- Validate input in both the application and the database.
- Write code, comments and documentation in English.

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

## Current Scope

Phase 00 — Project Planning & Setup. The setup branch is `chore/project-setup`.

Prioritize mandatory requirements over optional features and visual polish. Consult `PROJECT_ROADMAP.md` once it exists and follow the scope of the current approved task.
