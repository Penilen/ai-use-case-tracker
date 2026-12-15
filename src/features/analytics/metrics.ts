import type { Department } from '../../lib/departments'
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

const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i

export function hoursByDepartment(rows: readonly AnalyticsRow[], departments: readonly Department[]) {
  const groups = new Map<string, Department & { hours: number }>()
  const names = new Set<string>()
  for (const department of departments) {
    if (!department) throw new Error('Missing department.')
    const { id, name } = department
    if (typeof id !== 'string' || !uuid.test(id) || groups.has(id.toLowerCase()) ||
        typeof name !== 'string' || !name.trim() || names.has(name.trim())) {
      throw new Error('Invalid department mapping.')
    }
    groups.set(id.toLowerCase(), { id, name, hours: 0 })
    names.add(name.trim())
  }

  for (const row of rows) {
    // Check every submission reference, even when its savings are excluded.
    const group = typeof row.department_id === 'string' && groups.get(row.department_id.toLowerCase())
    if (!group) throw new Error('Unknown submission department.')
    if (row.status !== 'In use') continue
    group.hours += row.hours_saved_per_week
    if (!Number.isFinite(group.hours)) throw new Error('Invalid department hours total.')
  }

  return [...groups.values()].sort((a, b) =>
    a.name.localeCompare(b.name, 'en') || a.id.localeCompare(b.id, 'en'))
}

export function countByTool(rows: readonly AnalyticsRow[]) {
  // The shared tool union requires a bucket even for tools with no submissions.
  const counts: Record<AnalyticsRow['ai_tool'], number> = {
    ChatGPT: 0, Claude: 0, Copilot: 0, Gemini: 0, Other: 0,
  }
  for (const row of rows) counts[row.ai_tool] += 1

  return Object.entries(counts)
    .map(([tool, count]) => ({ tool, count }))
    .sort((a, b) => b.count - a.count || a.tool.localeCompare(b.tool, 'en'))
}
