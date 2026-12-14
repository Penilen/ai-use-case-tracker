import { supabase } from '../../lib/supabase'
import type { Status, UseCase } from '../use-cases/useCases'

export type ReviewCase = UseCase & {
  user_id: string
  created_at: string
  updated_at: string
  author: { full_name: string }
  department: { name: string }
}

export type Filters = { status: Status | ''; departmentId: string }

function relatedName(value: unknown, field: 'full_name' | 'name'): string {
  // A missing or malformed embed must never be presented as a different author or department.
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const name: unknown = Reflect.get(value, field)
    if (typeof name === 'string' && name.trim()) return name
  }
  throw new Error('Invalid submission relationship')
}

export async function listForReview({ status, departmentId }: Filters, signal: AbortSignal) {
  const rows: ReviewCase[] = []
  const seen = new Set<string>()
  // A server row cap can return a short page even when more matches exist.
  const batchSize = 500
  let total: number | undefined
  do {
    signal.throwIfAborted()
    let query = supabase.from('use_cases').select(
      'id, user_id, title, problem, ai_tool, department_id, hours_saved_per_week, status, manager_comment, created_at, updated_at, author:profiles!user_id(full_name), department:departments!department_id(name)',
      { count: 'exact' },
    )
    if (status) query = query.eq('status', status)
    if (departmentId) query = query.eq('department_id', departmentId)

    const { data, error, count } = await query
      .order('created_at', { ascending: false }).order('id', { ascending: false })
      .range(rows.length, rows.length + batchSize - 1).abortSignal(signal)
    if (error) throw error
    if (
      count == null || !Number.isSafeInteger(count) || count < 0 ||
      (total !== undefined && count !== total) ||
      rows.length + data.length > count ||
      (!data.length && count > rows.length)
    ) {
      throw new Error('Incomplete submission list')
    }
    total = count
    for (const row of data) {
      if (seen.has(row.id)) throw new Error('Submission list changed during retrieval')
      seen.add(row.id)
      rows.push({
        ...row,
        author: { full_name: relatedName(row.author, 'full_name') },
        department: { name: relatedName(row.department, 'name') },
      })
    }
  } while (rows.length < total)
  return rows
}
