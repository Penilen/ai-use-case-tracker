import type { Status } from '../use-cases/useCases'
import type { AnalyticsRow } from './analytics'

export function totalWeeklyHours(rows: readonly AnalyticsRow[]): number {
  let total = 0
  for (const row of rows) {
    if (row.status === 'In use') total += row.hours_saved_per_week
  }
  // Individually finite values can still overflow when added together.
  if (!Number.isFinite(total)) throw new Error('Invalid weekly hours total.')
  return total
}

export function countByStatus(rows: readonly AnalyticsRow[]): Record<Status, number> {
  // The shared Status type requires a zero bucket for every supported category.
  const counts: Record<Status, number> = { Idea: 0, Testing: 0, 'In use': 0, Rejected: 0 }
  for (const row of rows) counts[row.status] += 1
  return counts
}
