import { supabase } from '../../lib/supabase'
import type { Department } from '../../lib/departments'

export const tools = ['ChatGPT', 'Claude', 'Copilot', 'Gemini', 'Other'] as const

export const statuses = ['Idea', 'Testing', 'In use', 'Rejected'] as const
export type Status = typeof statuses[number]

export type UseCase = {
  id: string
  title: string
  problem: string
  ai_tool: typeof tools[number]
  department_id: string
  hours_saved_per_week: number
  status: Status
  manager_comment: string | null
}

export type Fields = { title: string; problem: string; tool: string; department: string; hours: string }
export type Errors = Partial<Record<keyof Fields, string>>

export function validate(fields: Fields, departments: Department[]) {
  const errors: Errors = {}
  if (!fields.title.trim()) errors.title = 'Enter a title.'
  if (!fields.problem.trim()) errors.problem = 'Describe the problem.'
  if (!tools.some(tool => tool === fields.tool)) errors.tool = 'Select an AI tool.'
  if (!departments.some(item => item.id === fields.department)) errors.department = 'Select a department.'
  const hours = fields.hours.trim()
  if (!hours || !Number.isFinite(Number(hours)) || Number(hours) < 0) {
    errors.hours = 'Enter zero or a positive number of hours.'
  }
  return errors
}

export async function listOwn(owner: string, signal: AbortSignal): Promise<UseCase[]> {
  // Managers can read all rows under RLS. This workspace always shows only their own.
  const { data, error } = await supabase.from('use_cases')
    .select('id, title, problem, ai_tool, department_id, hours_saved_per_week, status, manager_comment')
    .eq('user_id', owner).order('created_at', { ascending: false }).abortSignal(signal)
  if (error) throw error
  return data
}

export async function saveOwn(owner: string, fields: Fields, id?: string) {
  // Never spread a fetched record into a write. Review fields belong to manager review.
  const values = {
    title: fields.title.trim(),
    problem: fields.problem.trim(),
    ai_tool: fields.tool,
    department_id: fields.department,
    hours_saved_per_week: Number(fields.hours),
  }
  const table = supabase.from('use_cases')
  const mutation = id === undefined
    ? table.insert({ ...values, user_id: owner })
    : table.update(values).eq('id', id).eq('user_id', owner)
  // single() rejects zero affected rows, including records filtered out by RLS.
  const { data, error } = await mutation.select('id').single()
  if (error || !data?.id) throw new Error('Save was not confirmed.')
}

export async function deleteOwn(owner: string, id: string) {
  const { data, error } = await supabase.from('use_cases').delete()
    .eq('id', id).eq('user_id', owner).select('id').single()
  if (error || data?.id !== id) throw new Error('Deletion was not confirmed.')
}
