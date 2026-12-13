---
name: Burgundy Forest Editorial
description: Hybrid Editorial Workspace for AI Use-Case Tracker using the Burgundy Forest Editorial identity.
colors:
  canvas: "#F7F3ED"
  surface: "#FFFFFF"
  primary: "#6B2C3E"
  secondary: "#2F5D50"
  ink: "#22201D"
  divider: "#DDD6CF"
  control-border: "#756C64"
  idea: "#49433E"
  idea-bg: "#F0ECE7"
  testing: "#704900"
  testing-bg: "#FFF1CD"
  in-use: "#2F5D50"
  in-use-bg: "#E4F1EB"
  rejected: "#6B2C3E"
  rejected-bg: "#F7E6EB"
typography:
  display:
    fontFamily: '"Manrope", system-ui, sans-serif'
    fontSize: "clamp(2.5rem, 4.1vw, 4rem)"
    fontWeight: 650
    lineHeight: 1.1
    letterSpacing: "-0.035em"
  heading:
    fontFamily: '"Manrope", system-ui, sans-serif'
    fontSize: "clamp(1.75rem, 4vw, 2rem)"
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  body:
    fontFamily: '"Inter", system-ui, sans-serif'
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  table:
    fontFamily: '"Inter", system-ui, sans-serif'
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
rounded:
  sm: "4px"
  md: "8px"
---

## Overview

Use a forest sidebar to anchor the cream workspace. Use a compact geometric mark and the AI Use-Case Tracker wordmark. Let spacing and typographic scale establish the editorial hierarchy. White work surfaces keep forms and dense tables legible. PRODUCT.md defines permissions and calculations.

### Direction C — Hybrid Editorial Workspace

The product owner approved Direction C after reviewing concepts and screenshots and accepted the authentication UI in Tasks 02.6.4–02.6.6. The authenticated layout follows Direction B, Editorial Workspace. The product owner accepted both roles on desktop and mobile in Task 02.6.7. Preserve the split screen and forest sidebar. Exclude a shared masthead and two-column checklist.

| Evidence | Finding |
| --- | --- |
| Task 02.6.3 source audit | Before refinement the desktop brand panel took 46% and both forms shared one cap. The sidebar measured 18rem in CSS. The audit used source only. |
| Original responsive calculation | At 959, 960 and 978px, available form widths of 512, 470 and 480px caused paired passwords to stack and then pair again. Task 02.6.5 corrected this. |
| Original product-owner observation | The functional Department popup appeared dark and offset. Task 02.6.6 addressed this through progressive enhancement. The earlier Safari height defect remains closed. |
| Mentor observation | Expanded mobile navigation uses too much vertical space. Existing browser checks confirmed navigation works. See the [QA observations](docs/qa/bug-reports.md). |

## Colors

Use ink for text, primary burgundy for actions and secondary forest for navigation, positive feedback and savings. Use white text on both dark fills. Reserve soft dividers for decoration. Use control-border for required input outlines.

Pair each status foreground with its matching -bg token. Always print the exact label in a compact, noninteractive rectangle.

| Label | Token | Meaning |
| --- | --- | --- |
| Idea | idea | Initial submission |
| Testing | testing | Under evaluation |
| In use | in-use | Counts toward savings |
| Rejected | rejected | Excluded from savings |

## Typography

Use Manrope for the display headline, 2rem page titles and 1.5rem section headings. Keep the wordmark at 1rem, weight 700. Use Inter at 1rem for controls and prose and 0.875rem for labels, supporting steps and dense tables. Use 600 weight for labels and column headings. Use tabular numerals for metrics and right-align numeric columns. Keep units visible.

Authentication headings and the display headline use Manrope 650 with system-ui and sans-serif fallbacks. Keep the wordmark at 700.

Serve the Latin, Latin Extended and Cyrillic variable WOFF2 subsets locally with system sans-serif fallbacks. Both families come from Fontsource Variable 5.3.0. Keep the [Inter](public/fonts/inter-LICENSE.txt) and [Manrope](public/fonts/manrope-LICENSE.txt) OFL licenses with the assets.

## Layout

### Authentication

From 60rem, use a 39% forest-green brand panel and a 61% cream authentication workspace. Align the wordmark, headline, supporting copy and numbered Document, Evaluate and Measure sequence. Below 60rem show the compact wordmark above the form.

The shared layout caps Login at 26rem (416px) and Registration at 32rem (512px) at the default root size. Center each form on desktop. Reduce registration block padding to 16px at desktop heights up to 50rem. Allow natural scrolling for loading, validation and short screens.

Pair password fields from 30rem of usable form width. With 16px side gutters below the split and 24px above, the form stays wide enough across the desktop breakpoint. The checklist always stays in one column.

### Authenticated workspace

From 60rem use a 252px forest sidebar with 16px side padding. Separate the wordmark from the 12px WORKSPACE label with a fine rule. Anchor the account at the bottom. Keep the full name and role visible alongside a 36px initials circle, with the labeled Sign out action below. Use the first and last word’s initial graphemes or one for single-word names.

