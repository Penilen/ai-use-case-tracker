import { supabase } from '../../lib/supabase'
import { statuses, tools, type UseCase } from '../use-cases/useCases'

export type AnalyticsRow = Pick<UseCase,
  'id' | 'status' | 'ai_tool' | 'department_id' | 'hours_saved_per_week'
>

const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i
const batchSize = 500

function isAnalyticsRow(value: unknown): value is AnalyticsRow {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const row = value as Record<string, unknown>
  const hours = row.hours_saved_per_week
  return Object.keys(row).length === 5 &&
    typeof row.id === 'string' && uuid.test(row.id) &&
    typeof row.department_id === 'string' && uuid.test(row.department_id) &&
    statuses.some(status => status === row.status) &&
    tools.some(tool => tool === row.ai_tool) &&
    typeof hours === 'number' && Number.isFinite(hours) && hours >= 0
}

// Only a verified manager can interpret the RLS-visible rows as organization-wide data.
export async function listAnalyticsRows(signal: AbortSignal): Promise<AnalyticsRow[]> {
  const rows: AnalyticsRow[] = []
  const seen = new Set<string>()
  let total: number | undefined

  // Counts and unique IDs catch incomplete reads but cannot guarantee a single snapshot.
  do {
    signal.throwIfAborted()
    const { data, error, count } = await supabase.from('use_cases')
      .select('id, status, ai_tool, department_id, hours_saved_per_week', { count: 'exact' })
      .order('id', { ascending: true })
      .range(rows.length, rows.length + batchSize - 1)
      .abortSignal(signal)
    signal.throwIfAborted()
    if (
      error || !Array.isArray(data) || count == null || !Number.isSafeInteger(count) || count < 0 ||
      (total !== undefined && total !== count) || data.length > batchSize ||
      rows.length + data.length > count || (!data.length && rows.length < count)
    ) {
      throw new Error('Unable to retrieve complete analytics data.')
    }
    total = count
    for (const row of data) {
      if (!isAnalyticsRow(row) || seen.has(row.id.toLowerCase())) {
        throw new Error('Invalid analytics data.')
      }
      seen.add(row.id.toLowerCase())
      rows.push(row)
    }
    // A server cap may return fewer rows than requested. Advance only by rows received.
  } while (rows.length < total)

  signal.throwIfAborted()
  return rows
}
