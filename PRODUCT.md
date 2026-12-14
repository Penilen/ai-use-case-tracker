# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Employees document AI use at work and follow their submissions. Managers also review everyone's submissions and assess weekly time savings.

## Product Purpose

The Brainster AI Implementers Academy's AI Use-Case Tracker connects each reported problem, tool and time estimate to a review decision. Only `In use` records contribute to weekly savings.

## Operating Context

- **Account.** Sign up with full name, department, email and password. Use Supabase Auth for email/password login and logout. Redirect signed-out visitors on protected routes to login. Every new profile is an employee. Only manual assignment in the Supabase Dashboard grants manager access.
- **My use cases.** Create, read, edit and delete only your own submissions. List newest first with title, AI tool, hours saved per week and status. Require a nonblank title and multiline problem, a tool dropdown (ChatGPT, Claude, Copilot, Gemini, Other), a database-backed department dropdown and finite non-negative weekly hours including zero and fractions. The submission department is independent of the author's.
- **Review.** Every submission, including a manager's, starts as Idea without a comment. Employees see status and manager comment read-only and can never set or change either. Managers retain owner rights, see all submissions with author names, filter by status and department, change status (Idea, Testing, In use, Rejected) and add or edit a short comment. On others' records they can change only these two review fields and cannot delete.
- **Dashboard.** Managers alone see weekly hours saved overall and by submission department, counts across all four statuses and the most used AI tools. Apply the In use rule to every savings calculation.

## Capabilities and Constraints

- Keep the React/TypeScript SPA and three Supabase tables (`departments`, `profiles`, `use_cases`). Preserve schema, triggers and policies in `supabase/migrations/`. Allow department reads for registration. Enforce roles, ownership and field restrictions with database grants, RLS on every table and triggers. Test allowed and denied operations through the Data API.
- Use one GitHub repository, a deployable main, feature branches, meaningful commits and pull requests. Maintain AGENTS.md and PROJECT_ROADMAP.md. Under the approved Codex substitution, write, use and commit an original reusable dashboard skill under `.agents/skills/`. Impeccable does not satisfy this requirement.
- Use free tiers and automatic Netlify deployments from main. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` with only the public client key. Ignore environment files and commit names only in `.env.example`. Keep service credentials out of the client, repository and Netlify. Set the Supabase Site URL to production, disable email confirmation for grading and use `/* /index.html 200` in `public/_redirects`.
- Provide at least 10 sample cases across at least 3 departments, demo manager email and password on login and a public GitHub repository link in the footer. Run all 11 Academy checks privately in a browser, submit the live HTTPS Netlify URL and keep Supabase active through grading.

## Brand Commitments

Use AI Use-Case Tracker as the sole product name in the interface. Keep Academy attribution in project documentation. The approved Burgundy Forest Editorial palette combines Modern Professional typography with editorial composition. Use calm, precise language and familiar workplace terms. DESIGN.md governs presentation only.

## Evidence on Hand

Academy AI Use-Case Tracker Project Spec (7 December 2026), AGENTS.md, README.md and PROJECT_ROADMAP.md.

## Product Principles

1. Prioritize mandatory workflows and security over polish. Stretch goals remain outside scope.
2. Keep reporting focused and review decisions visible to authors.
3. Distinguish reported estimates from savings counted toward totals.

## Accessibility & Inclusion

Target WCAG 2.2 AA across keyboard, touch and assistive technology use.
