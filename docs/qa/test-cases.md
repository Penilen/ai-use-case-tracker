# Authentication and Employee CRUD test cases

## Task 02.3 · Registration

Registration cases reference [UC-AUTH-001](use-cases.md). Numbers in **Step** refer to its main flow. P0 covers account integrity and core registration. P1 covers input, recovery and usability.

**Sources** — Academy Project Spec (7 December 2026), Roles, Authentication, Data model and Security. See [account requirements](../../PRODUCT.md#operating-context), [security rules](../../AGENTS.md#security-rules) and [form and accessibility guidance](../../DESIGN.md#components).

**Base data** — Use fictional Alex Example, `alex@example.test`, Finance and matching temporary passwords. For hosted tests only, substitute an approved unused test alias and a password meeting the current project policy. Never record passwords, tokens, real addresses or raw request bodies. Each row overrides only the specified data.

## Simulated · S

Use local validation or form handlers with mocked Supabase responses and the base data. No network or real accounts. These are one-off checks, not an installed suite.

| ID | Step | Priority | Preconditions and data | Steps | Expected result |
| --- | --- | --- | --- | --- | --- |
| REG-S01 | 3 | P1 | All five fields empty | Run validation | All five fields have errors. |
| REG-S02 | 3 | P1 | Name contains only spaces | Validate | Name rejected. |
| REG-S03 | 3 | P1 | Email `bad` then `bad@` | Validate each | Both rejected. |
| REG-S04 | 3 | P0 | ID absent from loaded list | Validate | Department rejected. |
| REG-S05 | 3 | P1 | Confirmation differs by whitespace | Validate | Mismatch reported. |
| REG-S06 | 3–4 | P1 | Matching passwords with surrounding spaces | Validate and inspect mock arguments | Password preserved exactly. |
| REG-S07 | 1 | P1 | Department request returns error | Render form | Failure message shown. |
| REG-S08 | 1 | P1 | Empty department list | Render form | Empty message shown. |
| REG-S09 | 1 | P0 | Finance row returned | Render form | Finance appears in markup. |
| REG-S10 | 3 | P0 | Blank name, other fields valid | Submit | Name error and zero signup calls. |
| REG-S11 | 3 | P0 | Signup pending | Submit twice before resolution | One call and busy feedback. |
| REG-S12 | 4 | P0 | Padded name and email | Inspect mocked signup arguments | Trimmed email and name. Metadata contains only full_name and department_id. No role or confirmation sent. |
| REG-S13 | 4 | P1 | Auth returns weak_password | Submit | Password-specific guidance appears. |
| REG-S14 | 4 | P1 | Previous weak_password response | Resubmit with a mocked success | Form accepts retry. |
| REG-S15 | 6 | P0 | User and session returned | Resolve signup | Form reports creation and session check. |
| REG-S16 | 6 | P0 | User returned without session | Resolve signup | Email confirmation instructions appear. |
| REG-S17 | 2 | P1 | Two distinct synthetic values | Toggle each field twice with overlapping visible states | Only the target changes. Both nodes, values and new-password hints persist. |
| REG-S18 | 2 | P1 | Simulated form with mocked signup | Inspect each toggle and invoke its click handler | Native non-submit buttons, distinct action names and matching controls. Zero signup calls. |

### Password policy · Local simulations

Use the [configured policy](../../README.md#registration-password-policy) and valid base fields with matching confirmation. Generate synthetic values locally. Omit only the specified requirement in each negative case.

| ID | Step | Priority | Preconditions and data | Steps | Expected result |
| --- | --- | --- | --- | --- | --- |
| REG-S19 | 3 | P0 | Seven characters, all required groups | Submit | Length unmet, no signup. |
| REG-S20 | 3 | P0 | Eight characters, all required groups | Validate | All five rules pass. |
| REG-S21 | 3 | P0 | Eight characters without lowercase | Submit | Lowercase unmet, no signup. |
| REG-S22 | 3 | P0 | Eight characters without uppercase | Submit | Uppercase unmet, no signup. |
| REG-S23 | 3 | P0 | Eight characters without a digit | Submit | Digit unmet, no signup. |
| REG-S24 | 3 | P0 | Eight characters without a symbol | Submit and check symbol set separately | No signup. Only the 32 documented punctuation marks satisfy the symbol rule. |
| REG-S25 | 3 | P1 | More than eight characters with all groups | Validate | All rules pass. |
| REG-S26 | 2–3 | P1 | Empty password | Simulate typing, replacing and clearing text | Each indicator tracks its rule in both directions. |

## Hosted checks · H

H01 is read-only. H02 is a separate owner-controlled integration test for a test environment with the configured policy. Never run it against real accounts or with a privileged key. An unexpected acceptance could create a test account.

| ID | Step | Priority | Preconditions and data | Steps | Expected result |
| --- | --- | --- | --- | --- | --- |
| REG-H01 | 1 | P0 | Anonymous public client, seeded project | Read department IDs and names ordered by name | HTTP 200 with Finance, HR, IT, Marketing and Sales. |
| REG-H02 | 4 | P0 | Public Auth client, unused synthetic test alias, valid profile metadata | Bypass the UI and call Auth signup separately for each invalid S19 and S21–S24 category | Auth rejects each with weak_password and creates no user, profile or session. Rate limits and transport failures are inconclusive. |

## Manual browser · M

Start signed out at `/register` in a private window unless continuing a case. Only the owner performs hosted submissions. Reuse M04 for M05–M07. Use separate approved aliases for independent attempts. Leave hosted settings unchanged.

| ID | Step | Priority | Preconditions and data | Steps | Expected result |
| --- | --- | --- | --- | --- | --- |
| REG-M01 | 1 | P0 | Anonymous access, seeded departments | Reload with slow network, open dropdown | Loading announced, submission disabled until ready, five H01 options in order. |
| REG-M02 | 1 | P1 | Block department request locally | Open form, type name, restore network, choose Reload departments | Error and blocked submission, then populated list and name retained. |
| REG-M03 | 3 | P1 | Departments loaded | Submit empty, then try spaces for name, malformed email and mismatched confirmation | Relevant errors, first invalid field focused, no signup request. |
| REG-M04 | 2–6 | P0 | New alias, padded name, confirmation disabled | Fill form, activate Create account twice quickly, observe request count | One signup, busy feedback, then My Use Cases only after profile readiness. |
| REG-M05 | 5 | P0 | M04, owner has Dashboard access | Compare Auth ID with profiles and inspect name and department | Exactly one matching profile, trimmed name and correct department UUID. |
| REG-M06 | 2, 5 | P0 | M04, Dashboard access | Check form controls and stored role | No role chooser. Profile role is employee. |
| REG-M07 | 6 | P0 | M04 session still active | Refresh in the same tab | Same account remains signed in, profile ready, no repeat signup. |
| REG-M08 | 4 | P0 | Existing approved alias, fresh private session, confirmation disabled | Submit valid details with existing email | No new user, profile or session. Existing profile unchanged. Show the generic [UX-AUTH-002 message](bug-reports.md#ux-auth-002--clarify-registration-recovery). |
| REG-M09 | 3–4 | P1 | Owner-approved test alias and disposable passwords | Try seven then eight characters with all groups and matching confirmation | Seven blocked locally. Eight passes local checks and reaches Auth for enforcement. |
| REG-M10 | 1–4 | P1 | Keyboard and screen reader | Tab through fields, submit invalid data, correct errors | Logical order, visible focus, labels and associated errors announced, no color-only cues. |
| REG-M11 | 1–3 | P1 | 320, 375 and 1280 CSS px widths | Inspect default and error states | No clipping or horizontal page scroll. Passwords stack on mobile and align on desktop. |

### Safari inspection · Product owner

Use Safari on macOS with the local Vite registration page. No submission is required. See [findings](bug-reports.md). The visual review records a design decision separately from functional outcomes.

| ID | Step | Priority | Preconditions and data | Steps | Expected result |
| --- | --- | --- | --- | --- | --- |
| REG-M12 | 1–2 | Medium | Departments loaded | Select Finance manually and compare the closed select with text and password fields | Consistent height and alignment with native select accessibility preserved. |
| REG-M13 | 1 | Low | Localhost port 5173, console open | Reload the page and inspect the favicon request | Favicon loads without a missing-resource error. |
| REG-M14 | 1 | — | Approved DESIGN.md available | Review the page against Burgundy Forest Editorial with the product owner | Owner assesses whether the page clearly expresses the approved identity. |
| REG-M15 | 2 | P1 | Safari, two distinct synthetic values | Tab to each Show button. Use Space and Enter to reveal and hide each field. | Initially masked. Visible focus stays on each button. The correct field and action are announced. No submission or validation. |
| REG-M16 | 2 | P1 | Browser password manager enabled with disposable test data | Autofill both fields, reveal each independently, hide again and check at 320px and desktop widths | Values persist, no overlap with autofill controls, no submission or signup request. |
| REG-M17 | 2–3 | P1 | Safari with screen reader, blank form | Type, paste, remove a symbol and clear Password | All five states update. Check marks and circles distinguish states without color. Descriptions communicate met and required rules. |
| REG-M18 | 2 | P1 | Matching autofilled values | Toggle each field by keyboard and edit confirmation only | Values, checklist and autofill remain intact. No toggle submits the form. Confirmation changes do not alter the checklist. |

Password paste is intentionally allowed. Repeat the M09 boundary check with the S21–S25 variations and observe the M17 indicators. These are substeps of existing cases.

## Future automated · A

Planned integration tests only. Use isolated fixtures, never the hosted project.

| ID | Step | Priority | Preconditions and data | Steps | Expected result |
| --- | --- | --- | --- | --- | --- |
| REG-A01 | 5 | P0 | Isolated Auth and trigger, valid base metadata | Include a manager claim during signup | Database still assigns employee. |
| REG-A02 | 5 | P0 | Isolated Auth and trigger | Submit a nonexistent department UUID | Trigger rejects registration. No orphan user or profile. |
| REG-A03 | 6 | P0 | Mock session and failed profile fetch | Complete signup, then simulate refresh with valid profile | No premature readiness or privileges. Recovery succeeds. |
| REG-A04 | 4 | P1 | Mock HTTP 429 | Submit, wait, retry after recovery | Wait guidance, retained input, no automatic retry, one new request on retry. |

[Execution record](test-execution.md)

## Task 02.4 · Login and logout

These cases define full coverage. [Current acceptance](test-execution.md#task-024-login-and-logout) maps owner checks to these IDs. Partial means some expectations remain unverified. L references [UC-AUTH-002](use-cases.md#uc-auth-002--login), O references [UC-AUTH-003](use-cases.md#uc-auth-003--logout) and R references UC-AUTH-001. S cases use mock responses only. M cases require a browser. Use approved existing accounts only for hosted checks. Keep credentials and session data out of evidence.

| Case | Ref / priority | Preconditions, data and steps | Expected result |
| --- | --- | --- | --- |
| AUTH-S01 | L P0 | Submit empty, malformed email and missing password, then a padded email and short password containing spaces | Invalid forms focus first issue without a call. Trim email only. |
| AUTH-S02 | L P0 | Hold login pending, submit twice, then simulate invalid credentials and unknown user | One pending request, disabled submit and identical generic errors. |
| AUTH-S03 | L P1 | Simulate 429, status 0 and thrown network failure, then retry successfully | Wait or connection guidance, retry enabled and stale errors cleared. |
| AUTH-S04 | L P1 | Render login and switch visibility twice | Masked by default, correct button names, non-submit type and current-password hint retained. |
| AUTH-S05 | L P0 | Emit sessions for employee, manager and unsupported database roles with manager metadata | Pending profile clears prior role. Only valid database roles load. Sign out stays available. |
| AUTH-S06 | O P0 | Double-click pending logout, return error, throw, then retry and emit sign-out | One pending call, failures allow retry, provider clears session and profile and login renders. |
| AUTH-S07 | R/L P0 | Switch query selection, mock departments, omit then supply confirmation and simulate generic signup failure | Correct forms and link targets, two new-password hints, invalid submission blocked, only name and department metadata sent. |
| AUTH-M01 | L P0 | In separate private sessions, sign in with each approved role and refresh | Matching profile loads and persists. No role selection or privileged content. |
| AUTH-M02 | L P0 | Submit blank fields and malformed email, then compare incorrect password and unused synthetic address | Local errors linked and focused without requests. Both hosted credential errors match. |
| AUTH-M03 | L P1 | Throttle login, repeat submit, simulate offline failure, restore connection and retry. Stub 429 separately. | Busy label, one pending request, preserved input and appropriate retry or wait guidance. |
| AUTH-M04 | L P1 | Use keyboard and password manager to fill and toggle Show/Hide twice | Visible focus, announced labels, unchanged value and no accidental submit. |
| AUTH-M05 | R/L P1 | Open root, follow Create account, Sign in and browser Back. Simulate generic registration failure and follow inline sign in. | Correct forms, working links, no credentials in URL. |
| AUTH-M06 | O P0 | Sign out each role, repeat click under throttling, refresh and use Back | One pending request, login after success and refresh, no restored account state. |
| AUTH-M07 | O P0 | Stub profile failure and failed logout, then allow retry | Sign out remains available, alert on failure, no false success and login after successful retry. |
| AUTH-M08 | R P0 | Open registration, check department list, checklist, both toggles and mismatch. Stub signup success with and without session. | Existing validation and visibility remain independent. Session leads to account then login on logout. No session shows confirmation and sign-in link. |

## Task 02.5 routing and layout

[UC-AUTH-004](use-cases.md#uc-auth-004--navigate-the-application) · S uses synthetic provider states, L uses local build files, M requires a browser. Use only approved existing accounts for hosted steps. Simulate invalid profiles in isolation. Protected paths are `/use-cases`, `/manager/review` and `/manager/analytics`.

| Case | Priority | Preconditions and steps | Acceptance criteria |
| --- | --- | --- | --- |
| ROUTE-S01 | P0 | Render root, legacy registration and protected paths signed out, then root and public forms with both roles | Replace with login when signed out except legacy registration. Both valid roles go to My Use Cases from public entry points. |
| ROUTE-S02 | P0 | Employee with manager metadata opens each protected URL | Own page available. Both manager URLs deny access with a safe return link and no manager navigation. |
| ROUTE-S03 | P0 | Manager opens all three pages | Matching heading, three links and one current page indicator. |
| ROUTE-S04 | P0 | Render each route during initialization and lookup, then with missing, failed, mismatched and unsupported profiles | No early redirects or protected content. Invalid profiles expose recovery and sign-out. |
| ROUTE-S05 | P1 | Render unknown URL for each state and inspect authenticated shell markup | Correct recovery link, identity, menu semantics, skip link and exact GitHub destination. |
| ROUTE-S06 | P1 | Render both public forms signed out | Dedicated links, login and signup autofill hints, registration-only checklist and native select. |
| ROUTE-S07 | P0 | Compare both roles with signed-out snapshots at each protected path | Sign out available before session loss. Afterwards login redirect and no authenticated shell. |
| ROUTE-L01 | P1 | Compare rewrite file and request root, legacy URL, both public forms, three protected URLs and an unknown URL in Vite preview | Rewrite copied unchanged. All eight requests return app HTML. |
| ROUTE-M01 | P0 | Private signed-out window, open and refresh every protected URL, root and legacy registration | Login or expected registration page without protected flash or loops. |
| ROUTE-M02 | P0 | Employee opens both public routes, root and all protected URLs directly, then refreshes | My Use Cases or access denial as appropriate. Correct name, employee role and one navigation link. |
| ROUTE-M03 | P0 | Manager repeats M02 and uses each sidebar link | My Use Cases and both manager pages available, manager identity and correct active page. |
| ROUTE-M04 | P0 | Both roles use Back and Forward, sign out from each allowed page, refresh and revisit history | History respects current access. No protected page after logout. |
| ROUTE-M05 | P0 | In isolated browser fixtures delay auth and profile, simulate invalid role or lookup error, retry and sign out | No early content, usable recovery, login after protected sign-out. |
| ROUTE-M06 | P1 | Both roles at 320px and desktop widths, keyboard through skip link, menu, Escape, links and sign-out | No overflow, visible focus, correct expanded state, Escape restores trigger focus and selection closes menu. |
| ROUTE-M07 | P1 | Open missing path signed out and signed in, return via provided link and follow authenticated footer | Correct recovery. GitHub opens the intended repository. |
| ROUTE-M08 | P0 | Follow both auth links, test invalid inputs, toggles and department selection, stub generic signup error and follow recovery link, then use approved login | Forms retain validation and independent controls. Both sign-in links open login. Valid session reaches My Use Cases. |
| ROUTE-M09 | P1 | After deployment directly open and refresh all five named paths | Netlify serves the app and guards resolve access without server 404s. |

## Authentication lifecycle

Task 02.5 · UC-AUTH-004 · BUG-AUTH-002. The five-minute and 1.5-second thresholds test implementation decisions. Scheduled profile verification and token renewal require separate evidence. S cases use synthetic sessions, profile responses and a controlled clock. M cases require owner browser verification. Use existing approved accounts only. Never record session contents.

| ID | Priority | Steps | Expected |
| --- | --- | --- | --- |
| LIFE-S01 | P0 | Mount at a protected path, emit empty initial session | Neutral wait, then login. |
| LIFE-S02 | P0 | Restore a session with deferred employee profile | No synchronous query or early access. Show workspace after verification. |
| LIFE-S03 | P1 | Replay identical SIGNED_IN after success | No new query or loading state. |
| LIFE-S04 | P0 | Rotate access token in the same session then replay TOKEN_REFRESHED | Update session and verify once without replacing shared work. |
| LIFE-S05 | P1 | Burst identical notifications before and during a pending lookup | One request, no cancellation or restart. |
| LIFE-S06 | P0 | Replay every 59 seconds, advance to five minutes and return manager role | Deadline stays fixed. Fresh database role takes effect. |
| LIFE-S07 | P0 | Change session for same user, switch user during lookup, deliver late initial event and old response | Clear previous profile immediately. Only latest user loads. |
| LIFE-S08 | P0 | Rotate manager token on review page, return employee | Hide elevated links and content immediately, then deny access. |
| LIFE-S09 | P0 | Return missing, unknown-role and wrong-ID profiles | Fail closed with sign-out recovery. |
| LIFE-S10 | P0 | Reject background read then repeat sign-in with unchanged token | Remove access, allow recovery and retry. |
| LIFE-S11 | P0 | Sign out mid-lookup, then resolve old request | Abort request. Late result cannot restore session. |
| LIFE-S12 | P0 | Expire without renewal and emit null, expired, malformed or mismatched sessions | Clear session and profile. |
| LIFE-S13 | P0 | Strict Mode remount and cleanup during pending lookup, invoke stale callbacks | Single active subscription, no late work after unmount. |
| LIFE-S14 | P1 | Set local state under AppLayout, replay sign-in, rotate token and advance freshness timer | Preserve value during and after safe checks. |
| LIFE-S15 | P1 | Delay initial session then hold profile lookup | Neutral status. No recovery button until 1.5 seconds with session. |
| LIFE-S16 | P0 | Enter Analytics directly with pending, employee and manager states | Withhold content until manager verification. |
| LIFE-M01 | P1 | Refresh a signed-in shared page, switch tabs repeatedly within five minutes and return after the deadline | No branded interruption. Brief checks hide Sign out. Duplicate notifications do not trigger extra reads. |
| LIFE-M02 | P0 | Observe natural token renewal on shared and manager pages with approved roles, then sign out | Shared layout stays mounted, manager content waits for verification, logout clears access. |
| LIFE-M03 | P1 | In an isolated browser fixture delay profile response beyond 1.5 seconds, activate Sign out by keyboard, release old response | Recovery is usable. No protected flash or restored session. |

## Phase 04 — UC-CRUD-001

Use controlled accounts and synthetic records. The checks below describe repeatable coverage. The original manual totals are recorded separately in [execution](test-execution.md#phase-04-employee-crud).

| Reference | Priority | Procedure and expected result |
| --- | --- | --- |
| AC03 | P0 | Create submissions with zero and fractional hours and a selected department. Refresh and verify newest-first owner rows, Idea and no comment. Reject blank text, missing choices and invalid hours. |
| AC04 | P0 | Edit and reload a saved case. Cancel deletion, then confirm it. Only the selected row disappears. |
| AC05 | P0 | Use two employees and a manager. Each My Use Cases list contains only the current owner’s rows. |
| TC-CRUD-015 | P0 | With a reviewed synthetic submission, edit a business field as the employee. Reload and verify In use and the existing manager comment remain read-only and unchanged. |
| CRUD-UI-01 | P1 | Check keyboard focus, narrow layouts, AI tool and department selection, failed retrieval retry, field errors and focus after deletion. Compare Safari native fallback with supported Chrome behavior. |
| CRUD-SESSION-01 | P0 | Switch controlled identities during a pending read and with an open draft. Release the old response. No previous rows, draft or feedback may appear for the next owner. |
| CRUD-PROD-01 | P0 | After merge confirm the deployed revision, fresh login, protected refresh, AC03–AC05 and logout. Clean up only new smoke-test data. |

**SEC-01–SEC-09 · P0 hosted regression.** Use two distinct authenticated employee sessions and the public client key. Create one uniquely marked owner record and confirm the owner can read it. Attempt the nine operations in the [security results](test-execution.md#targeted-hosted-security). Compare both owners’ run-scoped snapshots before and after every probe. Require the specified denial or filtered result and unchanged persisted state. Remove only verified run records and check none remain.

## Phase 05 Manager Review

UC-MR-001 · Use controlled accounts and dedicated synthetic records. Compare persisted owner snapshots, including protected fields. Treat uncertain responses as inconclusive. See [execution evidence](test-execution.md#phase-05-manager-review).

| ID | Action and expected result |
| --- | --- |
| MR-SEC-01 | Manager reads an employee submission and matching embedded author name. |
| MR-SEC-02 | Save status and comment. Exactly one row changes, preserving business fields. |
| MR-SEC-03 | Change each peer business field alone and with a status change. Reject the entire update. |
| MR-SEC-04 | Reject ownership transfer to the manager. |
| MR-SEC-05 | Manager deletion of a known peer record returns zero rows. Owner still reads it. |
| MR-SEC-06 | Reject separate employee changes to status and comment. |
| MR-SEC-07 | Reject an unsupported status. |
| MR-SEC-08 | Manager reviews their own submission without changing business fields. |
| MR-CONC-01 | Read as manager, change hours as employee, then review using the old timestamp. Expect zero rows and unchanged latest data. |

Run the [targeted script](../../README.md#manager-review) only with authorization. Verify owner-scoped cleanup. For lifecycle checks, verify draft retention through authorized revalidation and clearing after logout, replacement, profile failure or loss of manager access.

## Analytics release checks

Use controlled manager and employee accounts and known submissions. Calculate expected results independently before comparing the dashboard. Record local and production executions separately.

| ID | Manual check | Expected result |
| --- | --- | --- |
| FV01 | Sum weekly hours for In use only | Total matches the independent sum. |
| FV02 | Count submissions by status | All four counts match, including zeros. |
| FV03 | Sum In use hours by submission department | Each department matches and totals reconcile. |
| FV04 | Count tools across all statuses | Counts match, descending with alphabetical ties. |
| FV05 | Change a status and reopen Analytics | Affected figures reflect the change. |
| FV06 | Open Analytics as manager | Dashboard is available. |
| FV07 | Enter /manager/analytics directly as employee | Access is denied. |
| FV08 | Sign out and revisit the route | Protected figures remain inaccessible. |
| FV09 | Refresh with an active manager session | Dashboard reloads after authorization. |
| FV10 | Inspect desktop layout | Panels align and labels remain readable. |
| FV11 | Inspect mobile layout | No horizontal overflow. |
| FV12 | Open in Safari | Figures and labels render correctly. |
| FV13 | Zoom to 200% | Content remains readable and usable. |
| FV14 | Navigate by keyboard | Controls are reachable with visible focus. |
