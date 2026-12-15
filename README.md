# AI Use-Case Tracker

AI Use-Case Tracker is a Brainster AI Implementers Academy project. Its goal is to help employees document how they use AI at work and help managers assess how much time those uses save each week.

[Production](https://ai-use-case-tracker-5wlj.netlify.app/) · [GitHub](https://github.com/Penilen/ai-use-case-tracker) · [Demo and grading procedure](#academy-demo-release)

## Current status

**Phase 07 — Analytics Dashboard is complete.** PR #11 merged at `8e8fedf` and Netlify published the dashboard. [Phase 08 QA](docs/qa/test-execution.md#phase-086--scoped-qa-closure) closed within its verified scope. Phase 09 demo preparation and final Academy acceptance remain pending.

**Phase 01 — Database & Security** is complete. PR #2 merged into `main` at `c8a5cb7`, completing Task 01.11.

**Phase 04 — Employee Use Cases is complete.** PR #6 merged `083665c` into `main` at `727bb58`. My Use Cases is live on [AI Use-Case Tracker](https://ai-use-case-tracker-5wlj.netlify.app).

**Phase 05 — Manager Review** is live following PR #8 at `4641d38`. Netlify also confirmed the earlier PR #7 production deployment. Preview and production each passed 6/6 checks for PR #8. PR #9 closed Phase 05 documentation when local and remote `main` were verified at `6f681d9`.

The Academy submission deadline has been extended to **17 December 2026**. The exact time is pending confirmation.

**Phase 02 — Authentication** is complete. PR #4 merged into `main` at `5e2575c`. Signed-out users reach `/login` from `/` and can choose **Create account** for `/register`. The legacy `/?view=register` link still works. Signed-in users can sign out even if their profile fails to load. AuthProvider handles session and profile synchronization. Registration implementation and [current acceptance checks](docs/qa/test-execution.md#current-acceptance) are complete as of 13 December 2026. The owner verified hosted registration and duplicate rejection. The owner accepted the UI refinement. [Focused pre-deployment QA](docs/qa/test-execution.md#focused-authentication-qa) is complete.

Task 02.4 login and logout implementation and [current acceptance](docs/qa/test-execution.md#task-024-login-and-logout) are complete. All seven simulations and 26 owner checks passed, including hosted employee login, profile synchronization and logout in Chrome Incognito. The owner subsequently verified manager login, profile persistence and logout during Task 02.5. Extended verification remains open.

The hosted Supabase database has three application tables, five departments, four security functions, three triggers and six row-level security policies. Structure, ownership and permission checks passed. The private schema is excluded from the Data API.

The [final hosted security run](docs/database-security-testing.md#final-hosted-run) recorded **73 PASS, 0 FAIL, 0 BLOCKED**. That earlier Phase 01 cleanup left 0 Auth users, 0 profiles, 0 use cases and all 5 departments.

All five [migrations](supabase/migrations/) were applied manually through the Supabase SQL Editor. Before using the Supabase CLI, reconcile its migration history with the hosted database to avoid reapplying them.

Phase 00 — Project Planning & Setup is complete. PR #1 merged into `main` at `3c2bec6`. The authentication workspace replaces the original setup placeholder.

The security suite used Supabase Auth and the Data API directly with email confirmation disabled. See the [project roadmap](PROJECT_ROADMAP.md).

## Task 02.5 routes

AuthProvider resolves the session and matching database profile before protected content appears. Signed-out visitors requesting protected pages go to `/login`. Signed-in users with a verified profile go to `/use-cases` from the root or either authentication page.

| Route | Access |
| --- | --- |
| `/use-cases` | Employees and managers |
| `/manager/review`, `/manager/analytics` | Managers only. Employees see Access denied. |

Profile errors offer refresh and sign-out. Unknown paths show a recovery link. Database policies and triggers continue to enforce authorization. The Netlify rewrite in `public/_redirects` supports direct entry. Task 02.5 implementation and [current acceptance](docs/qa/test-execution.md#task-025-routing-and-layout) are complete.

On 13 December 2026 the owner passed 41 routing checks and 14 post-fix retests in Chrome Incognito against hosted Supabase. BUG-AUTH-002 is closed for the reported flicker. Phase 08.3A covered production direct entry and refresh across all five named routes (ROUTE-M09). Natural hosted renewal and manager gating at renewal (LIFE-M02) remain partially verified.

### Authentication lifecycle

The five-minute freshness window and 1.5-second recovery-button delay are implementation choices. The Academy specification sets neither timing.

- AuthProvider blocks protected routes until Supabase resolves the session and the matching database profile has a supported role. A different user or session starts over. A late initial notification cannot overwrite a newer event.
- The client compares the user ID with the token subject and compares Supabase session IDs across rotations. Decoding is a continuity and expiry check only. Supabase validates access on the profile request. Only the database supplies roles.
- A successful profile read starts a five-minute window and schedules a fresh read at its end. Identical `SIGNED_IN` or `TOKEN_REFRESHED` notifications with unchanged access token and expiry reuse a fresh result. They never extend the deadline. An overdue notification starts verification even if browser timers were throttled. Identical pending requests are coalesced.
- A changed token in the same valid session or another session-bearing event such as `USER_UPDATED` triggers verification. Keep shared pages mounted during same-session revalidation. Withhold manager links and pages until the role is confirmed. Never infer manager access from a retained profile during revalidation.
- Expiry without renewal, sign-out, missing sessions and malformed or inconsistent session data clear local application access. Supabase still manages refresh and token storage. Failed profile checks block access and permit sign-out. Refresh or a later valid session notification retries the lookup.
- Initial checks show a neutral status. Only the recovery button waits 1.5 seconds during a pending session-backed check. Profile errors offer sign-out immediately.

## My Use Cases

Employees and managers use `/use-cases` to manage their own submissions, newest first. Enter a title, problem, AI tool, department and finite non-negative weekly hours. Zero and fractions are valid. The submission department can differ from the author’s department. New cases start as `Idea` without a comment. Review fields are read-only here. Deletion requires confirmation.

| Source | Responsibility |
| --- | --- |
| `src/features/use-cases/MyUseCasesPage.tsx` | Owner-specific workspace, list, editor transitions, retrieval retry and deletion |
| `src/features/use-cases/UseCaseForm.tsx` | Shared create/edit form, validation feedback and pending states |
| `src/features/use-cases/useCases.ts` | Types, field validation, owner filters and explicit write payloads |
| `src/features/use-cases/use-cases.css` | Responsive list, form, review labels and heading focus styling |
| `src/lib/departments.ts` | Shared department type and cancellable query for registration and use cases |

[Phase 04 QA](docs/qa/test-execution.md#phase-04-employee-crud) separates manual acceptance, offline browser checks and targeted hosted security results. Existing grants, RLS and triggers remain unchanged.

## Manager Review

Managers use `/manager/review` for all submissions. My Use Cases stays owner-scoped for both roles. Under `src/features/manager-review/`:

- `ManagerReviewPage.tsx` renders the list, filters and persistent save confirmation. `manager-review.css` styles the table, filters, form and confirmation.
- `managerReview.ts` embeds the author profile and submission department, filters on the server and orders by newest first with ID as a tie-breaker. It advances by actual rows received, checks counts, duplicate IDs and related names, and rejects incomplete batches.
- `ReviewForm.tsx` shows read-only business details and edits status and an optional comment. The update sends only `status` and `manager_comment` (blank becomes null). It matches ID, owner and original `updated_at`. Success requires one returned row matching identity and review values. Zero rows signal a conflict.
- `ReviewDraftBoundary.tsx` and `reviewState.ts` retain drafts and filters while the guard rechecks manager access. Session replacement or lost authorization clears protected state. A confirmed save survives a failed list refresh. Retry reloads submissions only.

For an authorized hosted regression, run `node --env-file=.env.local scripts/test-manager-review-security.mjs` in an interactive terminal. This writes synthetic records. Use distinct controlled employee and manager accounts with the configured publishable key. Both email and password prompts are hidden. Check all three cleanup confirmations and investigate uncertain records by exact ID before rerunning. See [Phase 05 evidence](docs/qa/test-execution.md#phase-05-manager-review).

## Technology stack

| Area | Installed packages |
| --- | --- |
| Frontend | React and React DOM 19.3.1, TypeScript 7.0.2 |
| Development and build | Vite 8.4.2, `@vitejs/plugin-react` 6.3.1 |
| Styling | Tailwind CSS and `@tailwindcss/vite` 4.3.5 |
| Linting | Oxlint 1.97.0 |
| Authentication, database access and security tests | `@supabase/supabase-js` 2.120.0 |
| Routing | `react-router` 8.5.4 |

## Local development

Setup was verified with Node.js 26.14.0 and npm 11.21.3. From the repository root, install the locked dependencies. Configure [the two required Supabase variables](#environment-variables) in an ignored `.env.local` before starting Vite.

```sh
npm ci
# Configure .env.local before starting Vite.
npm run dev
```

Open the local URL printed by Vite. Restart Vite after changing environment variables.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the source with Oxlint. |
| `npm run build` | Run TypeScript checks and build the app into `dist/`. |
| `npm run preview` | Serve an existing build locally. Local preview passed ROUTE-L01. |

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
| `VITE_DEMO_MANAGER_EMAIL` | Public grading identity, optional locally |
| `VITE_DEMO_MANAGER_PASSWORD` | Public grading password, optional locally |

Login shows the demo section only with both values present and nonblank. Both are required for submission. Even one configured value can appear in built JavaScript. Never use private, administrative, personal or QA credentials.

Keep `.env.local` out of version control. Use only public client values in `VITE_` variables. Never put a `service_role` key in the frontend, repository or Netlify environment variables.

## Initial Netlify deployment

Netlify published commit `5e2575c` on 14 December 2026. The GitHub integration builds from `main` with `npm run build` and publishes `dist`. Both public Supabase variables above are configured in Netlify. The Supabase Site URL points to production and email confirmation is disabled.

Public HTTPS access was verified in Incognito. All 13 production functional checks passed (7 employee and 6 manager/general), including protected routes, SPA refresh and the GitHub footer. The product owner confirmed automatic redeployment from `main`. The initial 13 checks predate Employee CRUD. For [Phase 04](docs/qa/test-execution.md#phase-04-release), Netlify Deploy Preview passed 5/5 checks. Automatic production deployment succeeded and all 9 production acceptance checks passed, including login and logout.

## Custom Codex skill

The Academy approved Codex in place of Claude Code. [AGENTS.md](AGENTS.md) supplies the project instructions equivalent to CLAUDE.md and the original repository Codex skill fulfills the custom skill workflow.

The repository skill [`add-dashboard-metric`](.agents/skills/add-dashboard-metric/SKILL.md) guides the definition, retrieval, calculation and verification of manager-only Analytics metrics. Start a Codex request with `$add-dashboard-metric`, as in this Phase 07 example.

```text
$add-dashboard-metric Implement total weekly hours saved for In use submissions only.
```

Static validation and an explicit [read-only planning dry run](docs/qa/test-execution.md#phase-06-custom-codex-skill) passed. PR #10 integrated the skill into `main` at `3d40572`. The project owner reviewed its explicit use to implement [total weekly hours saved](docs/qa/test-execution.md#phase-073--total-weekly-hours-saved).

## Manager analytics

Managers can open `/manager/analytics`. Weekly hours saved overall and by submission department include only `In use` submissions. Status counts and AI tool rankings include every submission. Tools are ranked by submission count with alphabetical ties. These figures do not measure unique users or usage frequency.

Run `node scripts/test-analytics-retrieval.mjs` and `node scripts/test-analytics-metrics.mjs` for offline verification. [Local acceptance](docs/qa/test-execution.md#analytics-local-acceptance) passed. [Production acceptance](docs/qa/test-execution.md#analytics-production-acceptance) passed 8/8. AC09 passed on the current hosted dataset and will be repeated after Phase 09 sample data preparation.

## Optional Design Tooling

Invoke only the requested skill, one per pass. Use `$impeccable` for design-system or accessibility review and `$unslop` for composition feedback. Both are advisory. See [project rules](AGENTS.md#design-skills). Git ignores these two installations individually so the original Phase 06 skill can be tracked.

### Impeccable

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

### Unslop (reference only)

[Unslop by Damir Sokolovsky](https://github.com/heydamir/unslop/tree/896748a3220f50b16070b065941d9abba9e9b4f3) is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Preserve the attribution, license and modification notice. Script-based snapshots and story videos are unavailable and prohibited. Do not add browser tooling, external services or uploads. Keep the existing Impeccable installation untouched.

For a fresh project-local install, run from the repository root with Python 3, curl and Ruby's standard YAML library. This procedure checks the reviewed archive and its ordered entry types and paths before reading file contents. Stop on any mismatch. It refuses to overwrite an existing installation.

```sh
(
set -eu
rev=896748a3220f50b16070b065941d9abba9e9b4f3
tmp=$(mktemp -d)
curl -qfsSL --proto '=https' --proto-redir '=https' \
  "https://codeload.github.com/heydamir/unslop/tar.gz/$rev" -o "$tmp/source.tar.gz"
python3 -I - "$tmp/source.tar.gz" "$rev" <<'PY'
from pathlib import Path
import hashlib, io, json, os, subprocess, sys, tarfile

rev = sys.argv[2]
data = Path(sys.argv[1]).read_bytes()
digest = "8b97df2ddeb7af42a5e175572021e28d18d065327c225e694e86a061e4cd8b8b"
if hashlib.sha256(data).hexdigest() != digest:
    sys.exit("Archive checksum mismatch")
tar = tarfile.open(fileobj=io.BytesIO(data), mode="r:gz")
entries = tar.getmembers()
manifest = b"".join(e.type + e.name.encode() + b"\n" for e in entries)
if hashlib.sha256(manifest).hexdigest() != "f323229fa7f3514d78f473e8cf98be0181e8152f9b9a0315402bac4962d6eb85":
    sys.exit("Unexpected archive path or type")
if any(not (e.isdir() or e.isfile()) for e in entries):
    sys.exit("Links and special files prohibited")

root = "unslop-" + rev + "/"
base = root + "skills/unslop/"
files = {}
for e in entries:
    if not e.isfile():
        continue
    if e.name in [root + n for n in ("README.md", "CITATION.cff", "LICENSE")]:
        name = e.name[len(root):]
    elif e.name in (base + "SKILL.md", base + "agents/openai.yaml") or e.name.startswith(base + "references/"):
        name = e.name[len(base):]
    else:
        continue
    if e.mode & 0o111 or Path(name).is_absolute() or ".." in Path(name).parts:
        sys.exit("Unsafe member")
    files[name] = tar.extractfile(e).read()

def parse(data):
    return json.loads(subprocess.check_output(["ruby", "-ryaml", "-rjson", "-e",
        "puts JSON.generate(YAML.safe_load(STDIN.read))"], input=data))

key = "agents/openai.yaml"
original = parse(files[key])
if list(original) != ["interface"] or b"policy:" in files[key]:
    sys.exit("Review upstream metadata")
files[key] += b"policy:\n  allow_implicit_invocation: false\n"
if parse(files[key]) != dict(original, policy={"allow_implicit_invocation": False}):
    sys.exit("Invalid policy")
files["UPSTREAM.md"] = """# Unslop

Created by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)).
[Upstream repository](https://github.com/heydamir/unslop) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

Revision: {rev}
Archive SHA-256: {digest}

This project-local adaptation retains the original instructions, references, license,
citation and README. It adds this notice and disables implicit invocation in
agents/openai.yaml. Scripts, tests, examples and Claude integrations are omitted.
Script-dependent workflows are unavailable and prohibited, including snapshots and
story videos. Do not install tools, connect external services or upload content.
Invoke $unslop explicitly and follow the project rules in AGENTS.md.
No endorsement by the author is implied.
""".format(rev=rev, digest=digest).encode()

dest = Path(".agents/skills/unslop")
if len(files) != 18 or any(d.is_symlink() for d in (dest, *dest.parents)):
    sys.exit("Check inventory and destination")
os.umask(0o077)
dest.mkdir(parents=True)
for name, data in files.items():
    target = dest / name
    target.parent.mkdir(parents=True, exist_ok=True)
    with target.open("xb") as out:
        out.write(data)
    if target.read_bytes() != data:
        sys.exit("Installed file differs")
PY
rm "$tmp/source.tar.gz"
rmdir "$tmp"
)
```

Verify both skill paths with `git check-ignore -v`. Check that a future original skill path is not ignored. In Codex, type `$unslop` to check autocomplete without submitting a prompt. Restart the session if the skill is missing. Unslop disables implicit invocation through metadata. Impeccable follows the explicit-only project instruction with its original metadata unchanged.

## Academy demo release

**Pending owner approval.** Managers can read all profiles and submissions and edit reviews. Anyone with the displayed account can also act as its owner. Before publishing, review every profile name, submission, problem and comment privately in Supabase Table Editor. Classify each as approved synthetic, QA, sensitive or unknown. Include profiles without submissions. Block publication on sensitive or unresolved material. Do not delete existing data. Use only fictional names and content during grading.

### Inventory and independent dashboard check

Run this read-only statement in the intended project's Supabase SQL Editor. It includes all submissions, even QA records. Author numbers are anonymous within this snapshot. Compare the unfiltered manager list and freshly opened Analytics during a quiet interval. Include zeros, check both count sums against the total and add department savings before display rounding. Compare hours at up to two decimals with positive values below 0.01 displayed as less than 0.01.

```sql
with cases as (
  select *, dense_rank() over (order by user_id) as author_no
  from public.use_cases
), breakdown as (
  select 'department' as category, d.name as label, count(c.id) as submissions,
         coalesce(sum(c.hours_saved_per_week) filter (where c.status = 'In use'), 0) as hours
  from public.departments d left join cases c on c.department_id = d.id
  group by d.id, d.name
  union all
  select 'status', s.label, count(c.id), null
  from (values ('Idea'), ('Testing'), ('In use'), ('Rejected')) s(label)
  left join cases c on c.status = s.label group by s.label
  union all
  select 'tool', t.label, count(c.id), null
  from (values ('ChatGPT'), ('Claude'), ('Copilot'), ('Gemini'), ('Other')) t(label)
  left join cases c on c.ai_tool = t.label group by t.label
  union all
  select 'author', author_no::text, count(*), null from cases group by author_no
)
select count(*) as total, count(distinct department_id) as departments_used,
       count(*) filter (where btrim(manager_comment) <> '') as commented,
       coalesce(sum(hours_saved_per_week) filter (where status = 'In use'), 0) as weekly_hours,
       (select jsonb_agg(b order by category, submissions desc, label collate "C")
        from breakdown b) as groups
from cases;
```

### Approved dataset plan — hosted execution pending

The owner verified three cases across Marketing, Sales and Finance, all commented, with 9.25 weekly hours in use. Keep these unchanged. The owner found no sensitive business content in the cases, but three profile labels need anonymization. No dedicated grading manager existed in the eight-profile inventory.

**Before creating any account**, open the intended project’s Supabase SQL Editor in a private query as postgres. Run the whole [transaction](scripts/prepare-academy-demo.sql) once using the private filled copy. For a fresh private copy replace both A markers with the approved shared Sales/HR name and B with the approved IT name. Never commit or share the filled query. The unfilled template aborts. It locks the three tables briefly, resolves exact employee UUIDs, changes only three display names and creates nine cases alternating QA Test Employee and Test 4. It uses transaction-local authenticated identities for insert and manager review under RLS, with normal triggers. It requires the exact known inventory or a matching completed state. A completed rerun before registration adds nothing. Stop on errors or uncertain outcomes and inspect the inventory before proceeding.

| Title | Fictional problem | Department | Tool | Hours/week | Review target | Comment |
| --- | --- | --- | --- | ---: | --- | --- |
| Invoice grouping | Manual sorting delays month-end review | Finance | Claude | 2.5 | In use | Check exceptions weekly. |
| Quote summaries | Reps retype lengthy quote notes | Sales | ChatGPT | 1.25 | In use | Keep human sign-off. |
| Ticket labels | Support requests reach the wrong queue | IT | Copilot | 3 | Testing | Compare with manual labels. |
| Welcome guide | Starters receive inconsistent instructions | HR | Gemini | 1 | Idea | |
| Campaign variants | Teams rewrite the same brief | Marketing | Other | 0.75 | In use | Retain brand review. |
| Expense flags | Duplicate receipts escape review | Finance | Gemini | 0 | Rejected | Too many false flags. |
| Follow-up drafts | Meeting actions are missed | Sales | Copilot | 2 | Testing | Check dates before sending. |
| Incident digest | Shift handovers omit key events | IT | Claude | 1.5 | In use | Verify against incident logs. |
| Policy summaries | Long updates delay staff briefings | HR | ChatGPT | 1.75 | Testing | Compare with source policy. |

Expect 3 anonymized labels, 12 cases, 11 comments and 5 departments. Rerun the inventory above after commit. Expected status counts are Idea 1, Testing 4, In use 6 and Rejected 1. Weekly savings should be 15.25 hours (Finance 9.75, HR 0, IT 1.5, Marketing 0.75, Sales 3.25). Expected ranking is ChatGPT 3, Copilot 3, Gemini 3, Claude 2, Other 1. These are projections until independently reconciled.

### Public access gate

1. Review the returned relation and function names and verify exposed schemas in Data API settings. Inspect extra views, RPCs and GraphQL access before publishing. Original signup names can remain in private Auth metadata. The application manager role must have no access to other users’ Auth data. Stop on any sensitive content or uncertain exposure.
2. With owner-confirmed credentials register **Academy Demo Manager**, IT via Create account and sign out. Use a dedicated non-personal mailbox and unique public-only password. In Authentication → Users match its UUID with exactly one IT employee in Table Editor → public.profiles. Change only that row’s role to manager. Verify the role by UUID. Do not grant project access.
3. Sign in afresh in a private context. Check Manager Review and Analytics. In the authenticated Data API response for the manager list inspect embedded author names. For full coverage use the Dashboard API docs or an isolated local Supabase client signed in as this manager to run `client.from('profiles').select('*', {count:'exact'})`. Expect nine rows before any additional registration, only id, full_name, department_id, role and created_at, three aliases and no private names. Check all use-case text. Confirm Auth user data returned to this session belongs only to the demo user. Never export session headers. Withhold public configuration on any discrepancy. Public users may edit reviews and change the shared account password. Monitor access through grading.
4. Verify local Login with the approved pair in ignored local configuration. In Netlify → Project configuration → Environment variables add both demo variables for **Production** with build access, leaving the two Supabase variables unchanged. Verify the GitHub main branch, npm run build and dist settings. Coordinate with the approved PR and manual merge for one automatic build. Check the published SHA, HTTPS Login, displayed credentials, actual sign-in and `public/_redirects` rule `/* /index.html 200`. Verify the Supabase Site URL matches production and email confirmation stays disabled.

### Final private browser run

Use the [eleven official checks](PROJECT_ROADMAP.md#requirements-traceability-matrix) on the final deployment. Record each result separately.

- In isolated private context A, check HTTPS and Login, register a synthetic employee, log out and log back in (AC01–02). Create one uniquely titled case, verify Idea, edit it and check isolation against known peer data (AC03, edit portion of AC04, AC05). Keep it for review.
- In a separate private browser profile B, use the displayed pair. Check all cases including A's, filter by status and department, then review that case with a new status and comment (AC06–07). Reopen My Use Cases in A to see both changes (AC08).
- Reconcile all four metrics with the inventory (AC09). Refresh all five routes in the appropriate sessions and check the footer and public repository (AC10–11).
- With explicit cleanup approval, verify the temporary ID and owner, then delete only that record in A to finish AC04. Sign out. Only with separate approval remove the exact temporary Auth user after confirming zero owned cases and verify profile cascade. Reconcile AC09 again after changes. Preserve demo data and keep Supabase active through grading. Submit the live HTTPS URL. Retire public access after grading with owner approval.
