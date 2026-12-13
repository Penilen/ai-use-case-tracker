# Task 01.10 — Database security integration tests

The [Node script](../scripts/test-database-security.mjs) makes **real writes** through Supabase Auth and the Data API. Run it only against the approved Academy test project with synthetic data. A promoted manager can read all profiles and submissions. Keep real employee data out of this environment.

## Before running

1. Confirm all five migrations were applied, email confirmation is disabled, email/password signup is enabled and the private schema is excluded from Data API exposure. Have Dashboard access for logs, promotion and cleanup. Allow for up to ten signup requests (seven invalid and three valid). Check project and IP rate limits before starting. A rate limit blocks the run without automatic signup retries. Review cleanup and wait for the limit to reset before starting a new run.
2. Use the project's existing Node environment (Node 26 during setup) and installed Supabase JavaScript client. Use a new interactive terminal without debug logging, request tracing, recording or inherited Supabase configuration.
3. In a local, ignored `.env.local` file set `VITE_SUPABASE_URL` to the hosted project URL, `VITE_SUPABASE_ANON_KEY` to its publishable or legacy anon key, and `TEST_EMAIL_BASE` to one personal Gmail address you control. Supply the plain address without a plus tag. The script accepts only `@gmail.com` with 6–30 letters or digits after removing optional separating dots. It normalizes case and removes Gmail username dots. Verify the configured mailbox yourself. Syntax validation cannot establish ownership. Never use a privileged key. Do not commit this file or paste credentials into the terminal. Existing exported variables take precedence over this file.
4. From the repository root run the following command only when ready to create test data.

```sh
node --env-file=.env.local scripts/test-database-security.mjs
```

Confirm the printed project reference against the Dashboard. Type `controlled` only after verifying that the configured Gmail address is yours. Both prompts precede network requests. The script appends `+qa-<tag>-a`, `+qa-<tag>-b` or `+qa-<tag>-m` to the normalized Gmail username before the domain. The tag encodes the full random run UUID in base 36. No separate mailbox or purchased domain is needed.

Keep the run marker, alias suffixes and returned UUIDs privately for recovery. The script masks the Gmail username and never prints passwords or session tokens. Credentials and cleanup tracking exist only in memory. Each account has its own client with persistence and automatic refresh disabled. Finish before tokens expire. There is no resume mode.

## Interactive checks

- A, B and Manager must all start as employees even though their signup metadata requests manager access. The script checks the authenticated UUID and the resulting profile for each.
- Before B's valid signup, the script reuses B's alias for seven invalid attempts. In order, expect a whitespace-only full name, missing name, numeric name, missing department, numeric department, malformed department UUID and nonexistent department UUID. All valid signups also request the manager role to test escalation.
- Match printed timestamps and probe labels with Dashboard Auth and Postgres logs. The first three should fail name validation, the next two should fail the department string check, then UUID conversion and department existence should fail respectively. Confirm one valid B account exists after the rejections. Type `verified` only with evidence for all seven. A generic Auth 500 alone is inconclusive. Press Enter without sufficient evidence to mark the group BLOCKED and continue independent tests. Unexpected identities from invalid signups stop the run immediately.
- At the promotion prompt open Table Editor → public → profiles. Match the displayed manager UUID and synthetic full name. Verify the role is employee. Change **only that profile's role** to manager and save. Type `promoted`. Leave A and B unchanged. The script rechecks the role using the same session. No account passwords or tokens are needed in the Dashboard.

## Coverage and interpretation

HTTP 500 is provisional only with code `unexpected_failure` or an `AuthRetryableFetchError` whose code is undefined. PASS requires successful registration with B's same alias and manual confirmation of all seven expected log causes.

| Area | Evidence |
| --- | --- |
| Anonymous and department access | All five seed names visible. Profile and use case reads and use case writes require explicit permission denials. Department writes require permission errors for both anonymous and employee clients. Update and delete use a nonexistent UUID to protect seed data. |
| Registration and profiles | Real Auth sessions, invalid metadata with manual log confirmation, valid profile fields, ignored role claims, direct profile insert, edit, delete and role escalation restrictions. |
| Employee submissions | Create, read, update and delete, independent department, zero and fractional hours, initial review fields, creation time and advancing update time. B cannot read, edit or delete A's known record. |
| Write restrictions | Owner spoofing, ID and timestamp assignments, ownership transfer, forbidden initial review fields, status edits and clearing a manager comment. |
| Constraints | Blank and null required text, unknown tool, negative and non-finite hours, missing department and invalid status. |
| Manager | Read the three synthetic profiles and A's submission, persist a review, reject each of five business-field edits combined with a review, reject ownership transfer and peer deletion, exercise own CRUD. |
| Private schema | Anonymous, employee and promoted sessions must receive HTTP 406 with PGRST106 when targeting the private helper. |

