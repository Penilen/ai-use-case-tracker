# Authentication and Employee CRUD execution record

[Task 02.4 login and logout](#task-024-login-and-logout) · [Task 02.5 routing and layout](#task-025-routing-and-layout)

## Task 02.3 · Registration

[UC-AUTH-001](use-cases.md) · [Test cases](test-cases.md)

Historical Task 02.3 implementation report on `feature/auth`. Initial results are preserved below. The final UI refinement has a separate local run. The [Phase 01 security suite](../database-security-testing.md#final-hosted-run) and Task 02.1 department count are separate evidence and do not establish registration page results.

For a new run, append the date, tester, revision, environment and relevant rows. Record sanitized evidence and link a bug only if one exists. A dash means no entry.

## Current acceptance

**13 December 2026 · Task 02.3 implementation and current acceptance complete · Commit pending at that checkpoint, subsequently committed in `321765a`.** Phase 02 remains open. The product owner supplied the browser and Dashboard observations. No new hosted tests were run during consolidation.

| Latest disposition | Formal IDs (REG- prefix) | Count |
| --- | --- | ---: |
| Pass | S01–S26, H01–H02, M06–M09, M12–M13 | 34 |
| Partial | M01, M03–M05, M10–M11, M15, M17 | 8 |
| Not Executed | M02, M16, M18, A01–A04 | 7 |
| Deferred visual decision | M14 | 1 |

Count each of the 50 IDs once. Prior attempts below retain their original outcomes. The owner's 8 UI, 10 validation and 10 frontend password checks all passed. They are evidence for existing cases, not 28 additional cases. Partial means that one or more formal expectations remain unverified.

### Owner results and retests · 13 December 2026

| ID | Current status | Actual result and evidence | Remaining verification or reference |
| --- | --- | --- | --- |
| REG-H01 | Pass | Later hosted evidence supersedes the original sandbox block. The anonymous Finance lookup returned HTTP 200 and a usable ID. The owner saw Finance, HR, IT, Marketing and Sales in order through the application’s hosted lookup and selected a department. | Combined API and browser evidence. The HTTP status was recorded for the lookup, not a capture of the entire list response. |
| REG-H02 | Pass | Five policy-specific rejections below. Dashboard counts and visible records remained unchanged after the negative API tests and duplicate retest. | Stored-record comparison passed. |
| REG-M01 | Partial | Correct placeholder, five departments in order and selection worked. | Slow-load announcement and disabled submission Not Executed. |
| REG-M02 | Not Executed | No manual failure injected. | Block and retry department retrieval in Phase 08. |
| REG-M03 | Partial | Required fields, blank-only name, missing department, missing password and mismatched passwords rejected. Invalid email passed on retest. The first address was syntactically valid, so no defect was confirmed. | First-error focus and request-level check for every invalid submission remain unverified. |
| REG-M04 | Partial | Application signup succeeded at exactly eight compliant characters. Auth user and profile created, profile loaded successfully. | Actual rapid double submission and request counting Not Executed. Duplicate email is a separate check. |
| REG-M05 | Partial | Dashboard showed automatic profile creation, matching Auth and profile IDs, correct full name and a visual match to IT. | Department UUID truncated in the screenshot. Compare the full stored value later. |
| REG-M06 | Pass | Form has no role selector. Dashboard showed the default employee role. | Registration form review and owner inspection. |
| REG-M07 | Pass | The employee session persisted after browser refresh with the profile available. | Owner browser observation. |
| REG-M08 | Pass | Duplicate signup rejected. User stayed signed out. The exact generic alert below appeared. No extra user or profile and the existing profile appeared unchanged in the Dashboard. | UX-AUTH-002 retest passed. |
| REG-M09 | Pass | Seven characters rejected. Omitting uppercase, lowercase, a digit or a supported symbol also failed individually. Eight compliant characters passed locally and through hosted registration. A longer compliant password satisfied the form. | Manual policy checks, distinct from direct API enforcement. |
| REG-M10 | Partial | Visible keyboard focus and keyboard activation of visibility buttons confirmed. | Full keyboard traversal and screen-reader announcements pending. |
| REG-M11 | Partial | Owner passed browser-emulated checks at 1440px, 1366 × 768px, 768px, 375px and 320px. Additional screenshot evidence at 400 × 898px. | No physical-device claim. The specified 1280px check and full error-state matrix remain unverified. |
| REG-M12 | Pass | Owner verified consistent select height, placeholder and selection after the initial failure. | BUG-AUTH-001 closed. |
| REG-M13 | Pass | Owner saw the favicon and no related HTTP 404 on retest. | BUG-UI-001 closed. |
| REG-M14 | Deferred | Initial rejection followed by provisional acceptance for development. Later dissatisfaction with composition remains open. | UX-AUTH-001 final approval and custom dropdown review in Task 02.6. |
| REG-M15 | Partial | Keyboard activation and independent visibility worked. Password values were preserved and toggling did not submit. | Screen-reader action announcements pending. |
| REG-M16 | Not Executed | No password-manager run reported. | Phase 08. |
| REG-M17 | Partial | Requirement indicators updated while typing and deleting. | Paste is intentionally allowed. Paste interaction and screen-reader feedback remain unverified. |
| REG-M18 | Not Executed | Manual Show/Hide preserved values and validation state. | Autofill-specific scenario not run. |

**REG-M08 · UX-AUTH-002** — Verified browser message, with the functional link deferred to Task 02.4.

> Unable to create an account. If you already have an account, please sign in.

**Stored records and cleanup** — The owner independently compared Dashboard counts and visible records after the negative API checks and duplicate retest. Final counts remained **4 auth.users** and **4 public.profiles**. No additional records were observed. Four test accounts await controlled cleanup. Preserve the designated employee account for Task 02.4. No accounts were deleted during documentation.

**Follow-up** — Phase 08 retains incomplete manual cases after focused QA. Phase 08 tracks remaining authorization and API edge cases including REG-A01–A04. See the [roadmap](../../PROJECT_ROADMAP.md) and [findings](bug-reports.md).

## Prior local simulations

Source labels refer to the Task 02.3 report, section 6, local simulated registration checks. Results cover mocked handlers and markup only. No browser or hosted signup evidence was collected.

| ID | Actual result | Status | Evidence | Related bug ID |
| --- | --- | --- | --- | --- |
| REG-S01 | Required field errors returned | Pass | Validation simulation | — |
| REG-S02 | Whitespace-only name rejected | Pass | Validation simulation | — |
| REG-S03 | Malformed addresses rejected | Pass | Validation simulation | — |
| REG-S04 | Unknown department rejected | Pass | Validation simulation | — |
| REG-S05 | Password mismatch detected | Pass | Validation simulation | — |
| REG-S06 | Password spaces preserved | Pass | Signup simulation | — |
| REG-S07 | Department failure message rendered | Pass | Department markup simulation | — |
| REG-S08 | Empty list message rendered | Pass | Department markup simulation | — |
| REG-S09 | Finance rendered | Pass | Department markup simulation | — |
| REG-S10 | Invalid submission blocked | Pass | Signup simulation | — |
| REG-S11 | Only one signup call while pending | Pass | Signup simulation | — |
| REG-S12 | Trimmed values and exact metadata matched | Pass | Signup simulation | — |
| REG-S13 | Weak password guidance rendered | Pass | Signup simulation | — |
| REG-S14 | Retry accepted after error | Pass | Signup simulation | — |
| REG-S15 | Session response showed account creation | Pass | Signup simulation | — |
| REG-S16 | No-session response showed confirmation instructions | Pass | Signup simulation | — |

## Final UI refinement · Local simulation

The REG-S01–S16 regression checks passed again using mocked responses. The following checks used React with a minimal simulated DOM. Native keyboard events and password managers require manual verification.

| ID | Actual result | Status | Evidence | Related bug ID |
| --- | --- | --- | --- | --- |
| REG-S17 | Both fields toggled independently. Nodes, synthetic values and autofill hints persisted. | Pass | React DOM simulation assertions | — |
| REG-S18 | Native button types, action labels and control references matched. Click handlers made no signup calls. | Pass | Mocked signup counter and button properties | — |

## Password policy · Local simulation

React handler and markup simulations used a mocked Supabase client. Existing registration and visibility checks were repeated with compliant positive fixtures. Backend weak-password handling still displayed guidance. No hosted requests were made.

| ID | Actual result | Status | Evidence | Related bug ID |
| --- | --- | --- | --- | --- |
| REG-S19 | Seven characters blocked | Pass | Length check and zero signup calls | — |
| REG-S20 | Eight compliant characters accepted locally | Pass | Validator returned no errors | — |
| REG-S21 | Missing lowercase blocked | Pass | Rule state and zero signup calls | — |
| REG-S22 | Missing uppercase blocked | Pass | Rule state and zero signup calls | — |
| REG-S23 | Missing digit blocked | Pass | Rule state and zero signup calls | — |
| REG-S24 | Missing symbol blocked. All 32 ASCII symbols recognized. | Pass | Mock counter and ASCII enumeration | — |
| REG-S25 | Longer compliant password accepted locally | Pass | Validator returned no errors | — |
| REG-S26 | Indicators changed on input, replacement, deletion and reset | Pass | Rendered state assertions | — |

## Hosted read-only request

The original sandbox attempt received no HTTP response. See the later REG-H01 pass above.

| ID | Actual result | Status | Evidence | Related bug ID |
| --- | --- | --- | --- | --- |
| REG-H01 | Sandbox transport failure, status 0. No rows verified. | Blocked | Task 02.3 report §6, hosted department retrieval | — |

## Direct Auth API enforcement · REG-H02

2026-12-13 17:08:48 UTC · Hosted Supabase · Run `554486ef7075c8f5` on `feature/auth`.

The sandbox DNS lookup failed with `ENOTFOUND` before any signup. With network access, the Finance department lookup returned HTTP 200. Five sequential requests went directly to `POST /auth/v1/signup` using the publishable key, distinct synthetic aliases and valid profile metadata. Each case omitted one requirement. No React validation ran.

| ID | Actual result | Status | Evidence | Related bug ID |
| --- | --- | --- | --- | --- |
| REG-H02 | All five passwords rejected. No user or session returned. | Pass (API enforcement) | Sanitized response summary below | — |

| Attempt | Unmet requirement | HTTP | Auth error code | Supabase reason | User returned | Session returned |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Minimum length (7 characters) | 422 | `weak_password` | `length` | No | No |
| 2 | Lowercase letter | 422 | `weak_password` | `characters` | No | No |
| 3 | Uppercase letter | 422 | `weak_password` | `characters` | No | No |
| 4 | Digit | 422 | `weak_password` | `characters` | No | No |
| 5 | Supported symbol | 422 | `weak_password` | `characters` | No | No |

**Independent stored-record check at the time of the API run — Not Executed.** The publishable key without a session cannot list Auth users or read profiles. No response indicated an unexpected account. The later independent Dashboard check passed as recorded above.

## Manual browser and hosted registration · Historical baseline

At the initial checkpoint REG-M01 through REG-M11 were pending. The separate Safari inspection below did not establish their results.

| ID | Actual result | Status | Evidence | Related bug ID |
| --- | --- | --- | --- | --- |
| REG-M01 | — | Not Executed | — | — |
| REG-M02 | — | Not Executed | — | — |
| REG-M03 | — | Not Executed | — | — |
| REG-M04 | — | Not Executed | — | — |
| REG-M05 | — | Not Executed | — | — |
| REG-M06 | — | Not Executed | — | — |
| REG-M07 | — | Not Executed | — | — |
| REG-M08 | — | Not Executed | — | — |
| REG-M09 | — | Not Executed | — | — |
| REG-M10 | — | Not Executed | — | — |
| REG-M11 | — | Not Executed | — | — |

### Initial Safari inspection · Product owner

Safari on macOS, local Vite server. Findings transcribed from the owner’s report. These were the original observations before retesting.

| ID | Actual result | Status | Evidence | Related bug ID |
| --- | --- | --- | --- | --- |
| REG-M12 | Department select visibly shorter than text and password inputs. Finance was selected manually. | Fail | Owner’s visual comparison | [BUG-AUTH-001](bug-reports.md#bug-auth-001--department-dropdown-height-is-inconsistent-in-safari) |
| REG-M13 | HTTP 404 for `/favicon.ico` on `localhost:5173`. | Fail | Owner’s Safari console observation | [BUG-UI-001](bug-reports.md#bug-ui-001--missing-favicon-causes-http-404) |

### Product owner visual review

| ID | Actual result | Status | Evidence | Related request ID |
| --- | --- | --- | --- | --- |
| REG-M14 | Registration looks overly basic and insufficiently reflects Burgundy Forest Editorial. | Rejected | Owner’s visual assessment | [UX-AUTH-001](bug-reports.md#ux-auth-001--strengthen-the-burgundy-forest-editorial-identity) |

### Password visibility · Initial checkpoint before owner testing

| ID | Actual result | Status | Evidence | Related bug ID |
| --- | --- | --- | --- | --- |
| REG-M15 | — | Not Executed | — | — |
| REG-M16 | — | Not Executed | — | — |
| REG-M17 | — | Not Executed | — | — |
| REG-M18 | — | Not Executed | — | — |

## Future automated coverage

Planned only. No automation added.

| ID | Actual result | Status | Evidence | Related bug ID |
| --- | --- | --- | --- | --- |
| REG-A01 | — | Not Executed | — | — |
| REG-A02 | — | Not Executed | — | — |
| REG-A03 | — | Not Executed | — | — |
| REG-A04 | — | Not Executed | — | — |

## Task 02.4 Login and logout

**13 December 2026 · Implementation and current acceptance complete.** Phase 02 remains open. At the Task 02.4 checkpoint the 15 [formal cases](test-cases.md#task-024--login-and-logout) comprise seven simulated passes and eight manual cases (one Pass, five Partial, two Not Executed). The 26 owner checks are evidence within these cases.

### Local simulations

13 December 2026 · Codex · feature/auth working tree based on `321765a` · Node 26.14.0. [Cases](test-cases.md#task-024--login-and-logout). Local simulations used in-memory Vite transforms, mock hooks, form objects, router targets and Supabase calls. A separate React static render with MemoryRouter verified both link URLs, autofill hints, registration-only password rules and sign-out on profile failure. No browser, real storage or hosted requests. Historical registration results above remain separate.

| Case | Status | Actual result | Evidence | Bug ID |
| --- | --- | --- | --- | --- |
| AUTH-S01 | Pass | Invalid input blocked and focused. Short password and spaces preserved. | Handler assertions | — |
| AUTH-S02 | Pass | One pending call, disabled submit and matching credential messages. | Deferred promise and alert comparison | — |
| AUTH-S03 | Pass | Rate and network guidance appeared. Retry cleared errors. | Mock responses and exception | — |
| AUTH-S04 | Pass | Masked, visible, masked with correct names, type and autofill hint. | Rendered props | — |
| AUTH-S05 | Pass | Both database roles loaded, stale and unsupported roles withheld. Sign out available during lookup. | Provider event and profile mocks | — |
| AUTH-S06 | Pass | Duplicate blocked. Both failure paths allowed retry. Sign-out cleared session and profile and returned login. | Mock action and provider event | — |
| AUTH-S07 | Pass | Form selection, links, confirmation guard, metadata and autofill hints matched. | Render and signup assertions | — |

### Manual and hosted results at the Task 02.4 checkpoint

Product owner · 13 December 2026 · Chrome Incognito. All 26 checks passed after retest. Browser observations cover the interface and navigation. Hosted results come from the owner's Supabase-backed run. No additional hosted requests were made during consolidation.

| Case | Status | Actual result | Evidence | Bug ID |
| --- | --- | --- | --- | --- |
| AUTH-M01 | Partial | Employee login, profile readiness and refresh passed. Hosted manager login and refresh Not Executed. | B03–B06, C04, owner screenshot | — |
| AUTH-M02 | Partial | Field validation passed. Both hosted credential failures showed identical generic messaging. Detailed error associations, focus and absence of network requests Not Executed. | A02–A03, B01–B02 | — |
| AUTH-M03 | Not Executed | Throttling, simultaneous submits, offline recovery and browser 429 handling remain open. Recovery from incorrect credentials does not cover network failures. | — | — |
| AUTH-M04 | Partial | Login visibility toggle passed. Keyboard, assistive technology, value retention with autofill and password-manager checks Not Executed. | A04 | — |
| AUTH-M05 | Pass | Both forms, history and inline recovery navigation worked. Hosted duplicate rejection exercised the generic failure path. Static link inspection confirmed credential-free destinations. | A01, A05–A08, D07 and rendered links | — |
| AUTH-M06 | Partial | Employee sign-out, refresh, Back, re-login and repeated sign-out passed. Manager logout and rapid repeat clicks under throttling Not Executed. | C01–C05 | — |
| AUTH-M07 | Not Executed | Profile failure, failed sign-out and recovery remain open. | — | — |
| AUTH-M08 | Partial | Registration controls, validation, duplicate rejection and recovery link passed. New employee registration succeeded during preparation. Separate stubbed success paths with and without a session Not Executed. | D01–D07 and hosted preparation | — |

### Owner checklist mapping

Each row lists checks in execution order. The mapping uses the existing manual case numbers. No additional formal IDs were created.

| Group | Checks and primary formal case | Final result |
| --- | --- | --- |
| A · Browser validation and navigation | A01 default login (M05), A02 required fields and A03 malformed email (M02), A04 password visibility (M04), A05 no signup rules on login, A06 login to registration, A07 registration to login and A08 Back and Forward (M05) | 8/8 Pass |
| B · Hosted employee login | B01 incorrect password and B02 nonexistent account rejected with matching messages (M02), B03 successful recovery, B04 employee login, B05 profile synchronization and B06 session persisted after refresh (M01) | 6/6 Pass |
| C · Hosted logout and browser history | C01 sign out, C02 still signed out after refresh, C03 Back did not restore account, C04 sign in again after correction and C05 sign out again (M06) | 5/5 Pass after retest |
| D · Registration regression | D01 department available and selectable, D02 required fields, D03 dynamic requirements, D04 confirmation mismatch, D05 independent toggles retained values and D06 hosted duplicate rejection (M08), D07 recovery link opened login (M05) | 7/7 Pass |

**B05 evidence** — The owner reported a screenshot showing “You're signed in. Your profile is ready.” Only the status text is recorded.

**Test data and cleanup** — The original designated employee account could not be accessed because its password was uncertain. The owner successfully registered an additional controlled employee and used it for the remaining hosted checks. Retain this account for future QA and include it alongside the four earlier accounts in the cleanup inventory. The Task 02.3 Dashboard counts are historical. No fresh record count was taken during consolidation.

**C04 attempt history** — The first attempt failed with HTTP 400 `invalid_credentials` after an incorrect email alias was entered. Correcting the alias resolved the issue. The C04 login retest and C05 logout passed. This was a test-data issue. No application defect was filed.

**Follow-up** — [UX-AUTH-001](bug-reports.md#ux-auth-001--strengthen-the-burgundy-forest-editorial-identity) tracks D01 menu positioning for Task 02.6. Task 02.5 recorded manager sessions. Phase 08 retains rapid submissions, network retry, validation focus and request checks, password managers and detailed accessibility. Phase 08 covers isolated rate-limit, logout and profile failure recovery, both signup session outcomes and controlled cleanup. See the [roadmap](../../PROJECT_ROADMAP.md).

## Task 02.5 routing and layout

**13 December 2026 · Implementation and current acceptance complete.** Phase 02 remains open. The product owner used Chrome Incognito with the local app connected to hosted Supabase. All 55 manual checklist checks passed across the original run and post-fix retests. These checks supply evidence for existing cases.

The totals include the Task 02.7 LIFE-M02 update. At Task 02.5 the totals were 25 Pass, 7 Partial and 4 Not Executed.

| Formal cases | Pass | Partial | Not Executed | Total |
| --- | ---: | ---: | ---: | ---: |
| ROUTE | 8 | 7 | 2 | 17 |
| LIFE | 17 | 1 | 1 | 19 |
| Total | 25 | 8 | 3 | 36 |

**Local checkpoint** — Codex · feature/auth based on `7e591ec` · [Cases](test-cases.md#task-025-routing-and-layout). Seven route simulations and one build check passed. All nine browser cases were Not Executed then. The table now incorporates the owner's later evidence. Partial means the listed remaining conditions were not verified. No new hosted requests were made during reconciliation.

Node 26.14.0 and Vite transformed the source in memory. React static rendering used MemoryRouter, the application route tree, synthetic AuthContext snapshots and a stubbed Supabase module. A Navigate substitute recorded destination and replace intent. Separate in-memory form handler checks used mock hooks and Supabase responses for login and registration. No browser history, real logout, hosted Auth or database access was exercised.

| Case | Status | Actual result | Evidence | Bug ID |
| --- | --- | --- | --- | --- |
| ROUTE-S01 | Pass | Root, legacy, public and protected destinations matched for the tested states. | Redirect assertions | — |
| ROUTE-S02 | Pass | Employee metadata did not grant manager access. Both manager URLs denied. | Rendered links and headings | — |
| ROUTE-S03 | Pass | Manager saw all three pages and one current link per page. | Heading and aria-current assertions | — |
| ROUTE-S04 | Pass | Loading withheld pages and redirects. All four invalid profile variants showed recovery with sign-out. | State matrix | — |
| ROUTE-S05 | Pass | Missing page recovery and authenticated identity, menu and footer markup matched. | Static HTML assertions | — |
| ROUTE-S06 | Pass | Form links, hints, checklist and select matched. Login validation, unchanged password, duplicate guard, retry, registration confirmation, metadata and inline recovery link passed. | Static markup and mock handler assertions | — |
| ROUTE-S07 | Pass | Both roles had sign-out. Signed-out snapshots redirected protected URLs to login. | Separate state renders | — |
| ROUTE-L01 | Pass | Built rewrite matched. All eight local requests returned HTTP 200 and identical index HTML. | File comparison and loopback Vite preview | — |
| ROUTE-M01 | Partial | Signed-out entries and redirects passed. Refresh of every target remains unverified. | A01–A07, C05 | — |
| ROUTE-M02 | Partial | Employee identity, navigation, manager denials, public form redirects and persistence passed. Authenticated root and refresh on each direct path remain unverified. | B01–B08, employee retest | — |
| ROUTE-M03 | Partial | Manager identity, links, active indicators, direct access and refresh passed. Manager root and both public-form redirects still need browser confirmation. | E01–E09 | — |
| ROUTE-M04 | Partial | Both roles logged out and stayed signed out on refresh. Employee history passed. Manager history and logout from every allowed page remain unverified. | C01–C06, E10 and retests | — |
| ROUTE-M05 | Not Executed | Browser invalid-profile and lookup failure recovery pending. | — | — |
| ROUTE-M06 | Partial | Viewports, keyboard focus, Escape, skip link and mobile menus passed. Full both-role size matrix, expanded state and focus return remain unverified. | D01–D08, E09 | — |
| ROUTE-M07 | Partial | Signed-out recovery and GitHub destination passed. Signed-in missing-page recovery and anonymous repository access remain unverified. | A08, D09 | — |
| ROUTE-M08 | Partial | Forms opened and valid login reached the workspace. Current-route validation, toggles, department selection and stubbed signup recovery remain unverified. | A02–A03, B01, C06, E01 | — |
| ROUTE-M09 | Not Executed | Full five-path run pending in Phase 08. Initial production SPA refresh passed without per-path evidence. | — | — |

### Original routing run before the lifecycle fix

The owner passed **41/41** checks. References below use the ROUTE prefix. Checklist labels are local to this run. Coverage stops at navigation and placeholders. No CRUD, review operations or analytics calculations were exercised.

| Group | Evidence mapped to formal cases | Passed |
| --- | --- | ---: |
| A · Signed out | A01 root redirect, A02 login, A03 registration, A04 legacy URL, A05 protected employee URL, A06 manager review and A07 analytics redirects (M01, M08 for forms). A08 unknown URL and recovery (M07). | 8/8 |
| B · Employee | B01 login, B02 profile identity and role, B03 employee navigation, B04 review denial, B05 analytics denial, B06 login redirect, B07 registration redirect and B08 persistence (M02, M08 for login). | 8/8 |
| C · Employee session | C01 AppLayout logout, C02 signed-out refresh, C03 Back, C04 Forward, C05 protected URL after logout and C06 login again (M04, M01, M08). | 6/6 |
| D · Layout | D01 desktop 1440px, D02 tablet 768px, D03 mobile 375px, D04 small mobile 320px, D05 menu, D06 keyboard and visible focus, D07 Escape, D08 skip link (M06). D09 GitHub footer destination (M07). | 9/9 |
| E · Manager | E01 login, E02 profile identity and role, E03 all three links, E04 My Use Cases, E05 Manager Review placeholder, E06 Analytics placeholder, E07 active indicators, E08 direct URL and refresh persistence (M03, M08 for login), E09 mobile navigation at 375px (M06), E10 logout and signed-out refresh (M04). | 10/10 |

The initial malformed URL came from testing instructions. The corrected check passed without an application change. D and E used browser viewport sizes only. No physical-device results or public GitHub access are inferred. The mentor flagged the expanded menu’s large vertical footprint for Task 02.6.

### Manager test account

The owner registered a separate controlled account and verified its initial employee role. Six profiles existed before promotion. The first Table Editor attempt failed with PostgreSQL `23514` on `profiles_role_check`. Read-only SQL inspection confirmed that both `employee` and `manager` were allowed. A targeted administrative SQL UPDATE assigned the manager role. The initial failure's precise cause remains unknown. No schema, constraint, trigger or RLS changes were required. Preserve the designated employee and manager for future tests and reconcile records before controlled cleanup.

### Task 02.4 coverage update

Keep the original Task 02.4 results above as history. B01–B08 and E01–E08 complete **AUTH-M01 · Pass** for both roles, including profile persistence. **AUTH-M06 · Partial** now includes manager logout and signed-out refresh (E10), with throttled repeated clicks and manager Back still unverified. No other Task 02.4 statuses change. Its current 15 cases total nine Pass, four Partial and two Not Executed, outside the 36 Task 02.5 cases.

## Authentication lifecycle

13 December 2026 · Task 02.5 · [Cases](test-cases.md#authentication-lifecycle) · BUG-AUTH-002. Before the fix, an in-memory provider simulation counted four reads for initialization, two repeated sign-ins and a token refresh. The original owner observation applied to the pre-fix version. See the post-fix retests below.

After the fix, Codex mounted React DOM in Strict Mode with MemoryRouter, a minimal in-memory DOM, controlled timers, synthetic auth events and mocked profile queries. The real provider and guards ran. No browser, real token validation, hosted authentication or database calls were used. All seven ROUTE-S simulations also passed on rerun. Prior results above remain historical.

| Case | Status | Actual result and evidence | Bug ID |
| --- | --- | --- | --- |
| LIFE-S01 | Pass | Empty initial event resolved to login. | — |
| LIFE-S02 | Pass | Deferred query and rendered workspace assertions passed. | BUG-AUTH-002 |
| LIFE-S03 | Pass | Same-token replay left request count and workspace unchanged. | BUG-AUTH-002 |
| LIFE-S04 | Pass | Rotated token triggered one background read. Replay reused the result. | BUG-AUTH-002 |
| LIFE-S05 | Pass | Burst shared one non-aborted request. | BUG-AUTH-002 |
| LIFE-S06 | Pass | No read at 299,999 ms. Read at 300,000 ms applied promotion. | BUG-AUTH-002 |
| LIFE-S07 | Pass | Old identity cleared. Late event and superseded response ignored. | — |
| LIFE-S08 | Pass | Manager links and review content disappeared before demotion resolved to denial. | — |
| LIFE-S09 | Pass | All three invalid profiles produced recovery without elevated content. | — |
| LIFE-S10 | Pass | Rejection cleared profile. Same-token retry recovered. | — |
| LIFE-S11 | Pass | Abort observed. Late response left login visible. | — |
| LIFE-S12 | Pass | Expiry and invalid session inputs cleared access. | — |
| LIFE-S13 | Pass | One live subscriber, zero after cleanup. Late callbacks triggered no reads. | — |
| LIFE-S14 | Pass | Stateful child under AppLayout kept its value through all three transitions. | BUG-AUTH-002 |
| LIFE-S15 | Pass | No sign-out without session or at 1,499 ms. Present at 1,500 ms. | BUG-AUTH-002 |
| LIFE-S16 | Pass | Analytics appeared only after valid manager response. | — |
| LIFE-M01 | Pass | Minimal refresh status, uninterrupted tab return, duplicate prevention and scheduled profile check confirmed. | BUG-AUTH-002 |
| LIFE-M02 | Partial — Hosted verification pending | Not executed on hosted Auth at Task 02.5. Task 02.7 simulated rotation and gating. Natural renewal remains unobserved. See [Phase 08 follow-up](#focused-authentication-qa). | BUG-AUTH-002 |
| LIFE-M03 | Not Executed | Prolonged browser loading and keyboard recovery remain open. | BUG-AUTH-002 |

### Post-fix browser retests

**BUG-AUTH-002 · Closed — Verified** for the reported flicker. The owner ran the first nine checks as manager, then five as employee. The shared workspace was My Use Cases. A genuine refresh briefly showed only “Checking your account…” as expected. No Sign out flash or tab-switch interruption remained.

| Role | Checklist evidence and formal mapping | Passed |
| --- | --- | ---: |
| Manager | 1 refresh, 2 no Sign out flicker, 3 tab return, 4 repeated switching, 5 duplicate profile request prevention, 6 scheduled five-minute verification (LIFE-M01). 7 logout, 8 protected URL after logout, 9 login regression (ROUTE-M04, M01, M08). | 9/9 |
| Employee | 1 refresh, 2 repeated switching and 4 background profile check (LIFE-M01). 3 manager access denied (ROUTE-M02), 5 logout (ROUTE-M04). | 5/5 |

These **14/14** retests verified the reported behavior. A scheduled profile read does not establish token renewal or manager-only page gating. The five-minute freshness interval and 1.5-second recovery delay are implementation choices. LIFE-S14 checked shared state only. Manager review drafts may be lost when elevated verification unmounts the manager outlet. Revisit with review forms.

**Follow-up** — Phase 08 retains remaining browser and hosted conditions, extended accessibility and network recovery. Repeat direct Data API authorization regression and coordinate controlled cleanup in Phase 08. Verify Netlify deep links and public repository access after deployment. See the [roadmap](../../PROJECT_ROADMAP.md).

## Hybrid Editorial authentication UI

Tasks 02.6.4–02.6.6 · 13 December 2026 · Local changes based on `859728a`. The product owner approved Direction C and accepted the authentication portion of [UX-AUTH-001](bug-reports.md#ux-auth-001--strengthen-the-burgundy-forest-editorial-identity). This supersedes the earlier REG-M14 deferral for authentication only.

### Manual browser acceptance

The product owner reported **8/8 passed**. These are scoped acceptance checks, separate from earlier formal case totals.

| ID | Owner check | Result |
| --- | --- | --- |
| V01 | Department alignment | PASS |
| V02 | Department selection | PASS |
| V03 | Keyboard navigation | PASS |
| V04 | Password progress | PASS |
| V05 | Password visibility | PASS |
| V06 | Mobile registration | PASS |
| V07 | Safari rendering | PASS |
| V08 | Validation regression | PASS |

No Safari version, physical-device coverage or screen-reader results were supplied. Safari acceptance does not establish which picker rendered.

### Local evidence

- **Simulations.** All five isolated password rule failures blocked signup. Adding and removing characters exercised 0–100% in 20% steps in both directions. Both visibility controls, confirmation and simulated signup metadata checks passed.
- **Headless Chrome.** Offline registration and login fixtures with production CSS confirmed the 416px and 512px caps and paired passwords at 959, 960 and 978px. After adding the bar, the ready registration form fit 1366×768. The loading message added 36px of natural scrolling. No horizontal overflow appeared across 11 widths from 320 to 1440px.
- **Native picker.** Chrome opened an opaque white menu aligned below the trigger at 320, 375, 768, 960 and 1366px. Arrow and Enter selection preserved a synthetic UUID in FormData. Escape dismissed the menu. After correcting flex alignment, screenshots confirmed centered placeholder and selected text in a 48px trigger. Forced colors restored native appearance. Removing enhancement rules simulated fallback and preserved programmatic selection. Fallback keyboard behavior remains unconfirmed.

At this checkpoint workspace review, zoom, assistive technology, password managers and extended lifecycle verification remained open. No new hosted authentication tests were performed during consolidation.

## Editorial workspace navigation

Task 02.6.7 · 13 December 2026 · Changes based on `e33c1ce`. The product owner reviewed employee and manager screenshots on desktop and mobile and accepted Direction B. The forest sidebar decreased from 288px to 252px. Outline navigation icons and a cream leading edge distinguish the active destination. The compact account section includes initials, full name, role and a labeled Sign out icon on desktop and mobile.

### Manual hosted regression

The product owner reported **7/7 passed**. These checks supplement the earlier routing and lifecycle records without changing their totals.

| ID | Check | Owner result | Status |
| --- | --- | --- | --- |
| N01 | Manager navigation | Manager navigation worked. | PASS |
| N02 | Mobile navigation | Compact disclosure worked. | PASS |
| N03 | Small viewport | Small viewport review passed. | PASS |
| N04 | Keyboard navigation | Keyboard navigation worked. | PASS |
| N05 | Manager sign out | Real manager session signed out successfully. | PASS |
| N06 | Employee authorization | Direct access to manager-only routes was denied. | PASS |
| N07 | Employee sign out | Real employee session signed out successfully. | PASS |

An earlier HTTP 400 console entry was absent from subsequent screenshots. Its cause remains unconfirmed. No connection to the historical C04 attempt or a specific fix was established.

### Offline evidence and remaining coverage

- **Headless Chrome with synthetic profiles.** At 960, 1024, 1280 and 1440px the sidebar measured 252px. At 320, 375, 440 and 768px the header measured 60px collapsed and 294px expanded including the sample manager menu. Targets measured 44px. Long Cyrillic names wrapped without horizontal overflow. Space opened the menu, Tab exposed the focus outline and Escape restored trigger focus. Activating a navigation icon moved focus to content.
- **Mocked checks.** Routing and lifecycle simulations covered role restrictions, refresh gating, demotion and stale responses. The offline fixture hid manager links during revalidation and showed a disabled pending action followed by an error and enabled retry after simulated sign-out failure.
- **Deferred at this checkpoint.** The owner subsequently closed [UX-AUTH-001](bug-reports.md#ux-auth-001--strengthen-the-burgundy-forest-editorial-identity) in Task 02.6.9. Preserve zoom, reflow, contrast, screen-reader, physical-device and cross-browser checks, including initials support. Existing lifecycle follow-ups still apply, including real token renewal, manager-page gating and hosted failure recovery.

## Recovery and sign-out navigation

Task 02.6.8 · 13 December 2026 · Changes based on `c5b3beb`. CSS aligned recovery actions, separated field errors from form-wide alerts, highlighted registration success and kept initial loading minimal. The only behavioral change was success-only navigation for [BUG-AUTH-003](bug-reports.md#bug-auth-003--successful-sign-out-leaves-the-user-on-page-not-found).

### Product-owner manual acceptance

All **9/9 criteria passed**. S03 and S05 reuse the defect retest evidence. Count seven other checks plus six retest checks for **13 distinct manual checks**. IDs below are local to this task.

| ID | Criterion | Result | Evidence |
| --- | --- | --- | --- |
| S01 | Invalid login | PASS | Owner review |
| S02 | Registration validation | PASS | Owner review |
| S03 | Signed-out page not found | PASS | R04 |
| S04 | Access denied | PASS | Owner review |
| S05 | Signed-in page not found | PASS | R01 |
| S06 | Loading regression | PASS | Owner review |
| S07 | Mobile error presentation | PASS | Owner review |
| S08 | Keyboard recovery | PASS | Owner review |
| S09 | Safari compatibility | PASS | Owner review |

### BUG-AUTH-003 manual retest

The product owner verified browser history and real employee and manager sessions. **6/6 passed.**

| ID | Check | Result | Observed outcome |
| --- | --- | --- | --- |
| R01 | Original defect | PASS | Employee signed out from `/missing` and reached `/login`. |
| R02 | Browser Back | PASS | Protected content stayed inaccessible. |
| R03 | Session persistence | PASS | Refresh preserved signed-out state. |
| R04 | Signed-out recovery | PASS | Direct access to `/missing` offered the sign-in link. |
| R05 | Employee logout regression | PASS | Employee workspace sign-out returned to Login. |
| R06 | Manager logout regression | PASS | Manager workspace sign-out returned to Login. |

### Local verification and limits

- **Offline rendered checks.** Headless Chrome passed 51/51 checks with mocked responses, 17 per width at 320, 375 and 1024px. Checked missing pages, unavailable profiles, denial, manager revalidation, sign-out errors, form validation, department retry, both registration success messages and initial loading. No horizontal overflow was observed.
- **Separate sign-out simulation.** Offline Chrome used mocked Auth and memory history in five contexts. Duplicate prevention, returned and thrown failures, retry, history replacement and guarded Back passed. See the defect record for contexts.
- **Local simulations.** Seven routing groups and the form regressions passed. Lifecycle checks covered Strict Mode cleanup, session replay, refresh gating, shared state, demotion, identity change and stale responses after sign-out. Session-backed recovery remained hidden at 1,499ms and appeared at 1,500ms. Profile failure retained Sign out.
- **Deferred.** Preserve hosted failure recovery, actual token renewal, manager-page revalidation, extended authentication checks and final visual and accessibility review. No exact Safari version, physical-device testing or comprehensive screen-reader coverage is established.

## Targeted accessibility and compatibility corrections

Task 02.6.9 · 14 December 2026 · Based on `02eb83b`. Offline Chrome 158 used synthetic profiles, mocked Auth and memory history. All five corrections passed local verification. Manual acceptance is recorded separately below.

| Finding | Correction and local evidence | Local result |
| --- | --- | --- |
| A11Y-001 | All five invalid registration controls kept burgundy borders with 2px offset ink keyboard outlines (14.70:1 against cream). Pointer focus on email retained the 14% green ring. | PASS |
| A11Y-002 | At 320 × 256 the initial login view left focus alone. Registration navigation, Back, Forward and the recovery sign-in link focused the destination heading at scroll offset zero. | PASS |
| A11Y-003 | Failed sign-out restored retry focus for returned and thrown errors. Escape closed the mobile menu and focused Menu. Deliberately moved focus stayed on the link. Retry reached Login. | PASS |
| A11Y-004 | Rendered titles identified both forms, workspace, manager pages, missing page and profile recovery. Loading, revalidation and denial titles withheld protected destinations. | PASS |
| COMPAT-001 | With Intl.Segmenter unavailable, the workspace rendered and the Unicode fallback produced Cyrillic and Chinese initials. | PASS |

Seven routing groups and form simulations passed. Lifecycle simulations preserved BUG-AUTH-002 safeguards including replay handling, revalidation gating, stale-response protection and session-backed recovery at 1,500ms. BUG-AUTH-003 passed in all five offline contexts, including duplicate prevention, failures, retry, replacement and guarded Back.

### Task 02.6.9 manual acceptance

The product owner reported **4/4 passed** on 14 December 2026.

| ID | Manual check | Result |
| --- | --- | --- |
| A01 | Keyboard focus | PASS |
| A02 | Public navigation | PASS |
| A03 | Page titles and logout | PASS |
| A04 | Safari compatibility | PASS |

[UX-AUTH-001](bug-reports.md#ux-auth-001--strengthen-the-burgundy-forest-editorial-identity) is closed for the accepted refinement scope. A03 and A04 do not establish hosted sign-out failure recovery or behavior without Intl.Segmenter. Those conditions were simulated locally.

Comprehensive accessibility verification remains open, including screen readers, zoom, reflow, forced colors, physical devices and broader browser compatibility. Preserve extended hosted authentication checks including token renewal, revalidation gating, prolonged loading and failure recovery. CSS-001 remains deferred.

## Focused authentication QA

**14 December 2026 · Task 02.7 complete for pre-deployment review · `feature/auth` at `f4030f5`.** No blocking defect identified. No new hosted requests or deployment. Previous owner checks covered registration, both roles’ sign-in, refresh persistence and logout, employee denial on manager URLs, and protected history after logout. Offline fixtures covered sign-out failure and retry. BUG-AUTH-002 and BUG-AUTH-003 remain closed.

Three additional local simulations used the real provider and guards with mocked profile reads, synthetic sessions and controlled time. They supplement existing cases without increasing formal case counts.

| Scenario | Observed result | Local status |
| --- | --- | --- |
| Rotation near expiry | Manager content and links were withheld during verification. The renewed session survived its original expiry and manager access returned after confirmation. | Pass |
| Profile lookup failure on renewal | Access closed and Sign out remained available. A same-token retry returned an employee profile and denied manager access. | Pass |
| Expiry during a pending lookup | Session and profile cleared. A late manager response could not restore protected access. | Pass |

**LIFE-M02 · Partial — Hosted verification pending.** Phase 08 must observe natural renewal on shared and manager pages with real sessions, verify elevated content stays gated until fresh authorization and confirm sign-out. Retain all other incomplete manual and hosted cases in the [roadmap](../../PROJECT_ROADMAP.md), including LIFE-M03 and failure recovery.

**Release checks.** TypeScript, lint, production build and whitespace checks passed. The local build used public Supabase configuration, included the SPA rewrite and linked to the configured GitHub repository. At this pre-deployment checkpoint production checks were pending. See the [subsequent deployment record](../../PROJECT_ROADMAP.md#phase-03--initial-netlify-deployment-complete).

## Phase 04 Employee CRUD

**14 December 2026 · Implementation and local acceptance complete on `feature/use-case-form`.** The [release](#phase-04-release) subsequently completed Phase 04.

| Evidence | Result | Scope |
| --- | --- | --- |
| Owner manual functional acceptance | 19/19 PASS | Employee CRUD, including TC-CRUD-015. Aggregate owner report. |
| Owner visual regression | 5/5 PASS | Aggregate owner report. No browser-specific coverage inferred. |
| Offline Chrome with mocked data | 14/14 PASS | Ordinary and post-save read failures, read-only retry, per-field errors and revalidation, cancelled, failed and successful deletion and focus restoration. |
| Offline Chrome picker checks | PASS | Matching trigger and picker widths, placement, keyboard selection and forced-colors fallback. |
| CRUD-R07 offline Chrome | PASS | Programmatic heading focus retained without outline. Tab showed 2px outlines on the button and input. |
| Release checks | PASS | TypeScript, lint, production build and Git whitespace. Existing Vite chunk-size warning remains. |

For TC-CRUD-015 the Table Editor lacked an authenticated caller and the guard returned P0001. The owner confirmed the unique synthetic target despite a different profile name. A verified manager set only status and comment via the Data API. Independent readback confirmed In use, the approved comment, unchanged business fields and a newer timestamp. The manual record was retained. This does not establish end-to-end manager UI acceptance.

### Targeted hosted security

Initial credential failures blocked the first attempts before setup. The successful retry verified two distinct database-backed employees and an owner read control. These nine checks are separate from the [Phase 01 security suite](../database-security-testing.md#final-hosted-run).

| ID | Employee operation | Observed result | Persisted state |
| --- | --- | --- | --- |
| SEC-01 | Read peer row | PASS · 200, zero rows | Unchanged |
| SEC-02 | Update peer row | PASS · 200, zero rows | Unchanged |
| SEC-03 | Delete peer row | PASS · 200, zero rows | Unchanged |
| SEC-04 | Insert for another owner | PASS · 400 P0001 | Unchanged |
| SEC-05 | Insert status | PASS · 403 42501 | Unchanged |
| SEC-06 | Insert manager comment | PASS · 403 42501 | Unchanged |
| SEC-07 | Update own status | PASS · 400 P0001 | Unchanged |
| SEC-08 | Update own manager comment | PASS · 400 P0001 | Unchanged |
| SEC-09 | Transfer ownership | PASS · 403 42501 | Unchanged |

**9/9 PASS.** Both employees’ run-scoped snapshots matched before and after each probe. One temporary record created, one deleted, zero remaining. Both isolated sessions signed out. Existing manual records were preserved. No schema, grant, trigger or RLS changes.

### Phase 04 release

**Phase 04 complete.** PR #6 merged feature commit `083665c659e440eb9964e8f91bf5c59ae068c2d0` into `main` at `727bb58d0f36e12d0fbb5aeb01013456f73fce76`.

| Product-owner evidence | Result |
| --- | --- |
| Netlify Deploy Preview | 5/5 PASS |
| Automatic production deployment from main | Successful |
| Production acceptance | 9/9 PASS, including login and logout. Phase 03 login smoke-test follow-up closed. |

**CRUD-PROD-01 · Partial evidence.** The release passed. The aggregate results do not itemize protected refresh, individual AC03–AC05 checks, manager owner scoping or smoke-data cleanup. Retain those checks for final evaluation. The confirmed cleanup above applies to the isolated security run.

### Extended checks

CRUD Safari compatibility and pending-read or draft account switches (CRUD-SESSION-01) remain **Not Executed**. Retain Phase 08 coverage including LIFE-M02 (Partial), ROUTE-M09 and extended accessibility. See [accepted limitations](bug-reports.md#phase-04-employee-crud).

## Phase 05 Manager Review

[PR #8](https://github.com/Penilen/ai-use-case-tracker/pull/8) merged into main at `4641d38`. Netlify confirmed the earlier documentation-only PR #7 production deployment. The owner confirmed the PR #8 release live on [production](https://ai-use-case-tracker-5wlj.netlify.app/).

- `2d67f6e` — feat: implement manager review listing and filters
- `5159b06` — feat: implement manager review status and comments
- `7791e33` — test: add manager review security regression suite

Suites overlap. Keep these results separate. Historical suites were not rerun for this release.

| Evidence | Suite | Result |
| --- | --- | --- |
| Historical Phase 01 | Database security | 73/73 PASS |
| Historical Phase 04 | Targeted hosted employee security | 9/9 PASS |
| Offline | Manager listing | 20/20 PASS |
| Manual hosted | Listing and filters. MR-L05 passed on retest after distinguishing filtering from editing. | 12/12 PASS |
| Offline | Defensive batch count validation | 16/16 PASS |
| Offline | Review form | 36/36 PASS |
| Offline | MR-R04 retry gating and MR-R05 department display | 21/21 PASS |
| Manual hosted | Review form after retesting. Persistence and employee feedback confirmed. | 11/11 PASS |
| Manual hosted | MR-R08 success confirmation retest | 6/6 PASS |
| Offline mocked | Lifecycle, draft retention, replacement and access loss | 10/10 PASS |
| Owner-run hosted Data API | MR-SEC-01–08 | 8/8 PASS |
| Owner-run hosted Data API | MR-CONC-01 stale review | 1/1 PASS |
| Owner-run hosted Data API | Synthetic record cleanup | 3/3 PASS |
| Netlify Deploy Preview | PR #8 acceptance | 6/6 PASS |
| Live production | PR #8 acceptance | 6/6 PASS |

The [security cases](test-cases.md#phase-05-manager-review) compared persisted data. Protected edits returned `P0001`, ownership changes `42501` and unsupported status `23514`. Peer deletion and the stale review returned zero rows. The newer employee edit remained intact. See [findings and limitations](bug-reports.md#phase-05-manager-review). Hosted same-user session replacement remains unverified. Retain earlier deferred Phase 08 checks.

## Phase 06 Custom Codex Skill

| Check | Evidence | Result |
| --- | --- | --- |
| 06.2 Static validation | YAML parsed, name matched the directory, all eight workflow sections and four metric definitions were present, and Git allowed tracking. | PASS |
| 06.3 Explicit invocation | Codex listed the repository skill and supplied its named instructions for `$add-dashboard-metric`. The read-only run produced a weekly savings plan with an independently calculated fixture expectation of 7.75 hours. No metric code ran or hosted data was queried. | PASS |
| 06.4.1 Local commit | `425bbf5` tracked only `.agents/skills/add-dashboard-metric/SKILL.md`. The staged whitespace check passed. | PASS |
| Repository integration | PR #10 merged at `3d40572`. The skill was tracked on synchronized `main`. | PASS |
| Phase 07 development use | Project owner reviewed the explicit invocation and first-metric implementation documented in Phase 07.3. | Verified |

The dry run established explicit planning use only. Autocomplete interaction and implicit triggering were not tested.

## Phase 07.2 — Shared analytics retrieval

Explicitly invoked `$add-dashboard-metric` to implement `listAnalyticsRows` in `src/features/analytics/analytics.ts`. The prior dry run covered planning only. This increment covers retrieval only.

`node scripts/test-analytics-retrieval.mjs` passed AN-D01–AN-D13 (13/13) against offline synthetic responses using the actual retrieval module. Checks covered the projection, ordering, exact counts, capped pagination, invalid data, failed reads and cancellation. No hosted data was queried. Separate batches cannot guarantee a transactional snapshot.

At this checkpoint, first-metric use was still pending. See Phase 07.3 below. AC09 remains **Not Executed**.

## Phase 07.3 — Total weekly hours saved

Explicitly invoked `$add-dashboard-metric` from `.agents/skills/add-dashboard-metric/SKILL.md` during first-metric implementation on `feature/dashboard` after `c01a0c8`. This records actual development use following the Phase 06 planning exercise and Phase 07.2 retrieval work.

- `src/features/analytics/metrics.ts` sums only **In use** weekly hours without rounding and rejects overflow.
- `src/features/analytics/AnalyticsPage.tsx` and `analytics.css` reuse the complete validated dataset, cancel obsolete reads, distinguish empty and zero results, and format values only for display. `src/App.tsx` replaces the placeholder inside the existing manager guard.
- `scripts/test-analytics-metrics.mjs` tests the production function with synthetic inputs. This entry in `docs/qa/test-execution.md` records the evidence.

| Offline verification | Result |
| --- | --- |
| `node scripts/test-analytics-metrics.mjs` | AN-M01–09 passed 9/9. Mixed total 7.75 hours, empty, no eligible rows, eligible zero, fractions, large exclusions, reversed order, frozen inputs and overflow. |
| `node scripts/test-analytics-retrieval.mjs` | AN-D01–13 passed 13/13 with mocked Supabase responses. |
| Temporary headless Chrome fixture, actual App routes with mocked AuthContext and retrieval | 12/12 assertions passed. Employee denial, Strict Mode loading and cleanup, empty, ineligible, zero, tiny positive, 320px reflow for the tiny value, overflow, read failure, revalidation cancellation, retry with stale response and loss of manager access. |
| Lint, TypeScript and production build | Passed. Vite warned about the 517.50 kB minified chunk. |

Separate batches still lack snapshot isolation. JavaScript numeric precision limits remain. Hosted accuracy, real session transitions, manual keyboard and assistive technology checks remain pending. The project owner confirmed review of the implementation and actual skill usage evidence. No manual dashboard browser results were reported. AC09 remains **Not Executed**.

## Phase 07.4 — Use cases per status

Explicitly invoked `$add-dashboard-metric` on `feature/dashboard` after `668daf2`. In `src/features/analytics/`, `metrics.ts` counts every validated submission once by status. `AnalyticsPage.tsx` publishes counts and weekly savings together from the same read. The table uses shared status order, scoped headers and tabular numbers styled in `analytics.css`. A verified empty read shows four zeros. Pending or failed reads show no table.

| Offline check | Result |
| --- | --- |
| `node scripts/test-analytics-metrics.mjs` | 15/15 passed. AN-M01–09 savings regression and AN-M10–15 mixed counts (Idea 1, Testing 1, In use 5, Rejected 1), empty, missing categories, single status, frozen inputs and reconciliation to dataset length. |
| `node scripts/test-analytics-retrieval.mjs` | AN-D01–13 passed 13/13. Retrieval contract unchanged. |
| Temporary headless Chrome fixture with actual routes, synthetic AuthContext and mocked retrieval | 16/16 assertions passed, including Retry focus after two different errors. Covered employee denial, Strict Mode loading and cleanup, empty, Testing only, eligible zero, tiny savings, 320px reflow, mixed results, table headers and caption, overflow, failed read, revalidation cancellation, stale response after retry and loss of access. |
| Lint and production build including TypeScript | Passed with the existing Vite size warning (517.96 kB minified chunk). |

**Product-owner manual verification — 6/6 passed.** All four statuses appeared, counts matched Manager Review, and weekly savings remained correct. Reopening Analytics reflected status changes. Refresh and mobile presentation both worked.

The owner reported that the dashboard screenshot showed **9.25 hours** saved per week across three submissions (Idea 0, Testing 1, In use 2, Rejected 0). Only the two In use submissions contributed to savings.

Manual accessibility checks, real session transitions, production verification and full dashboard accuracy remain pending. Existing snapshot and numeric precision limitations apply. AC09 remains **Not Executed**.

## Phase 07.5 — Weekly hours saved by department

Explicitly invoked `$add-dashboard-metric` after `12d9bbc`. The Analytics page reads the existing shared dataset and calls `getDepartments` with an opt-in exact count. A missing or mismatched count fails the read. All three metrics appear together only after successful validation. `hoursByDepartment` checks every submission mapping, groups by submission department UUID, sums only In use hours and includes zero-saving departments in name order.

| Offline verification | Result |
| --- | --- |
| `node scripts/test-analytics-metrics.mjs` | 25/25 passed. AN-M01–15 regression and AN-M16–25 same-department addition, grouping, exclusions, empty and zero categories, fractions, missing and inconsistent references, overflow, frozen inputs and ordering, and reconciliation. Expected Finance 3 + HR 0 + Sales 4.75 = 7.75 hours. The sub-unit decimal fixture allowed one epsilon per input in each summation order. |
| `node scripts/test-analytics-retrieval.mjs` | AN-D01–13 passed 13/13. |
| Temporary headless Chrome fixture with real routes and department helper, mocked auth, analytics rows and Supabase responses | 17/17 assertions passed. Employee denial, Strict Mode and exact count, delayed response, failed read, truncated list, missing count, unresolved mapping, retry, table semantics, 320px reflow, empty, ineligible, zero, cancellation, stale response and tiny hours, sibling cancellation and access loss. |
| Lint and production build including TypeScript | Passed with the existing Vite size warning (519.54 kB minified chunk). |

**Product-owner manual verification — 7/7 passed.** All five departments appeared. Savings matched Manager Review, departments without eligible submissions showed zero, and the breakdown reconciled to the dashboard total. Reopening Analytics reflected a status change. Refresh and mobile presentation worked. The total savings and status counts remained correct.

The owner observed Finance 7.25 hours, HR 0 hours, IT 0 hours, Marketing 0 hours and Sales 2 hours. These sum to **9.25 hours per week**, matching the displayed total.

Department pagination is unavailable. A capped list triggers an error with Retry. Separate reads do not guarantee a transactional snapshot. JavaScript precision limits remain. Accessibility, real-session lifecycle, shared-helper regression in Registration, Employee CRUD and Manager Review, and production checks remain pending. AC09 remains **Not Executed**.

## Phase 07.6 — Most used AI tools

Explicitly invoked `$add-dashboard-metric` after `ad9fb83`. In `src/features/analytics/`, `metrics.ts` counts each validated submission once across all statuses using the shared tool type. `AnalyticsPage.tsx` publishes the ranking with the other three metrics from the same reads. The caption and note styled in `analytics.css` explain that the counts measure submissions, not usage frequency or unique employees.

| Offline verification | Result |
| --- | --- |
| `node scripts/test-analytics-metrics.mjs` | 35/35 passed. AN-M01–25 regression and AN-M26–35 mixed tools, all statuses, empty and unused categories, single tool, descending counts, alphabetical ties, frozen inputs, reordered inputs and reconciliation with status and submission totals. Expected eight submissions ranked ChatGPT 2, Claude 2, Gemini 2, Copilot 1, Other 1. |
| `node scripts/test-analytics-retrieval.mjs` | AN-D01–13 passed 13/13. No change to retrieval. |
| Temporary headless Chrome fixture with real routes, mocked authorization and synthetic responses | 23/23 assertions passed. Covered tool labels, rankings and ties, previous metrics, 320px and 1280px reflow, empty, ineligible and zero results, loading, department failures, retry, cancellation, stale responses, denial and access loss. |
| Lint and production build including TypeScript | Passed with the existing Vite size warning (520.36 kB minified chunk). |

**Product-owner manual verification — 8/8 passed.**

| ID | Manual check | User-confirmed result |
| --- | --- | --- |
| T01 | All five AI tools appeared. | PASS |
| T02 | Individual counts matched Manager Review. | PASS |
| T03 | The ranking counted submissions across all statuses. | PASS |
| T04 | Counts were descending with alphabetical ties. | PASS |
| T05 | Unused tools displayed zero. | PASS |
| T06 | Tool and status counts both totaled three submissions. | PASS |
| T07 | The three earlier metrics remained correct. | PASS |
| T08 | Refresh and mobile presentation worked. | PASS |

The owner observed ChatGPT 1, Copilot 1, Gemini 1, Claude 0 and Other 0. The dashboard showed **3 submissions** and **9.25 hours saved per week**.

Department pagination remains unavailable. Separate reads lack snapshot isolation, and JavaScript numeric precision limits apply. Accessibility, real-session lifecycle, shared-helper regression and production verification remain pending. AC09 remains **Not Executed**.

## Phase 07.7.2 — Hybrid Analytics Dashboard

Applied the explicitly requested project-local design instructions in separate passes. `$unslop` guided the single forest savings focal point, aligned comparisons and restrained color use. `$impeccable` guided container-aware layout, legibility, accessible labels and recovery states using the local reference workflow. No skill scripts or external design services ran.

`AnalyticsPage.tsx` and `analytics.css` present the existing results in a responsive grid. The decorative SVG uses submission counts as path units with a permanent text legend. Department and tool bars scale independently to their own maximum. Zero values have no fill. The request effect, calculations, authorization and application shell are unchanged.

| Offline verification | Result |
| --- | --- |
| Retrieval and metrics scripts | AN-D01–13 passed 13/13. AN-M01–35 passed 35/35. |
| Temporary headless Chrome fixture on the actual route with mocked identity and reads | Verified Strict Mode loading, delayed response, no partial output, error, Retry focus and recovery, cancellation, stale response, employee denial and access loss. |
| Synthetic data | Checked 3 submissions with 9.25 hours, 1,200 with 1,248.5 hours, donut and bar proportions, empty ring and zero bars, no eligible rows, eligible zero, tiny fractions, long names, large savings and a 125,000 count display stress case. |
| Responsive geometry | No horizontal overflow at 1440, 1366, 1280, 1024, 960, 959, 768, 440, 375 and 320 CSS px. At 1440 the lower panels measured 526px each plus a 24px gap across 1,076px. Both 959 and 960 retained equal columns. Narrow stacked panels used the full content width. |
| Visual inspection | Reviewed desktop, 960px, mobile and high-contrast screenshots. Verified reflow at 200% root text size in a 1280px frame. Cream on forest 6.78:1, burgundy on cream 9.24:1. Numeric equivalents remain available without graphics. |
| Lint, TypeScript and production build | Passed. Vite reported the existing chunk-size warning at 521.67 kB. |

Existing shared-helper, department pagination, snapshot and precision limitations remain. See the desktop acceptance record below for the scope of manual verification.

### Phase 07.7.2 — Lower panel alignment

Applied Unslop spacing and Impeccable layout guidance in separate passes. Removed the start-alignment override, used grid stretch and shared subgrid rows for two-column comparisons, unified bar thickness at 8px and added aligned explanatory footers. Stacked panels size independently.

- Inspected synthetic Chrome screenshots at 1440px, 1366px, 768px and 375px. At 1366×768 the notes are below the fold and reachable by scrolling.
- Measured equal widths and heights, full workspace use, matching heading, subtitle, standard row, bar and footer positions at 1440, 1366, 1280, 1024, 960, 959 and 768px. Verified natural stacking at 440, 375 and 320px. No horizontal overflow observed.
- At 1280px both panels grew from 438px to 506px with long labels and to 640px with nine departments. At 375px the longer list grew independently. Mocked loading, empty, error, retry, cancellation, stale results and authorization checks passed.
- Retrieval 13/13 and metrics 35/35 passed. Lint, TypeScript, production build and whitespace checks passed. Vite retained its chunk warning (521.74 kB). Earlier limitations and pending manual checks still apply. AC09 remains **Not Executed**.

**Product-owner desktop visual review — PASS.** The owner approved Concept C and the alignment refinement. The lower panels have equal widths and heights, use the full available workspace and align headings, subtitles, chart rows and footers. The weekly savings figure leads the visual hierarchy, followed by the status distribution and the two comparisons.

At the 07.7.2 checkpoint, manual mobile and Safari review, accessibility checks including browser zoom and assistive technology, real-session behavior, hosted accuracy and production verification remain pending. AC09 remains **Not Executed**.

## Analytics local acceptance

Phase 07.7.4 covers the four metrics implemented using `$add-dashboard-metric` and the responsive Concept C presentation reviewed with `$unslop` and `$impeccable`.

Offline rerun **48/48 PASS**. `node scripts/test-analytics-retrieval.mjs` passed 13/13 and `node scripts/test-analytics-metrics.mjs` passed 35/35. Lint, TypeScript, production build and Git whitespace checks passed. Vite retained the 521.74 kB chunk warning.

The product owner confirmed **14/14 PASS** on the local application using the [manual checklist](test-cases.md#analytics-release-checks).

| Checks | Verified locally | Result |
| --- | --- | --- |
| FV01–FV04 | Total weekly savings, status counts, department savings and tool counts and ranking | PASS |
| FV05 | Status changes reflected after reopening Analytics | PASS |
| FV06–FV09 | Manager access, direct employee denial, logout protection and refresh with an active manager session | PASS |
| FV10–FV12 | Desktop, mobile without horizontal overflow and Safari rendering | PASS |
| FV13–FV14 | 200% browser zoom and keyboard navigation with visible focus | PASS |

At local acceptance, integration and production verification were pending. AC09 was **Not Executed**. Retrieval spans non-transactional batches, department lookup lacks pagination and JavaScript numeric precision applies. Retain shared department helper regression checks for registration, Employee CRUD and Manager Review, hosted same-user session replacement and comprehensive assistive technology testing.

## Analytics production acceptance

PR #11 merged all seven Phase 07 commits into `main` at `8e8fedf23e72559fe06e5db8eb510bf00546e74b`. The project owner verified actual development use of `$add-dashboard-metric` for weekly savings. The following owner-confirmed production results are separate from the 48 automated and 14 local manual passes.

| Production check | Result |
| --- | --- |
| Netlify published the production deployment | PASS |
| Manager login | PASS |
| Manager opens Analytics | PASS |
| Weekly total, status counts, department savings and AI tool rankings match Manager Review | PASS |
| Dashboard visual presentation | PASS |
| Analytics refresh | PASS |
| Employee access denied | PASS |
| Logout | PASS |

**Phase 07 closed with 8/8 production checks passed. AC09 passed on the current hosted dataset.** Repeat AC09 in a private production window after Phase 09 sample data preparation. The browser mode for this run was not reported.

Phase 08 retains the outstanding checks above. Generic retrieval errors, focus returning to the heading after authorized Manager Review revalidation and the Vite bundle-size warning remain accepted limitations.

## Phase 08.2B.1 — Security regression preflight

### Operator-confirmed hosted configuration

The operator inspected Supabase configuration and read-only SQL results. These counts cover configuration checks only.

| Database check | Result |
| --- | --- |
| RLS enabled on application tables | 3/3 PASS |
| RLS policies | 6/6 PASS |
| Table privileges | 24/24 PASS |
| Column privileges | 72/72 PASS |
| Security function configuration | 4/4 PASS |
| Hosted function definitions | 4/4 reviewed successfully |
| Triggers | 3/3 enabled with correct definitions |
| Database constraints | 16/16 PASS |
| Column definitions | 18/18 PASS |
| Seeded departments | 5/5 PASS |

The migration history table was absent, consistent with manual SQL Editor execution. Full comparison with repository migration sources remains pending.

- **Auth** — Email signup enabled, email confirmation disabled and production Site URL correct.
- **Sessions** — Single-session enforcement, session timebox and inactivity timeout disabled. Access tokens expire after 3,600 seconds. Refresh token reuse protection enabled with a 10-second reuse interval. A second login alone does not establish replacement of an existing session.
- **Data API** — Enabled with a 1,000-row limit. Only `public` and `graphql_public` exposed. The `private` schema and all four private functions were excluded from direct exposure. Automatic table exposure disabled. Custom SQL grants explain the Dashboard table exposure warnings.

### Local configuration and script readiness

The operator confirmed that the local Supabase URL matched the intended project, the publishable key prefix was present and the secret key prefix was absent. Production secret exposure verification remains pending.

PF-01 was corrected in `scripts/test-employee-security.mjs` to preserve the original authorization failure and report secondary verification failures separately. Local syntax, lint and whitespace checks passed. Runtime behavior was unverified at preflight.

### Controlled identities and execution status

| Assignment | Synthetic profile label | Verified stored role |
| --- | --- | --- |
| Employee A | QA Test Employee | employee |
| Employee B | Test 4 | employee |
| Manager | QA Test Manager | manager |
| Backup employee | Emloyee3 | employee |

The operator verified distinct identities and stored roles. Runtime authentication was pending at preflight.

**Hosted security regression — NOT EXECUTED at preflight.** Scheduled Supabase maintenance was active. See the subsequent execution below.

## Phase 08.2B.3 — Targeted hosted security regression

**15 December 2026 · Hosted Supabase · Operator-confirmed.** Both suites ran after scheduled maintenance ended at 16:15 local time (Europe/Skopje).

| Final execution | Result | Failed | Inconclusive | Fixtures removed |
| --- | --- | --- | --- | --- |
| Employee and anonymous security | 21/21 PASS | 0 | 0 | 1/1 |
| Manager security (MR-SEC-01–08) and concurrency (MR-CONC-01) | 8/8 PASS and 1/1 PASS | 0 | 0 | 3/3 |
| Combined | **30/30 PASS** | **0** | **0** | **4/4** |

### Employee and anonymous access

Command `node --env-file=.env.local scripts/test-employee-security.mjs`

Three earlier attempts stopped at Employee A identity verification with **INCONCLUSIVE** results. The cause was not established. Both employees authenticated successfully in the final run. The totals above exclude the interrupted attempts.

- Anonymous and authenticated department reads passed. Employee creation with default review fields, owner reads and legitimate editing passed.
- Peer reads, updates and deletes returned zero rows under RLS. Spoofed ownership, restricted review fields on INSERT and UPDATE, ownership transfer and direct profile role escalation were rejected.
- Anonymous protected reads and tested mutations were rejected. Expected explicit rejection codes included `P0001` and `42501`. Persisted-state checks passed. The single synthetic fixture was removed with no cleanup uncertainty reported.

### Manager review and optimistic concurrency

Command `node --env-file=.env.local scripts/test-manager-review-security.mjs`

- MR-SEC-01–08 passed, including peer submission and author visibility, persisted reviews and manager self-review. Peer business-field changes and employee review-field changes returned `P0001`. Ownership changes returned `42501`, peer deletion affected zero rows and unsupported status returned `23514`.
- MR-CONC-01 passed. The stale review affected zero rows and the newer employee edit remained intact. All three synthetic fixtures were removed.

No application security defect was confirmed in these runs. These results are separate from historical suites and do not complete the Academy checklist. The PF-01 double-failure path was not reported as exercised.

## Phase 08.2C — Registration security and consolidated evidence

**15 December 2026 · Hosted Supabase · Operator-confirmed.** The focused registration run used a new synthetic identity. All three isolated sessions signed out successfully.

| ID | Verification | Result |
| --- | --- | --- |
| SEC11-A | Signup with valid metadata and a conflicting manager role claim | PASS |
| SEC11-B | Exactly one profile matched the authenticated identity | PASS |
| SEC11-C | The stored role was employee | PASS |
| SEC11-D | An independently confirmed peer submission was hidden | PASS |
| SEC11-E | An independently confirmed manager profile was hidden | PASS |
| SEC11-F | Manual Auth deletion and cascade profile cleanup | PASS |

Before deletion the operator verified the exact synthetic profile, its employee role and zero associated use cases. After deletion an administrative read-only SQL check scoped to that identity returned `auth_user_count = 0`, `profile_count = 0` and `use_case_count = 0`. SEC11-F is cleanup evidence, excluded from runtime totals.

**Final Phase 08 runtime checks — 35/35 PASS.** Employee and anonymous security 21/21, manager security 8/8, optimistic concurrency 1/1 and registration security 5/5. All four synthetic use cases and the dedicated registration account were removed. No application security defects were confirmed. Historical suites and the three earlier inconclusive authentication attempts remain separate. This does not complete final Academy acceptance.

### Local security review and remaining evidence

The five migrations agree with the recorded preflight inventory and tested behavior. The missing migration history table is consistent with manual SQL Editor execution. The initial summary lacked the definitions later compared in Phase 08.2D.

A focused local pattern scan covered tracked files, the employee regression utility, 51 reachable commits and 305 distinct Git blobs, and 14 existing build files. No privileged Supabase key, service-role JWT or hardcoded password was identified. The local client bundle contained a public publishable key. Only the blank `.env.example` template was tracked. This inspection does not verify the deployed bundle or Netlify configuration.

## Phase 08.2D — Hosted indexes and production security review

**15 December 2026 · Operator-confirmed.** PR #11 remained the live Netlify deployment. The remaining credit balance was 180 at inspection.

### Hosted migration comparison

All three reported public indexes match `supabase/migrations/20261212224023_create_application_schema.sql` lines 45–47.

| Public index | Table | Hosted definition | Result |
| --- | --- | --- | --- |
| `profiles_department_id_idx` | `profiles` | btree (department_id) | PASS |
| `use_cases_department_id_idx` | `use_cases` | btree (department_id) | PASS |
| `use_cases_user_created_at_idx` | `use_cases` | btree (user_id, created_at DESC) | PASS |

The comparison used the operator’s saved production SQL results from 15 December 2026. Each result below covers the supplied definitions and effective permissions.

| Repository migration | Hosted evidence and comparison | Result |
| --- | --- | --- |
| `20261212224023_create_application_schema.sql` | Q1, Q8–9, Q13. All three tables owned by postgres with RLS enabled and unforced. All 18 column types, defaults and nullability settings, 16 constraints and three indexes match. Auth deletion cascades to profiles, the other three foreign keys restrict deletion, and weekly hours must be finite and non-negative. | PASS |
| `20261212224246_seed_departments.sql` | Q10. Finance, HR, IT, Marketing and Sales each occur once. | PASS |
| `20261212224609_create_security_functions.sql` | Q5–6. All four bodies match. All have postgres ownership and empty search paths. Profile creation forces employee and manager lookup uses the stored role. Both use definer rights. Manager lookup is stable with row security off. The field guard and timestamp function use invoker rights. | PASS |
| `20261212225131_create_application_triggers.sql` | Q7. Three enabled row triggers match their tables, events, timing and functions. Profile creation follows Auth insertion. The use-case guard precedes timestamp assignment on update. | PASS |
| `20261212225739_configure_access_policies.sql` | Q2–5. Six permissive policy predicates and role scopes match, including both UPDATE conditions and owner-only DELETE. All 24 table and 72 column privilege flags match. Anonymous execution is denied on all four functions. Only `is_manager` allows authenticated execution. | PASS |

PostgreSQL aliases, casts, array forms of membership checks, implicit invoker rights and default btree syntax preserve the intended semantics. Q11 found no migration history table, consistent with manual SQL Editor execution.

**Scope limits.** The policy export omitted separate table and command columns, so those bindings rely on the policy descriptions and runtime evidence. The supplied rows do not independently establish all schema ACLs, other roles’ privileges, unrelated objects or historical execution order. This is a semantic comparison of the inspected objects, not a byte-level or exhaustive database comparison.

### SEC17 — Targeted production exposure review

Netlify listed only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as application variables. The operator confirmed the intended project URL and a public publishable key. No additional privileged credential or test password variables were listed.

| Chrome Incognito DevTools global search | Loaded production sources |
| --- | --- |
| `sb_secret_` | Key-type validation reference only |
| `service_role` | No matches reported |
| `SUPABASE_SERVICE_ROLE_KEY` | No matches reported |
| `BEGIN PRIVATE KEY` | No matches reported |
| `sb_publishable_` | Expected public key and validation references |

No privileged credential exposure was detected within the inspected sources. This targeted pattern search cannot exclude secrets in unloaded assets, encoded values or unrecognized formats.

### Phase 08.2 closure

**Closed within the planned security scope.** No material discrepancy or confirmed application security defect was found. The 35/35 hosted runtime passes, 4/4 submission removals, separate SEC11-F account and profile cleanup, and targeted local and production SEC17 reviews support closure. The three earlier inconclusive identity attempts remain recorded separately.

Phase 08.3 authentication and session regression is next. Functional and accessibility regression remain separate Phase 08 work. Phase 09 retains final Academy acceptance including AC09 against the final sample data.

## Phase 08.3A — Production route and account regression

**15 December 2026 · Operator-confirmed hosted runtime PASS, 32/32.** The step ranges group individual observations. They do not add new formal test IDs.

| Steps | Scope | Existing references | Production result |
| --- | --- | --- | --- |
| A01–A03 | Signed-out entry, public and protected routes | ROUTE-M01, ROUTE-M09 | 7/7 PASS |
| A04–A09 | Employee login, refresh, permissions and logout | AUTH-M01, AUTH-M06, ROUTE-M02, ROUTE-M04, ROUTE-M09 | 8/8 PASS |
| A10–A16 | Manager login, owner list, Review, Analytics, history and logout | ROUTE-M03, ROUTE-M04, ROUTE-M09, FV06–FV09 | 9/9 PASS |
| A17–A20 | Direct access after logout and switching back to employee | ROUTE-M01, ROUTE-M02, ROUTE-M04, AUTH-M06 | 8/8 PASS |

The operator confirmed that browser history after the manager-to-employee switch did not restore unauthorized content. No authentication defect was reported. This run covers the planned direct-entry and refresh workflow for /login, /register, /use-cases, /manager/review and /manager/analytics. It does not establish throttled duplicate actions, every possible logout origin or same-user session replacement.

## Phase 08.3–08.4 — Focused local regression

**15 December 2026 · Local headless Chrome with offline simulation.** A temporary Vite fixture outside the repository rendered the real React routes, provider, guards, forms, data access and styles. An in-memory Supabase substitute supplied synthetic sessions, delayed responses and records. Browser connections to hosted services were blocked. Results below are assertion counts from the final runs. They overlap formal test cases and exclude setup retries.

| Run | Evidence | Result |
| --- | --- | --- |
| Authentication and lifecycle | AUTH-M02–04, AUTH-M06–07, ROUTE-M05, LIFE-M03, CRUD-SESSION-01, MR-R06. Login validation and focus, duplicate suppression, network and rate-limit errors, retry, failed logout, profile failures and recovery, delayed keyboard sign-out, late responses, draft isolation, replacement, manager gating, demotion and expired-session input. | Local browser PASS 32/32 |
| Functional and accessibility | AUTH-M08, CRUD-UI-01, TC-CRUD-015, UC-MR-001, AC03–AC09. Form validation, department failure and retry across all four consumers, zero and fractional hours, owner scoping, read-only retry after save, delete confirmation and focus, combined filters, review payload and feedback, dashboard recovery, layout and accessible names. | Local browser PASS 76/76 |
| Additional transitions | AUTH-M08, LIFE-S03–04, LIFE-S09–11, LIFE-S14, CRUD-SESSION-01, MR-CONC-01 and AC09. Signup messages with and without session, pending owner read across logout, shared draft through renewal, identical event replay, failed background verification, review retry, logout clearing filters and draft, stale review, no eligible submissions, zero savings and unsupported role. | Local browser PASS 17/17 |

- **Offline simulation PASS.** Same-user replacement used a new synthetic session identifier without an intervening logout. The editor disappeared and did not return after authorization. A separate logout and login cleared the unsaved review. Simulated token rotation retained the authorized draft while withholding manager navigation and manager content. Obsolete profile, owner and Analytics responses did not restore protected content.
- **Accessibility scope.** Login, registration, owner list, create form, review list, review editor and Analytics were checked at 320, 375, 768, 960 and 1440 CSS pixels. Checks covered page overflow, form labels and description references where present. Chrome accessibility-tree checks sampled nonempty control names at desktop width. Keyboard checks included Tab focus, Enter on delayed recovery, Escape and mobile menu focus restoration. At 320px the review table scrolls internally and Tab brought the Review action into view.
- **Harness corrections.** Initial attempts were inconclusive where a synthetic key event failed to activate Enter, a viewport check incorrectly included offscreen cells inside the scrollable table, or a selector matched a recovery heading instead of a draft input. Corrected checks passed without application changes. No confirmed application FAIL in these runs.
- **Technical PASS.** Node retrieval 13/13 and metrics 35/35, Oxlint, TypeScript project build, production build and Git whitespace checks. The existing Vite warning remains (521.74 kB JavaScript chunk).
- **Historical evidence reused.** Phase 04 CRUD acceptance, Phase 05 hosted review and concurrency, Phase 07 dashboard accuracy, Safari and 200% zoom, Phase 08.2 security and cleanup. No hosted mutation suite was repeated.

### Remaining evidence

- **LIFE-M02 PARTIAL.** Natural hosted renewal and manager gating at renewal remain unobserved. The five-minute profile check is separate.
- **MR-R06 PARTIAL.** Hosted replacement within an active session is NOT RUN. Independent logins and logout-mediated switching cannot establish this behavior. Single-session enforcement is disabled.
- **PARTIAL browser coverage.** Real network failure handling, pending reads during hosted account switches, password-manager behavior, CRUD Safari fallback and comprehensive assistive technology remain outside the new evidence. No dedicated accessibility scanner was installed. Phase 09 retains the complete private-window Academy checklist and final dataset accuracy check.

## Phase 08.6 — Scoped QA closure

**15 December 2026 · Phase 08 complete within the accepted release scope.** Phase 08.5 defect resolution was not required. No confirmed application defect required correction in this regression. Earlier fixed defects and historical suites remain recorded separately.

| Evidence | Accepted result |
| --- | --- |
| Hosted Supabase runtime | 35/35 PASS. Four of four synthetic submissions removed. SEC11-F account and profile cleanup passed separately. |
| Saved production SQL and targeted SEC17 inspection | 5/5 migrations semantically consistent within inspected scope. No privileged credential detected within the local and production inspection limits. |
| Operator-confirmed production authentication and routing | 32/32 PASS including account switching, history and ROUTE-M09. |
| Local headless Chrome with simulated Auth and data | 125/125 PASS (32 + 76 + 17). |
| Offline Node analytics | 48/48 PASS (13 retrieval + 35 aggregation). |
| Recorded technical checks | Oxlint, TypeScript, production build and Git whitespace PASS. |

The 173/173 automated assertions comprise local Chrome and offline Node only. Overlapping assertions are not independent Academy criteria. Earlier inconclusive identity attempts and harness corrections remain in the execution history.

**Accepted limitations.** LIFE-M02 remains PARTIAL. MR-R06 passed with simulated replacement only. CRUD-SESSION-01 passed in local Chrome, with the hosted delayed-request scenario unverified. Comprehensive Safari CRUD, screen-reader and password-manager testing remain outstanding. Accessibility is partially verified, with no WCAG conformance claim. The existing Vite chunk warning is non-blocking. Earlier limits on batch consistency, department pagination, numeric precision, generic errors, focus restoration and other [recorded findings](bug-reports.md) remain accepted.

**Reusable hosted regression.** `scripts/test-employee-security.mjs` requires an authorized hosted target, public publishable key and two controlled employees. It makes real writes after explicit confirmation. Use an interactive terminal with hidden input, verify cleanup and reconcile uncertain results before retrying. Never run against grading accounts.

**Phase 09 pending.** Verify the final synthetic dataset, dedicated demo access, published revision and all eleven Academy criteria in a private production window. Repeat AC09 against the final data. This closure does not establish final submission acceptance.

## Phase 09 — Submission preparation

15 December 2026 · Task 1 · Local changes pending review.

- Live origin/main and local main matched PR #12 merge `e8c4dad4111c1ddf6c776928f59f9bc929dd3aab`, including `6c8f821` and `a3a5b6f`. Netlify site metadata reported this exact published production commit on main, state ready. GitHub API reported a public repository. Public metadata did not confirm current build settings or credits.
- Local PASS — `npm run lint`, `node_modules/.bin/tsc -b`, `npm run build` and `git diff --check`. Existing chunk warning retained. Built SPA redirect matches source.
- Offline headless Chrome PASS — 19 assertions using the temporary Phase 08 harness with mocked Supabase and synthetic Vite settings. Absent pair (5), email with whitespace-only password (5), both values configured (9). Checked labeled blank inputs, pair visibility, required errors and initial focus, Tab to password and keyboard activation of signup. Complete configuration also fit long values at 1280, 768, 375 and 320 CSS pixels. No live credential test or comprehensive accessibility claim.
- NOT RUN — hosted inventory, demo provisioning, dedicated manager authentication, final deployment, AC01–AC11 and cleanup. No approved inventory session available. Use the [read-only inventory and release instructions](../../README.md#academy-demo-release). Record final results against the published SHA and repeat AC09 after dataset changes.
- [Phase 08 evidence and accepted limitations](#phase-086--scoped-qa-closure) remain historical. No security suite rerun.

## Phase 09 — Task 2 provisioning readiness

- **Owner-confirmed hosted inventory** supersedes the Task 1 inventory gap. Eight profiles, no dedicated demo manager. Three commented cases across three departments. Meeting summaries (Testing, Marketing, ChatGPT, 2), Customer support automation (In use, Sales, Copilot, 2) and Automated monthly reports (In use, Finance, Gemini, 7.25). Weekly savings 9.25 hours. Owner reviewed problems and comments. Three personal labels required anonymization at that point.
- **Local only** — lint, TypeScript, production build and whitespace passed. Existing bundle warning retained. Task 1 Login code unchanged since the 19 offline checks. In-memory SQLite exercised the SQL fixture values and matching predicate with seven dataset assertions and four match assertions including incorrect author, changed status and missing comment. This does not validate PostgreSQL execution, Auth claims or hosted RLS.
- **Pending at preparation time** — [transaction and expected dashboard values](../../README.md#hosted-demo-dataset), independent post-commit inventory, access review, demo manager creation and promotion, real credentials, final deployment and all eleven checks. Keep prior limitations. No hosted writes or new production acceptance results.

## Phase 09 — Hosted provisioning and manager access

Owner-reported hosted results supersede the earlier preparation gaps. No hosted checks were repeated during documentation review.

| Evidence | Confirmed outcome |
| --- | --- |
| Provisioning SQL | 12 cases, five represented departments, 15.25 weekly hours in use, 11 comments and three anonymized profiles. |
| Production | Dedicated Academy Demo Manager registered through the app and promoted manually. Sign-in succeeded. Manager role, Manager Review and Analytics navigation visible. |
| Public client, dedicated manager | PASS profiles 9, PASS use_cases 12, PASS departments 5. Each exact visible count matched the returned length. Every row had precisely the expected column names. The profile-name list matched the expected nine including all three aliases. |

The inspected verifier checked the operator-supplied project reference, publishable key format, fresh login, Auth user ID and email, and exactly one matching manager profile. It found neither of the two original name strings nor an @ character in serialized responses. It attempted local sign-out in cleanup. The three PASS lines do not independently confirm sign-out, every field value, absence of all personal data, denial of peer Auth metadata, or other API paths.

Repository migrations define three application tables and no application views. Only private.is_manager is granted to authenticated among the four private functions. It returns a boolean for the caller. Phase 08 recorded public and graphql_public exposure.

## Phase 09 — Release readiness

| Scope | Evidence |
| --- | --- |
| Hosted Auth | The existing demo account moved to a neutral address. Old-address login returned `invalid_credentials`. Updating only the stale email metadata preserved the UUID, password, profile and manager role. A fresh login, session user, getUser response and decoded JWT payload contained no previous address. Previously issued tokens may retain old claims until expiry. |
| Hosted Data API after cleanup | PASS profiles 9, use_cases 12 and departments 5. No session cleanup warning. |
| Owner-reviewed hosted catalog | The only returned functions were `auth.email()`, `auth.jwt()`, `auth.role()`, `auth.uid()`, `graphql_public.graphql()` and `private.is_manager()`. Only public.departments, public.profiles and public.use_cases were returned as relations, all with RLS enabled. No unexpected objects within the inspected scope. This inventory does not establish direct HTTP exposure of every function or exhaustive privacy coverage. |
| Owner local browser with hosted data | PASS neutral credential display, demo manager login, Analytics access and all four metrics. The 12 submissions yielded 15.25 weekly hours. |
| Owner Netlify configuration | Both public demo variables added without secret flags. Existing Supabase variables preserved. 165 credits reported. No manual deployment. PR #12 remained live at configuration time. |

Local Analytics matched these pre-acceptance values.

- Status counts — Idea 1, Testing 4, In use 6, Rejected 1.
- Weekly hours — Finance 9.75, HR 0, IT 1.5, Marketing 0.75, Sales 3.25.
- Tool submissions — ChatGPT 3, Copilot 3, Gemini 3, Claude 2, Other 1.

**At pre-release review** the next steps were to verify the merged SHA and run [AC01–AC11](../../PROJECT_ROADMAP.md#requirements-traceability-matrix) in isolated contexts. Recalculate AC09 with any grader changes and after approved cleanup. Keep the [Phase 08 limitations](#phase-086--scoped-qa-closure) in force.

## Phase 09 — Automated production acceptance

15 December 2026 · [PR #13](https://github.com/Penilen/ai-use-case-tracker/pull/13) merged. Netlify published deployment metadata showed ready, production, main and `23dd7519755c80ace17b8e709b900f61cdefc6ce`, matching local and remote main. All four feature commits are ancestors.

**11/11 automated PASS** on the [live application](https://ai-use-case-tracker-5wlj.netlify.app/). Two isolated headless Chrome contexts used the deployed UI and real Supabase sessions. The Phase 08 browser harness was adapted for production without mocks. A preliminary manager navigation assertion stopped before signup. A boolean DOM assertion resolved the harness issue. The complete run reported zero browser errors. See the [criterion matrix](../../PROJECT_ROADMAP.md#requirements-traceability-matrix) for individual outcomes.

- AC01–02 — Login loaded over HTTPS. One synthetic employee registered with an immediate session, signed out and logged back in. Auth settings returned signup enabled and automatic email confirmation.
- AC03–05 — A known peer ID was readable by the manager and returned zero rows to the employee. The employee initially saw no cases and then only their new Marketing / Other case, Idea, no comment. A fresh read verified the hours edit from 1.25 to 1.75.
- AC06–08 — The manager used the public Login pair. All 13 displayed titles matched the complete read. Idea, Marketing and combined filters each matched independent subsets. A fresh read confirmed only the temporary case gained In use status, the intended comment and a new timestamp. Employee reload and a separate read confirmed feedback.
- AC09 — Exact counts and complete ordered manager reads supplied the independent calculation. Totals used integer hundredths on this dataset. Only In use contributed savings by submission department. Status and tool counts covered all rows with alphabetical tool ties. All rendered values and ranks matched at each checkpoint.

| Checkpoint | Cases | Weekly hours | Idea / Testing / In use / Rejected | Finance / HR / IT / Marketing / Sales | ChatGPT / Copilot / Gemini / Claude / Other |
| --- | ---: | ---: | --- | --- | --- |
| Before | 12 | 15.25 | 1 / 4 / 6 / 1 | 9.75 / 0 / 1.5 / 0.75 / 3.25 | 3 / 3 / 3 / 2 / 1 |
| Reviewed | 13 | 17 | 1 / 4 / 7 / 1 | 9.75 / 0 / 1.5 / 2.5 / 3.25 | 3 / 3 / 3 / 2 / 2 |
| After deletion | 12 | 15.25 | 1 / 4 / 6 / 1 | 9.75 / 0 / 1.5 / 0.75 / 3.25 | 3 / 3 / 3 / 2 / 1 |

- AC10–11 — Direct entry and reload returned HTTP 200 on /login, /register, /use-cases, /manager/review and /manager/analytics with the expected content. Footer href matched the public repository, which returned HTTP 200 anonymously.
- Cleanup — After feedback and intermediate reconciliation, the owner session deleted the single temporary case. Employee read returned zero cases. All columns of all 12 original rows matched the initial snapshot. Both sessions signed out. The synthetic Auth account and profile remain pending separate removal approval. No demo accounts were removed.

Current public metadata did not expose the Supabase Site URL or private Netlify variable and build settings. Prior owner configuration evidence and successful runtime behavior remain distinct from a current dashboard inspection. Preserve the Phase 08 limitations and older token caveat. Owner verification followed in the closure record below.

## Phase 09 — Owner acceptance and release closure

The owner confirmed **24/24 private-browser steps passed** on the live PR #13 application. These steps covered [AC01–AC11](../../PROJECT_ROADMAP.md#requirements-traceability-matrix) and complement the 11 automated passes. No production defects were confirmed.

- HTTPS Login, signup, authentication and logout passed. The employee created an Idea, edited it, saw only their own cases and deleted the temporary case after review.
- The dedicated public manager saw the new submission, filtered by status and department and saved a status and comment. The employee saw both changes. Route refresh and the GitHub footer passed.
- All four Analytics metrics reconciled independently. The final dataset returned to 12 submissions across five departments and 15.25 weekly hours.

### Final configuration evidence

The owner confirmed the active Supabase project uses `https://ai-use-case-tracker-5wlj.netlify.app` as Site URL. Registration and email authentication are enabled. Email confirmation and anonymous sign-ins are disabled.

Netlify builds are enabled with Node.js 24.x LTS, `npm run build`, `dist` and all four required variables configured. The owner observed 149 remaining credits and PR #13 live. Published deployment metadata established main as the source of `23dd7519755c80ace17b8e709b900f61cdefc6ce`. The final dashboard screenshots did not independently establish the production branch setting.

### Remaining actions

A read-only manager inventory matched the nine original profiles and found two additional employee profiles, each owning zero submissions. No account was deleted. Optional cleanup requires the owner to confirm both exact Auth identities, then a fresh ownership check before any removal. Preserve the demo manager and all original data.

The [Phase 08 limitations](#phase-086--scoped-qa-closure) and prior-token caveat remain in effect. The owner’s suggestion to add sequential row numbering to the Manager Review use-case list is an optional usability enhancement. It does not affect acceptance.

Mandatory development, testing and deployment are complete. Academy submission remains pending owner confirmation. Submit only the live URL and keep Supabase active through grading.
