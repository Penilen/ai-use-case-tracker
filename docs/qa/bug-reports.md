# Authentication and Employee CRUD findings

[Manual cases](test-cases.md) · [Execution record](test-execution.md)

## Confirmed defects

### BUG-AUTH-001 — Department dropdown height is inconsistent in Safari

**REG-M12** · Severity **Minor** · Priority **Medium** · Status **Closed** · Product owner retest **Pass** · 13 December 2026

**Environment** — Safari on macOS, local Vite development server.

**Reproduction**

1. Open the registration page in Safari and wait for departments to load.
2. Manually select Finance. Compare the closed dropdown with the text and password inputs.

**Actual** — The Department dropdown is visibly shorter than the text and password inputs.

**Expected** — Controls have consistent heights and alignment while preserving native select accessibility.

**Evidence** — The product owner observed the height difference during visual inspection and confirmed they selected Finance manually.

**Implementation** — The original minimum height left the closed control subject to Safari’s native styling. Inputs and the select now share a 3rem border box, padding and font metrics. CSS replaces only the closed select appearance and arrow. The native options, disabled placeholder and keyboard interaction remain intact.

**Owner retest** — After the fix, the owner confirmed consistent control height, the correct initial placeholder, working selection and visible keyboard focus. Custom dropdown review is separate design work for Task 02.6.

### BUG-UI-001 — Missing favicon causes HTTP 404

**REG-M13** · Severity **Minor** · Priority **Low** · Status **Closed** · Product owner retest **Pass** · 13 December 2026

**Environment** — Safari on macOS, `localhost:5173`.

**Reproduction**

1. Open Safari’s Web Inspector console.
2. Load or refresh the registration page at `http://localhost:5173/` and inspect the favicon request.

**Actual** — The browser console reports HTTP 404 for `/favicon.ico`.

**Expected** — The favicon loads successfully without a missing-resource error.

**Evidence** — The product owner reported the console error and identified the request path and HTTP status.

**Implementation** — The page had no icon declaration or fallback file. The HTML now links an original SVG and a matching 32px ICO at the previously missing path.

**Owner retest** — After the fix, the owner confirmed that the favicon appeared and no favicon-related HTTP 404 occurred.

### BUG-AUTH-002 — Repeated account loading interrupts an authenticated page

