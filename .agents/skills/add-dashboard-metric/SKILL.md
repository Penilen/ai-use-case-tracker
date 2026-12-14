---
name: add-dashboard-metric
description: Add or revise a manager-only Analytics metric in AI Use-Case Tracker. Use for metric definitions, retrieval, TypeScript aggregation, accessible display and verification.
---

# Add a dashboard metric

## Metric Requirements

Define the purpose, source, population, filters, aggregation, grouping, sort and tie rules, units and expected output. Use approved decisions first. Ask about missing business rules that affect results. Apply the same process to future metrics.

| Metric | Population | Operation | Group by |
| --- | --- | --- | --- |
| Total weekly hours saved | In use only | SUM hours_saved_per_week | None |
| Use cases per status | All statuses | COUNT submissions | status |
| Weekly hours saved by department | In use only | SUM hours_saved_per_week | department_id |
| Most used AI tools | All statuses | COUNT submissions | ai_tool |

Tool counts measure submitted use cases per tool. They do not measure usage frequency or unique employees.

## Repository Context

Read AGENTS.md, PRODUCT.md, DESIGN.md, PROJECT_ROADMAP.md and relevant docs/qa/ records. Inspect src/App.tsx, src/features/auth/ (AuthProvider, AuthContext and RouteGuards), src/lib/supabase.ts, src/lib/departments.ts and src/features/use-cases/useCases.ts. Review listForReview in src/features/manager-review/managerReview.ts and the states in ManagerReviewPage.tsx. Inspect existing analytics code before adding anything. Reuse shared types, constants and components.

## Data Retrieval and Security

For the initial four metrics, load one complete dataset from public.use_cases through the shared supabase client and aggregate in TypeScript. Use dedicated analytics retrieval independent of Manager Review filters and listOwn. Select only id, status, ai_tool, department_id and hours_saved_per_week. Resolve labels through Department and getDepartments or a minimal department relationship. Exclude personal and review text.

Require a verified manager profile through the existing guards. Employee queries can succeed with only owned rows. Query success proves neither manager access nor organizational completeness. Preserve RLS, grants and triggers. Never use privileged credentials or editable metadata for authorization.

Order by a stable unique key. Request exact counts on every page and advance by actual rows received, even after short pages. Require a stable non-negative safe integer count. Reject errors, missing counts, duplicate IDs, overruns, premature empty pages and malformed rows. Aggregate only when unique rows equal the count. Separate batches cannot guarantee a transactional snapshot.

Pass AbortSignal through reads. Cancel obsolete requests and ignore late results. Withhold manager content during revalidation and discard protected results on logout, session replacement, identity change or failed authorization.

## Aggregation

Use pure, independently testable TypeScript functions. Validate IDs, department mappings, statuses and tools against the relevant shared definitions. Accept finite non-negative hours including zero and fractions. Apply each metric's own filter before grouping. Use the submission department, never the author's department. Count each submission once per applicable metric. Use deterministic ordering and round only for display.

Check total savings against summed departmental savings within a justified numeric tolerance. Status counts and all-status tool counts must each sum to the submission count. Also test independently calculated answers.

## UI Integration

Keep /manager/analytics under ResolveAuth, RequireAuth, AppLayout and RequireManager. Reuse PageTitle, existing tokens and DESIGN.md conventions. Label units and populations. Provide responsive semantic tables or equivalent accessible text, visible focus and keyboard-operable controls. Distinguish loading, empty data, retrieval failure with read-only retry and successful results including valid zeros. Never display missing or partial data as zero. Charts are optional.

## Testing and Verification

Use focused local fixtures with expected results calculated before running the code. For example, two In use cases in different departments saving 0.5 and 2 hours plus a Testing case saving 8 yield 2.5 hours and three submissions. Assign all three the same tool and expect a count of three.

Cover empty datasets, zero categories, fractions, exclusions, grouping, ties and sorting. Mock capped pages, invalid or changing counts, duplicates, incomplete reads and cancellation. Check employee denial, manager access, revalidation, session loss and stale responses. Verify narrow layouts, keyboard access, labels and feedback.

Use existing tooling. Run npm run lint, npm run build and git diff --check as applicable. No npm test script is configured. Do not automatically run hosted checks, mutate hosted data or repeat unrelated suites.

## Completion Report

Report the metric definition, changed files, reused modules and components, commands run and actual results. Separate pending manual or hosted checks from completed verification. State assumptions, limitations and risks.

## Non-goals

Keep changes scoped to the requested metric. Leave authentication, Employee CRUD, Manager Review and database security unchanged. Obtain approval before changing the initial architecture or adding dependencies or test frameworks. Do not automatically commit, push, merge or deploy.
