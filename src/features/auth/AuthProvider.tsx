import { useEffect, useState, type ReactNode } from 'react'
import { supabase } from '../../lib/supabase'
import { AuthContext, type AuthState, type Profile } from './AuthContext'

const signedOut: AuthState = {
  session: null, user: null, profile: null, loading: false, error: null,
}

async function loadProfile(id: string, signal: AbortSignal) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, department_id, role, created_at')
    .eq('id', id)
    .abortSignal(signal)
    .maybeSingle<Omit<Profile, 'role'> & { role: unknown }>()

  if (error) throw error
  if (!data) return { profile: null, error: 'Your profile was not found.' }
  if (data.id !== id) return { profile: null, error: 'Profile identity mismatch.' }
  // Validate the database role at runtime. Users can edit their own auth metadata.
  if (data.role !== 'employee' && data.role !== 'manager') {
    return { profile: null, error: 'Your profile has an unsupported role.' }
  }

  const profile: Profile = { ...data, role: data.role }
  return { profile, error: null }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ ...signedOut, loading: true })

  useEffect(() => {
    let active = true
    let receivedEvent = false
    let cancelLookup: (() => void) | undefined

    // INITIAL_SESSION restores the stored session without a competing getSession() call.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      // A late initial snapshot must never overwrite a newer auth event.
      if (!active || (event === 'INITIAL_SESSION' && receivedEvent)) return
      receivedEvent = true
      cancelLookup?.()
      cancelLookup = undefined

      if (!session || event === 'SIGNED_OUT') {
        setState(signedOut)
        return
      }

      const user = session.user
      // Clear the previous role even on token refresh because it may have changed.
      setState({ ...signedOut, session, user, loading: true })

      // Leave the auth callback before making another Supabase request.
      // The client may still hold its auth lock until the callback returns.
      const controller = new AbortController()
      const { signal } = controller
      const timer = setTimeout(async () => {
        const result = await loadProfile(user.id, signal).catch(() => ({
          profile: null, error: 'Could not load your profile.',
        }))
        // A superseded request can still resolve after cancellation.
        if (!signal.aborted) setState({ session, user, loading: false, ...result })
      }, 0)

      cancelLookup = () => {
        clearTimeout(timer)
        controller.abort()
      }
    })

    return () => {
      // Unsubscribing alone leaves queued callbacks and profile requests in flight.
      active = false
      subscription.unsubscribe()
      cancelLookup?.()
    }
  }, [])

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>
}