**Task 02.5 · Lifecycle UX defect · Closed — Verified** · [Lifecycle tests](test-execution.md#authentication-lifecycle)

**Reproduction and evidence** — During manual testing the owner refreshed an authenticated page and returned to an existing tab. Both briefly showed “Checking your account” and a button before the workspace returned. Code review identified Sign out. The actual browser event was not captured.

**Expected** — A fresh load verifies access with minimal feedback. Routine same-session events keep the shared workspace mounted and hide privileged content during revalidation.

**Cause and impact** — AuthProvider cleared the profile for every session notification. ResolveAuth replaced the route subtree with AuthLayout. Repeated notifications reproduced the reset locally. A future form could lose unsaved input on unmount. No actual data loss was reported.

**Fix** — Coalesce duplicates, revalidate on rotation and a fixed freshness deadline, withhold elevated access and delay only the initial recovery control. All 16 local lifecycle simulations passed. The fix was initially marked Fixed — Pending Retest.

**Owner retest · 13 December 2026 · Chrome Incognito** — Manager 9/9 first, then employee 5/5. A genuine refresh briefly showed only “Checking your account…” as expected. No Sign out flash or tab-return interruption remained. Close the reported flicker. The [shared workspace checks](test-execution.md#post-fix-browser-retests) do not establish hosted token renewal or gating on an active manager-only page.

**Future functional risk** — RequireManager replaces its outlet during verification. Review forms may lose component-local drafts even though the shared workspace stays mounted. Revisit when review forms are built. No data loss was observed.

### BUG-AUTH-003 — Successful sign-out leaves the user on Page not found

**Closed — Verified** · Task 02.6.8 · Product-owner report

**Reproduce** — Sign in as an employee, open `/missing` directly, confirm My Use Cases and Sign out are available, then select Sign out.

**Observed** — The session cleared but the URL stayed at `/missing` and the signed-out missing-page view appeared. **Expected** — Successful sign-out should replace the current entry with `/login`. Back must never reveal protected content while signed out.

**Cause and fix** — The wildcard route sits outside `RequireAuth` and accepts either session state, so clearing the session alone did not redirect it. The shared SignOutButton now calls `navigate('/login', { replace: true })` only after successful sign-out. AuthProvider still clears the session. Failed requests preserve feedback and retry.

**Local verification** — Offline Chrome with mocked Auth and React Router memory history passed for employee and manager workspaces, the missing page, unavailable profile on `/register` and delayed loading recovery on `/missing`. Checked duplicate prevention, returned and thrown errors, retry, successful replacement and Back to a guarded entry.

**Owner verification** — [R01–R06](test-execution.md#recovery-and-sign-out-navigation) passed. Signing out from `/missing` reached Login. Back did not restore protected content, refresh preserved sign-out and a direct signed-out visit retained the missing-page recovery link. Employee and manager workspace sign-out passed with real sessions.

## Mentor UX observation · Task 02.6

The expanded mobile menu occupies substantial vertical space. Navigation worked at the tested browser viewport sizes. The owner accepted the compact disclosure in Task 02.6.7. This remains outside functional defect counts.

## Product owner improvement requests

### UX-AUTH-001 — Strengthen the Burgundy Forest Editorial identity

**REG-M14** · Initially rejected, then provisionally accepted. Authentication UI accepted in Tasks 02.6.4–02.6.6. Workspace and navigation accepted in Task 02.6.7. **Closed — Accepted within Task 02.6 scope.**

The product owner rejected the registration page’s appearance during the initial Safari inspection. The page looks overly basic and does not sufficiently express the approved [Burgundy Forest Editorial identity](../../DESIGN.md). The owner requests a stronger visual expression of that identity. Track this as design feedback outside functional defect counts.

**Revision** — The approved direction pairs local Manrope and Inter fonts with a compact AI Use-Case Tracker mark, a forest editorial panel and a cream registration workspace. On 13 December 2026 the owner accepted the revision provisionally for development, then reported continued dissatisfaction with the overall composition. Revisit visual cohesion and the custom dropdown proposal in Task 02.6. The two verified defects remain closed.

**Task 02.4 · 13 December 2026 · Chrome Incognito** — The owner could open the department menu and select a department (D01) but found the menu positioning unsatisfactory. Review positioning in Task 02.6 under UX-AUTH-001. The earlier Safari control-height defect remains closed.

**Tasks 02.6.4–02.6.6** — The owner accepted the Hybrid Editorial authentication layout, password feedback and native Department refinement in [V01–V08](test-execution.md#hybrid-editorial-authentication-ui). The D01 positioning concern is addressed for this scope. Platform pickers may differ. Workspace and navigation were deferred at that checkpoint.

**Task 02.6.7** — The owner accepted the narrower sidebar, workspace hierarchy, active navigation and compact mobile disclosure after reviewing desktop and mobile screenshots for both roles. [N01–N07](test-execution.md#editorial-workspace-navigation) passed.

**Tasks 02.6.8–02.6.9** — Recovery presentation and the [four final owner checks](test-execution.md#task-0269-manual-acceptance) passed. Closed on 14 December 2026 for the accepted UI refinement. Comprehensive accessibility and extended hosted authentication verification remain separate.

### UX-AUTH-002 — Clarify registration recovery

**UX improvement** · Implemented · Local simulation passed · REG-M08 owner browser retest **Pass** · 13 December 2026

Generic signup failures now share one alert, including when Auth reports an existing email.

> Unable to create an account. If you already have an account, please sign in.

The owner verified the exact message above on duplicate registration. The user remained signed out and Dashboard inspection showed no new or changed profile. Sign-in was plain text during that retest. During Task 02.4 the owner verified duplicate rejection and followed the inline sign-in link to login in Chrome Incognito (D06–D07). This wording avoids confirming registration in the UI. It does not change Auth API responses or prevent account enumeration through the API.

Local mocks verified the same alert for existing-email errors, other generic failures and a missing user. Password, invalid-email, rate-limit and connection guidance remained distinct.

## Phase 04 Employee CRUD

[Verification evidence](test-execution.md#phase-04-employee-crud) distinguishes offline checks from owner acceptance.

| Finding | Resolution or accepted limitation |
| --- | --- |
| CRUD-R01 | Resolved. A confirmed save followed by a failed list read now explains that the save succeeded. Retry only reloads the list. |
| CRUD-R02 | Resolved. Editing a field clears its stale error and ARIA association while preserving other errors and full submit validation. |
| CRUD-R04 | Resolved. Successful deletion restores focus to Create use case. Cancellation and failure do not force that move. |
| CRUD-R07 | Resolved in offline Chrome. The global outline appeared on the programmatically focused heading. A scoped rule suppresses only that heading outline. |
| Form and picker consistency | Shared field and enhanced native picker styles align CRUD with registration. Browser-controlled fallback can differ. Safari CRUD verification pending. |
| CRUD-R03 | Accepted risk. A lost response can leave an insert outcome uncertain. Verify the list before retrying. |
| CRUD-R05 | Accepted limitation. Extreme numeric values can round or underflow during JavaScript conversion. |
| CRUD-R06 | Accepted limitation. One request can omit records beyond the Data API row limit. |

The Vite chunk-size warning is nonblocking. The authenticated-caller guard rejection during test setup was expected security behavior.

## Phase 05 Manager Review

| ID | Finding and disposition |
| --- | --- |
| MR-R01 | Accepted. Separate batches can reflect different snapshots despite count and duplicate checks. |
| MR-R02 | Fixed and verified. Reject invalid or changing counts and rows exceeding the reported total. Defensive checks passed 16/16. |
| MR-R03 | Accepted. Retrieval failures show generic feedback and retry without exposing backend diagnostics. |
| MR-R04 | Fixed and verified. Invalidate the previous version check on submit. Block premature retries until the original version is confirmed current. |
| MR-R05 | Fixed and verified. Keep the selected department label with its ID while options reload or fail. MR-R04 and MR-R05 passed 21/21 combined checks. |
| MR-R06 | Same-user replacement cleared the draft and isolated late save responses offline. Hosted replacement remains unverified. |
| MR-R07 | Accepted usability limitation. Authorized revalidation restores the draft but moves keyboard focus to the heading. |
| MR-R08 | Fixed and verified. After a persisted save, the manager returned to the list without readable confirmation. Filter changes cleared the notice and loading messages competed with it. The exact original disappearance was not conclusively reproduced. Focus the persistent confirmation and retain it across filter changes and list errors. Hosted retest passed 6/6. |

The existing Vite bundle-size warning remains accepted.
