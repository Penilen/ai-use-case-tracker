import { createContext, useContext } from 'react'
import type { Session, User } from '@supabase/supabase-js'

export type Role = 'employee' | 'manager'

export type Profile = {
  id: string
  full_name: string
  department_id: string
  role: Role
  created_at: string
}

export type AuthState = {
  session: Session | null
  user: User | null
  // A session can remain valid while the profile is loading or unavailable.
  profile: Profile | null
  loading: boolean
  // Only previously verified, same-session access can continue during a refresh.
  revalidating: boolean
  error: string | null
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth() {
  const state = useContext(AuthContext)
  if (!state) throw new Error('useAuth must be used inside AuthProvider')
  return state
}
