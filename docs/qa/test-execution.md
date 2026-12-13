# Task 02.3 · Registration execution record

[UC-AUTH-001](use-cases.md) · [Test cases](test-cases.md)

Historical Task 02.3 implementation report on `feature/auth`. Initial results are preserved below. The final UI refinement has a separate local run. The [Phase 01 security suite](../database-security-testing.md#final-hosted-run) and Task 02.1 department count are separate evidence and do not establish registration page results.

For a new run, append the date, tester, revision, environment and relevant rows. Record sanitized evidence and link a bug only if one exists. A dash means no entry.

## Current acceptance

**13 December 2026 · Task 02.3 implementation and current acceptance complete · Commit pending.** Phase 02 remains open. The product owner supplied the browser and Dashboard observations. No new hosted tests were run during consolidation.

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
| REG-M02 | Not Executed | No manual failure injected. | Block and retry department retrieval in Task 02.7. |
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
| REG-M16 | Not Executed | No password-manager run reported. | Task 02.7. |
| REG-M17 | Partial | Requirement indicators updated while typing and deleting. | Paste is intentionally allowed. Paste interaction and screen-reader feedback remain unverified. |
| REG-M18 | Not Executed | Manual Show/Hide preserved values and validation state. | Autofill-specific scenario not run. |

**REG-M08 · UX-AUTH-002** — Verified browser message, with the functional link deferred to Task 02.4.

> Unable to create an account. If you already have an account, please sign in.

**Stored records and cleanup** — The owner independently compared Dashboard counts and visible records after the negative API checks and duplicate retest. Final counts remained **4 auth.users** and **4 public.profiles**. No additional records were observed. Four test accounts await controlled cleanup. Preserve the designated employee account for Task 02.4. No accounts were deleted during documentation.

**Follow-up** — Task 02.7 covers incomplete manual cases. Phase 08 tracks remaining authorization and API edge cases including REG-A01–A04. See the [roadmap](../../PROJECT_ROADMAP.md) and [findings](bug-reports.md).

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