PASS requires the expected response and applicable persisted-state checks. For negative writes the script compares snapshots through an authorized reader. A filtered response is accepted only for a known record with a positive read control. Missing-target department probes require an explicit privilege error. A duplicate profile insert must fail on permissions, not uniqueness. Trigger and constraint probes require their specific database error codes.

FAIL indicates an unexpected result or changed data. Inspect unexpected codes before concluding a security defect, especially when a gateway rejects input before PostgreSQL. BLOCKED means the script could not establish a prerequisite or obtain sufficient evidence. Critical checks stop the remaining test sequence on failure or blockage, including ownership or role violations. Connectivity failures, missing response representations, expired sessions, rate limits and unconfirmed signup errors are BLOCKED. Cleanup is still attempted for registered users. A blocked log checkpoint alone does not stop independent authorization checks. Exit codes are 0 for all automated checks passed, 1 for any failure and 2 for blocked checks without failures. Manual account cleanup remains required even on exit 0.

## Hosted database verification

All five [SQL migrations](../supabase/migrations/) were applied manually in order through the Supabase SQL Editor. Do not blindly reapply them with the Supabase CLI. Compare the hosted schema and migration history with the repository files and reconcile any differences before using the CLI to deploy migrations.

Structure and ownership checks passed for the hosted database. Verification confirmed three application tables, five departments, four security functions, three triggers and six RLS policies. RLS and schema, table, column and function permission checks passed. The private schema was excluded from Data API exposure.

## First hosted run

**4 PASS, 0 FAIL, 2 BLOCKED.** Employee A registered with an employee profile despite the manager claim. Anonymous department access, cleanup and sign-out passed. The classifier stopped at B's whitespace-only name attempt.

Auth logs confirmed the nonblank-name exception (SQLSTATE `P0001`). The post-rejection counts were 1 Auth user, 1 profile and 0 use cases. No additional account or profile remained. B's valid same-address signup and the remaining checks were never reached. The run remains incomplete.

The original classifier required an error code that the Auth client can omit on HTTP 500. The revised classifier accepts both documented response shapes as provisional evidence. The first run's totals remain unchanged.

## Intermediate hosted run

**54 PASS, 0 FAIL, 2 BLOCKED.** This run was incomplete. The operator confirmed promotion before manually assigning the manager role in the Dashboard. The seven invalid registration causes were not manually verified in the Auth logs during this run.

## Final hosted run

**73 PASS, 0 FAIL, 0 BLOCKED.** The suite used isolated Supabase Auth sessions and direct Data API requests. Employee B registered successfully with the same alias after all seven rejected attempts. Manual Auth log review confirmed each expected rejection cause. The manager account started as an employee, and manual promotion through the Dashboard was verified.

| Verified after final cleanup | Count |
| --- | ---: |
| Auth users | 0 |
| Profiles | 0 |
| Use cases | 0 |
| Departments | 5 |

Tasks 01.10 and 01.11 are complete. PR #2 merged into `main` at `c8a5cb7`, completing Phase 01 — Database & Security. Phase 02 — Authentication has not started.

## Cleanup after every run

1. Each successful fixture insert records the returned UUID and expected owner before row assertions. Every submission deletion requires an allowlisted UUID and filters by that ID, expected owner and exact run marker in `problem`. Cleanup checks the owner and marker again, attempts local sign-out and flags leftover or unknown rows for inspection. An unexpected successful negative insert without a returned UUID is never automatically deleted.
2. Read the sanitized recovery report even on failure. It lists every attempted alias suffix, probe and available account UUID, including unexpected signups. Reconstruct exact addresses from your normalized Gmail username and each suffix. Missing UUIDs do not prove an account was never created. If interrupted before reporting, use the initial suffixes and run marker. Match exact identities in Dashboard, demote any test managers, and inspect flagged or missing submissions against those owner UUIDs and the run marker. Verify each ID and synthetic content individually before manual deletion. Never delete by a broad prefix or department. Stop on ambiguity.
3. If a department INSERT unexpectedly succeeded, verify the exact generated name and that the department was absent before the test. Remove only that unreferenced test department. Never remove a seeded department.
4. After submissions are gone, delete only this run's synthetic users in Authentication → Users. Check every attempted address, including incomplete and unexpected registrations. The script never deletes Auth accounts. Profile deletion should cascade from Auth. Confirm no matching users, profiles or submissions remain. Do not delete profiles first.
5. Keep only sanitized results. Never share logs containing keys, credentials, tokens or private data. A repeat run uses new identities and will not clean up an older run.