Use a cream workspace with a shared gutter of `clamp(16px, 4vw, 56px)`. Set Manrope page titles at 650, 28–32px at default sizing, with 16px before a fine divider. Align page headings, explanatory text and the existing GitHub footer link to one content edge. Preserve the three placeholder pages and their wording. Leave business functionality to its scheduled phases.

Use a 4px grid with 8px label gaps, 16px field gaps and 24–32px between sections. Cap forms at 40rem. Give tables the remaining workspace. When navigation crowds content, replace the sidebar with a labeled menu button exposing its expanded state. Stack fields and filters with 16px gutters. At 320 CSS px, contain necessary horizontal scrolling within a labeled, keyboard-accessible table region.

## Elevation & Depth

Prefer spacing and rules. Reserve subtle shadows for overlapping navigation. Minimize motion and respect reduced-motion preferences.

## Shapes

Use 4px corners on controls and status labels, up to 8px on work surfaces.

## Components

- **Navigation.** Show My Use Cases to both roles. Restrict Manager Review and Analytics to verified managers. Pair visible labels with restrained, consistently sized inline icons using current text color and no new dependency. Hide redundant icons from assistive technology. Use 20px outline documents, checked clipboard, bars and logout icons with a 1.75 stroke on a 24-unit grid. Mark `aria-current="page"` with a 4px cream leading edge, 13% white overlay and semibold text. Keep focus distinct from selection.
- **Mobile disclosure.** Keep the menu in the page flow. Below 60rem target a 60px closed header and 280–310px total for the expanded manager header. Use 44px minimum targets, 4px link gaps and 12px section gaps. Keep the logout icon beside its label. Let long names and errors increase height. Group the full name and role together beside Sign out when space permits, wrapping for long names. Aim for 44px touch targets. Preserve the labeled trigger, `aria-expanded`, `aria-controls`, skip link, keyboard order, Escape dismissal, trigger focus on dismissal and content focus on navigation.
- **Buttons.** Use one burgundy primary action per task. Use outlined secondary actions and explicit verbs such as Save changes or Delete use case.
- **Forms.** Use persistent labels, multiline problem text and visible hours per week units. Preserve input on errors and associate corrective text with fields. Present employee review feedback as text. Keep manager review controls separate from submission editing.
- **Tables.** Use semantic headers, compact rows with 8px vertical padding and wrapping titles. Keep status and department filters above manager rows. Keep author, status and hours easy to compare.
- **Analytics.** Lead with forest figures labeled “Hours saved per week · In use only”. Apply the same rule by department. Show status counts and tool usage separately. Simple tables suffice. Any optional chart needs equivalent text or data.
- **Department.** Keep the native select, UUID values, disabled placeholder, loading, validation and retry behavior. When both `appearance: base-select` and `::picker(select)` are supported, center text vertically in the 48px trigger. Align an opaque white menu to its width with a 4px gap below, flipping above when needed. Use 44px minimum rows, forest selection marks and visible focus. Forced colors restore the platform control. Unsupported browsers retain the functional native picker, whose color, width and placement can vary by platform.
- **Passwords.** Start masked. Give each field a separate keyboard-accessible Show/Hide button with a field-specific accessible name. Keep autofill hints and the entered value intact. Below Password, keep one vertical list of the five [existing registration requirements](README.md#registration-password-policy). Use 14px Inter, aligned status marks, 4px row gaps and 8px separation from the field. Preserve dynamic updates, visible non-color cues, accessible status text and the field description. Keep confirmation errors beside their own field.
- **Requirements completion.** Show one continuous 4px bar and a percentage above the vertical list. Each unchanged rule contributes 20%. Use a neutral empty track, muted burgundy at 20–40%, muted amber at 60–80% and forest green at 100%. Label the progress bar and retain checkmarks and live rule descriptions. The percentage measures completion only.
- **Recovery.** Keep initial checks text-only on cream and manager checks inline in the workspace. Keep the existing 1.5-second session-backed recovery delay. Give standalone messages 16px separation and stack missing-page links and sign-out actions. At form level, use a 4px leading rule with 12px inset for errors and registration success. Use burgundy for errors, forest for success and cream for sidebar feedback. Keep 14px field errors beside their inputs without a rule. Place the sign-out retry below any sidebar failure message. Preserve minimal initial loading, sign-out recovery, inline validation, retry behavior, access denial and missing-page navigation. Do not change authentication timing, route guards or role checks.
- **Feedback.** Announce loading and success, explain empty results, and give a recovery step on error. Never display failed or pending totals as zero.

## Do's and Don'ts

Target WCAG 2.2 AA. Check normal text at 4.5:1 and large text and essential UI graphics at 3:1. Ensure logical keyboard order, unobscured focus and targets at least 24 × 24 CSS px. Use a 2px offset focus outline in ink on light backgrounds and white on forest. Never rely on color alone.

Avoid gradients, glass effects, decorative icons, excessive cards, heavy shadows and unnecessary animation.

## Decisions pending approval

The workspace and navigation review is complete. Obtain final UX-AUTH-001 approval after the remaining recovery-state, accessibility and cross-browser regression checks.

The approved Department implementation retains native semantics. Any future custom replacement needs separate approval and accessibility testing.
