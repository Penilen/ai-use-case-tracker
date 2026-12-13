# AI Use-Case Tracker

AI Use-Case Tracker is a Brainster AI Implementers Academy project. Its goal is to help employees document how they use AI at work and help managers assess how much time those uses save each week.

## Current status

**Phase 01 — Database & Security** is complete. PR #2 merged into `main` at `c8a5cb7`, completing Task 01.11.

**Phase 02 — Authentication** is in progress. Signed-out users see login at `/` and can choose **Create account** for registration at `/?view=register`. Signed-in users can sign out even if their profile fails to load. AuthProvider handles session and profile synchronization. Registration implementation and [current acceptance checks](docs/qa/test-execution.md#current-acceptance) are complete as of 13 December 2026. The owner verified hosted registration and duplicate rejection. Final design review and extended QA remain scheduled.

Task 02.4 login and logout implementation and [current acceptance](docs/qa/test-execution.md#task-024-login-and-logout) are complete. All seven simulations and 26 owner checks passed, including hosted employee login, profile synchronization and logout in Chrome Incognito. Hosted manager testing and extended verification remain open.

The hosted Supabase database has three application tables, five departments, four security functions, three triggers and six row-level security policies. Structure, ownership and permission checks passed. The private schema is excluded from the Data API.

The [final hosted security run](docs/database-security-testing.md#final-hosted-run) recorded **73 PASS, 0 FAIL, 0 BLOCKED**. That earlier Phase 01 cleanup left 0 Auth users, 0 profiles, 0 use cases and all 5 departments.

All five [migrations](supabase/migrations/) were applied manually through the Supabase SQL Editor. Before using the Supabase CLI, reconcile its migration history with the hosted database to avoid reapplying them.

Phase 00 — Project Planning & Setup is complete. PR #1 merged into `main` at `3c2bec6`. The authentication workspace replaces the original setup placeholder.

The security suite used Supabase Auth and the Data API directly with email confirmation disabled. Protected routes, use case management, manager review, analytics and deployment remain pending. See the [project roadmap](PROJECT_ROADMAP.md).

## Planned functionality

- **Employees** will create, view, edit and delete their own AI use cases and see each submission's review status and manager comment.
- **Managers** will review and filter all submissions, change statuses, leave comments and analyze weekly time savings. They will also manage their own submissions. On other employees' submissions, they will only be able to edit the status and manager comment.

## Technology stack

| Area | Installed packages |
| --- | --- |
| Frontend | React and React DOM 19.3.1, TypeScript 7.0.2 |
| Development and build | Vite 8.4.2, `@vitejs/plugin-react` 6.3.1 |
| Styling | Tailwind CSS and `@tailwindcss/vite` 4.3.5 |
| Linting | Oxlint 1.97.0 |
| Hosted security tests | `@supabase/supabase-js` 2.120.0 |
| Installed for future routing | `react-router` 8.5.4 |

## Local development

Setup was verified with Node.js 26.14.0 and npm 11.21.3. From the repository root, install dependencies and start Vite.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. The root provider imports the Supabase client, so configure both environment variables below before starting the app.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the source with Oxlint. |
| `npm run build` | Run TypeScript checks and build the app into `dist/`. |
| `npm run preview` | Serve an existing production build locally. This command is unverified. |

### Registration password policy

The configured Supabase Auth policy requires at least **8 characters**, including a lowercase letter (`a–z`), an uppercase letter (`A–Z`), a digit (`0–9`) and at least one of these 32 ASCII symbols.

```text
!"#$%&'()*+,-./:;<=>?@[\]^_`{|}~
```

The form checks these rules while typing and again before signup. Password paste is allowed. Spaces are preserved and count toward length but do not satisfy the symbol rule. Confirmation must match exactly. Supabase Auth enforces the policy and may still reject a password. See [Supabase password security](https://supabase.com/docs/guides/auth/password-security) and the [Auth length check](https://github.com/supabase/auth/blob/master/internal/api/password.go).

### Manual registration check

In a private browser window, choose **Create account** and use an approved test address. Verify that departments load and invalid fields show errors. Submitting valid details creates a hosted Auth user. Verify the matching profile ID, trimmed name, selected department and employee role in Supabase. With email confirmation disabled, check that the profile is ready after registration and a refresh. If confirmation is required, expect email instructions instead. After signing out, refresh and confirm that login remains visible.

## Environment variables

The shared client validates the hosted project URL and public key on import. To configure it, copy [`.env.example`](.env.example) to `.env.local` and supply the following values.

| Variable | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon or publishable key |

Keep `.env.local` out of version control. Use only public client values in `VITE_` variables. Never put a `service_role` key in the frontend, repository or Netlify environment variables.

## Optional Design Tooling

[Impeccable](https://impeccable.style) is an optional development tool. The application has no dependency on it. The security review covered skill `4.13.11` and native engine `0.1.46` from the [official repository](https://github.com/pbakaus/impeccable).

Run the reviewed command from the project root to install for Codex only, with hooks and telemetry disabled during installation. Keep `DO_NOT_TRACK=1` set for subsequent use.

```sh
CI=1 DO_NOT_TRACK=1 IMPECCABLE_CHANNEL=stable \
npx --yes --ignore-scripts impeccable@4.13.11 \
install -y --providers=codex --scope=project --no-hooks
```

The command pins the npm launcher, but the installer resolves the stable skill bundle dynamically. A later install may fetch a different version. The reviewed [4.13.11 release ZIP](https://github.com/pbakaus/impeccable/releases/download/skill-v4.13.11/universal.zip) had the following SHA-256 digest.

```text
40b0df40318a0ab6be0d5665aa03700ee8e214ac806c8d27a798ada4ceddfcc5
```
