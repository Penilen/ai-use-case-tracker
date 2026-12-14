import { supabase } from '../../lib/supabase'

export type Department = { id: string; name: string }
export type Fields = {
  fullName: string
  email: string
  department: string
  password: string
  confirm: string
}
export type Errors = Partial<Record<keyof Fields, string>>

export function passwordChecks(password: string) {
  return [
    { label: 'At least 8 characters', met: Array.from(password).length >= 8 },
    { label: 'Lowercase letter (a–z)', met: /[a-z]/.test(password) },
    { label: 'Uppercase letter (A–Z)', met: /[A-Z]/.test(password) },
    { label: 'Digit (0–9)', met: /[0-9]/.test(password) },
    // Supabase's symbol set is ASCII punctuation, excluding whitespace.
    { label: 'Symbol (e.g. !, @, #)', met: /[\x21-\x2f\x3a-\x40\x5b-\x60\x7b-\x7e]/.test(password) },
  ]
}

export function validate(fields: Fields, departments: Department[]) {
  const errors: Errors = {}
  if (!fields.fullName.trim()) errors.fullName = 'Enter your full name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())) {
    errors.email = 'Enter an email address such as name@example.com.'
  }
  if (!departments.some(item => item.id === fields.department)) {
    errors.department = 'Select your department.'
  }
  if (!fields.password) errors.password = 'Enter a password.'
  else if (passwordChecks(fields.password).some(check => !check.met)) {
    errors.password = 'Meet all five password requirements.'
  }
  if (!fields.confirm) errors.confirm = 'Confirm your password.'
  else if (fields.password !== fields.confirm) errors.confirm = 'The passwords do not match.'
  return errors
}

export async function getDepartments(signal: AbortSignal) {
  const { data, error } = await supabase.from('departments')
    .select('id, name').order('name').abortSignal(signal)
  if (error) throw error
  return data
}

export async function register(fields: Fields) {
  // The Auth trigger creates the profile and assigns the employee role.
  return supabase.auth.signUp({
    email: fields.email.trim(),
    password: fields.password,
    options: {
      data: { full_name: fields.fullName.trim(), department_id: fields.department },
    },
  })
}
