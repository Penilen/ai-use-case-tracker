---
name: Burgundy Forest Editorial
description: Modern Professional typography and editorial composition for AI Use-Case Tracker.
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
    fontSize: "clamp(2.75rem, 4.5vw, 5rem)"
    fontWeight: 750
    lineHeight: 1.08
    letterSpacing: "-0.04em"
  heading:
    fontFamily: '"Manrope", system-ui, serif'
    fontSize: "2rem"
    fontWeight: 750
    lineHeight: 1.25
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

Serve the Latin, Latin Extended and Cyrillic variable WOFF2 subsets locally with system sans-serif fallbacks. Both families come from Fontsource Variable 5.3.0. Keep the [Inter](public/fonts/inter-LICENSE.txt) and [Manrope](public/fonts/manrope-LICENSE.txt) OFL licenses with the assets.

## Layout

At 60rem and wider, pair a forest authentication panel with a cream workspace. Align the wordmark, purpose statement and numbered Document, Evaluate and Measure text along one edge. Below that width, keep a compact wordmark and prioritize the form. Stack password fields below 30rem of available form width.

Use a 4px grid with 8px label gaps, 16px field gaps and 24–32px between sections. Cap forms at 40rem. Give tables the remaining workspace. When navigation crowds content, replace the sidebar with a labeled menu button exposing its expanded state. Stack fields and filters with 16px gutters. At 320 CSS px, contain necessary horizontal scrolling within a labeled, keyboard-accessible table region.

## Elevation & Depth

Prefer spacing and rules. Reserve subtle shadows for overlapping navigation. Minimize motion and respect reduced-motion preferences.

## Shapes

Use 4px corners on controls and status labels, up to 8px on work surfaces.

## Components

- **Navigation.** Show My use cases to both roles. Restrict Review and Dashboard to managers. Mark the current page with an underline and aria-current. Return focus to the menu trigger on dismissal.
- **Buttons.** Use one burgundy primary action per task. Use outlined secondary actions and explicit verbs such as Save changes or Delete use case.
- **Forms.** Use persistent labels, multiline problem text and visible hours per week units. Preserve input on errors and associate corrective text with fields. Present employee review feedback as text. Keep manager review controls separate from submission editing.
- **Tables.** Use semantic headers, compact rows with 8px vertical padding and wrapping titles. Keep status and department filters above manager rows. Keep author, status and hours easy to compare.
- **Analytics.** Lead with forest figures labeled “Hours saved per week · In use only”. Apply the same rule by department. Show status counts and tool usage separately. Simple tables suffice. Any optional chart needs equivalent text or data.
- **Passwords.** Start masked. Give each field a separate keyboard-accessible Show/Hide button with a field-specific accessible name. Keep autofill hints and the entered value intact.
- **Feedback.** Announce loading and success, explain empty results, and give a recovery step on error. Never display failed or pending totals as zero.

## Do's and Don'ts

Target WCAG 2.2 AA. Check normal text at 4.5:1 and large text and essential UI graphics at 3:1. Ensure logical keyboard order, unobscured focus and targets at least 24 × 24 CSS px. Use a 2px offset focus outline in ink on light backgrounds and white on forest. Never rely on color alone.

Avoid gradients, glass effects, decorative icons, excessive cards, heavy shadows and unnecessary animation.
