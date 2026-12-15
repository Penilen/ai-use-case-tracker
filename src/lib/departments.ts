import { supabase } from './supabase'

export type Department = { id: string; name: string }

export async function getDepartments(signal: AbortSignal, { requireComplete = false } = {}) {
  const { data, error, count } = await supabase.from('departments')
    .select('id, name', requireComplete ? { count: 'exact' } : {})
    .order('name').abortSignal(signal)
  if (error) throw error
  // A capped response could omit departments with no submissions and escape join validation.
  if (requireComplete && (!Array.isArray(data) || count !== data.length)) {
    throw new Error('Incomplete department list.')
  }
  return data
}
