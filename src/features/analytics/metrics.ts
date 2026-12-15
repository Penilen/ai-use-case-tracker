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
