# Task 02.3 · Employee Registration

## UC-AUTH-001 — Employee Registration

**Actor** — A signed-out employee creating an account. Supabase Auth and the database support the flow.

**Preconditions** — The application has public Supabase configuration, email/password signup is enabled and the profile trigger is installed. The main flow assumes a new email, at least one readable department and the Academy setting of email confirmation disabled.

**Trigger** — The employee opens `/` to create an account.

### Main flow

1. AuthProvider checks for an existing session. The signed-out employee sees the form and the department list loads.
2. The employee enters a full name and email, selects a department, enters and confirms a password and chooses **Create account**.
3. The [password checklist](../../README.md#registration-password-policy) updates as the employee types. The form rechecks the password and other fields on submission and prevents repeat submissions while the request is pending.
4. Supabase Auth receives the trimmed email, unchanged password and only `full_name` (trimmed) and `department_id` as signup metadata.
5. The database trigger validates the metadata and creates a matching employee profile.
6. AuthProvider synchronizes the session and loads the profile by user ID. The page confirms readiness.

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
