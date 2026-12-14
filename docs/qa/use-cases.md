# Authentication and Employee CRUD use cases

## UC-AUTH-001 — Employee Registration

**Actor** — A signed-out employee creating an account. Supabase Auth and the database support the flow.

**Preconditions** — The application has public Supabase configuration, email/password signup is enabled and the profile trigger is installed. The main flow assumes a new email, at least one readable department and the Academy setting of email confirmation disabled.

**Trigger** — The employee chooses **Create account** at `/login` or opens `/register`.

### Main flow

1. AuthProvider checks for an existing session. The signed-out employee sees the form and the department list loads.
2. The employee enters a full name and email, selects a department, enters and confirms a password and chooses **Create account**.
3. The [password checklist](../../README.md#registration-password-policy) updates as the employee types. The form rechecks the password and other fields on submission and prevents repeat submissions while the request is pending.
4. Supabase Auth receives the trimmed email, unchanged password and only `full_name` (trimmed) and `department_id` as signup metadata.
5. The database trigger validates the metadata and creates a matching employee profile.
6. AuthProvider synchronizes the session and loads the profile by user ID. Once the profile is ready, the employee reaches My Use Cases.

### Alternative flows

| Step | Condition | Outcome |
| --- | --- | --- |
| 1 | Existing session | Check the profile instead of offering another signup. |
| 1 | Departments pending, empty or unavailable | Block submission. Offer **Reload departments** for empty or failed results. |
| 3 | Invalid input | Show field errors, focus the first invalid field and allow correction. |
| 4–5 | Existing email, policy rejection, service failure or rate limit | Explain how to recover, preserve input and avoid automatic retries. Check account state before retrying an uncertain network outcome. |
| 5 | Invalid trigger metadata | Registration rolls back. No partial profile or new Auth user persists. |
| 6 | Success without a session | Show email confirmation instructions. Keep protected content unavailable. |
| 6 | Profile missing, invalid or unreadable | Show a recovery message. Never infer privileges from signup metadata. |

**Postconditions** — A successful new registration creates one Auth user and one profile with the same ID, the selected department and role `employee`. Only a valid session and loaded profile yield readiness. Local validation failures send no signup request. Registration never grants manager access.

[Cases](test-cases.md) · [Execution record](test-execution.md) · [Prior database checks](../database-security-testing.md#final-hosted-run)

## UC-AUTH-002 — Login

**Actor and trigger** — A signed-out employee or manager opens `/login` or follows **Sign in**. Email/password authentication is configured.

1. Enter an existing account’s email and password. Submit once.
2. The form validates email format and presence of both fields. Supabase receives the original password regardless of current signup rules.
3. AuthProvider receives the session and loads the matching database profile. Only a verified profile opens My Use Cases.

**Alternatives** — Invalid input stays local. Credential failures share one message. Connection and rate-limit failures offer recovery. An unavailable or unsupported profile leaves sign-out available without granting access.

**Postcondition** — The session and profile reflect the provider state. Failed login leaves the visitor signed out.

## UC-AUTH-003 — Logout

**Actor and trigger** — A signed-in employee or manager chooses **Sign out**, including while the profile is pending or unavailable.

1. Send one sign-out request and indicate progress.
2. AuthProvider clears session, user and profile on sign-out. Show login.

**Alternative** — On failure, report the error and allow retry while the session remains active.

**Postcondition** — After success, refreshing the page still shows login.

## UC-AUTH-004 — Navigate the application

**Actor and trigger** — A visitor, employee or manager opens a URL or follows an application link. AuthProvider is mounted.

1. Wait for session initialization and any profile lookup. A session with a missing, failed, mismatched or unsupported profile offers refresh and sign-out.
2. Signed-out visitors may use login and registration. Protected URLs redirect to login. The legacy registration URL opens registration.
3. A verified employee or manager reaches My Use Cases from the root or either public form. Only managers see and can open Manager Review and Analytics.
4. Use the sidebar or mobile menu to navigate. Signing out from a protected page returns to login.

**Alternatives** — Employees visiting manager URLs see Access denied and a link to their own page. Unknown URLs show Page not found and a safe destination.

**Session continuity** — On tab return, reuse a fresh, verified session. During same-session profile checks retain shared work and withhold elevated content. Account or session changes require fresh verification. Manager-only content unmounts during verification. Test draft preservation when review forms are implemented. See the [lifecycle policy](../../README.md#authentication-lifecycle).

**Postcondition** — Only authorized pages render. My Use Cases loads the signed-in user’s submissions. Navigation grants no database permissions.

## UC-CRUD-001 — Manage my use cases

**Actor and trigger** — An employee or manager with a verified session and profile opens My Use Cases.

1. Load only the caller’s records, newest first. Show title, tool, weekly hours, status and any manager comment.
2. Choose Create use case. Enter a title, problem, supported tool, database department and non-negative weekly hours. Save once. The database supplies Idea and no comment.
3. Choose Edit to change the five business fields. Status and manager comment remain read-only for both roles.
4. Choose Delete and confirm the named record. Cancelling an edit or deletion leaves stored data unchanged.

**Recovery** — Show an empty state for no submissions. Retry failed reads independently. Preserve form input after a failed save. If the save outcome is uncertain, check the list before resubmitting.

**Postcondition** — Only the selected owner’s submission changes. Review permissions remain separate from this workspace.

## UC-MR-001 — Review a submission

**Actor and trigger** — A verified manager opens Manager Review and selects Review on their own or another employee’s submission. They can narrow the list by status and department.

**Flow** — Read the author, department and business details. Select a status and optionally edit or clear the comment. Save and return to the filtered list. A confirmed save remains visible even when the submission no longer matches the filter.

**Recovery** — Preserve the draft during same-session authorization checks. If the version changed, copy any notes and reopen the latest submission. After an uncertain save, verify the original version before retrying. A failed list refresh can be retried independently.

**Postcondition** — The owner sees updated feedback in My Use Cases. Review never edits business fields or transfers ownership.
