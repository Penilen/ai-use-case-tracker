# Task 02.3 · Registration findings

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

## Product owner improvement requests

### UX-AUTH-001 — Strengthen the Burgundy Forest Editorial identity

**REG-M14** · Initial visual review **Rejected** · Current phase **Provisionally accepted** · Final approval **Deferred to Task 02.6**

The product owner rejected the registration page’s appearance during the initial Safari inspection. The page looks overly basic and does not sufficiently express the approved [Burgundy Forest Editorial identity](../../DESIGN.md). The owner requests a stronger visual expression of that identity. Track this as design feedback outside functional defect counts.

**Revision** — The approved direction pairs local Manrope and Inter fonts with a compact AI Use-Case Tracker mark, a forest editorial panel and a cream registration workspace. On 13 December 2026 the owner accepted the revision provisionally for development, then reported continued dissatisfaction with the overall composition. Revisit visual cohesion and the custom dropdown proposal in Task 02.6. The two verified defects remain closed.

**Task 02.4 · 13 December 2026 · Chrome Incognito** — The owner could open the department menu and select a department (D01) but found the menu positioning unsatisfactory. Review positioning in Task 02.6 under UX-AUTH-001. The earlier Safari control-height defect remains closed.

### UX-AUTH-002 — Clarify registration recovery

**UX improvement** · Implemented · Local simulation passed · REG-M08 owner browser retest **Pass** · 13 December 2026

Generic signup failures now share one alert, including when Auth reports an existing email.

> Unable to create an account. If you already have an account, please sign in.

The owner verified the exact message above on duplicate registration. The user remained signed out and Dashboard inspection showed no new or changed profile. Sign-in was plain text during that retest. During Task 02.4 the owner verified duplicate rejection and followed the inline sign-in link to login in Chrome Incognito (D06–D07). This wording avoids confirming registration in the UI. It does not change Auth API responses or prevent account enumeration through the API.

Local mocks verified the same alert for existing-email errors, other generic failures and a missing user. Password, invalid-email, rate-limit and connection guidance remained distinct.
