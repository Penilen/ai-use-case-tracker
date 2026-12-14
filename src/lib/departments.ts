import { supabase } from './supabase'

export type Department = { id: string; name: string }

export async function getDepartments(signal: AbortSignal) {
  const { data, error } = await supabase.from('departments')
    .select('id, name').order('name').abortSignal(signal)
  if (error) throw error
  return data
}
