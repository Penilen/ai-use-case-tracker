import { useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../../lib/supabase'
import { AuthContext, type AuthState, type Profile } from './AuthContext'

const signedOut: AuthState = {
  session: null, user: null, profile: null, loading: false, revalidating: false, error: null,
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

const PROFILE_FRESH_MS = 5 * 60_000

// Compare session ownership across token rotations. These decoded fields never grant
// access or supply a role. Supabase validates the token on the profile request.
function sessionInfo(session: Session) {
  try {
    const parts = session.access_token.split('.')
    if (parts.length !== 3 || parts.some(part => !part)) return null
    const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const { sub, session_id, exp } = JSON.parse(atob(payload))
    if (!sub || sub !== session.user.id || typeof session_id !== 'string' || !session_id ||
      !Number.isFinite(exp)) return null
    const expires = Math.min(exp, session.expires_at ?? exp) * 1000
    if (expires > Date.now()) return { id: session_id, userId: sub, expires, token: session.access_token }
  } catch {
    // A malformed session must never reuse an earlier profile.
  }
  return null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ ...signedOut, loading: true })

  useEffect(() => {
    let active = true
    let receivedEvent = false
    let current: ReturnType<typeof sessionInfo> = null
    let verifiedUntil = 0
    let cancelLookup: (() => void) | undefined
    let expiryTimer: ReturnType<typeof setTimeout>
    let profileTimer: ReturnType<typeof setTimeout>

    function clearSession() {
      clearTimeout(expiryTimer)
      clearTimeout(profileTimer)
      cancelLookup?.()
      cancelLookup = undefined
      current = null
      verifiedUntil = 0
      setState(signedOut)
    }

    function verify(session: Session, expires: number) {
      if (Date.now() >= expires) return clearSession()
      clearTimeout(profileTimer)
      cancelLookup?.()
      const user = session.user
      const background = verifiedUntil > 0
      setState(previous => background
        ? { ...previous, session, user, revalidating: true }
        : { ...signedOut, session, user, loading: true })

      // Leave the synchronous auth callback before querying Supabase to avoid its auth lock.
      const controller = new AbortController()
      const { signal } = controller
      const timer = setTimeout(async () => {
        const result = await loadProfile(user.id, signal).catch(() => ({
          profile: null, error: 'Could not load your profile.',
        }))
        // An aborted request can still settle after sign-out or an identity change.
        if (signal.aborted) return
        cancelLookup = undefined
        if (Date.now() >= expires) return clearSession()

        verifiedUntil = 0
        if (result.profile) {
          // Only a successful read starts a new freshness window.
          verifiedUntil = Date.now() + PROFILE_FRESH_MS
          profileTimer = setTimeout(() => verify(session, expires), PROFILE_FRESH_MS)
        }
        setState({ ...signedOut, session, user, ...result })
      }, 0)

      cancelLookup = () => {
        clearTimeout(timer)
        controller.abort()
      }
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      // A late initial snapshot must never overwrite a newer auth event.
      if (!active || (event === 'INITIAL_SESSION' && receivedEvent)) return
      receivedEvent = true
      if (!session || event === 'SIGNED_OUT') return clearSession()
      const info = sessionInfo(session)
      if (!info) return clearSession()

      const sameSession = current && current.expires > Date.now() &&
        current.userId === info.userId && current.id === info.id
      const sameToken = sameSession && current?.token === info.token && current.expires === info.expires

      // Tab focus may replay SIGNED_IN. Join an in-flight check or reuse a fresh
      // result without moving its deadline. Failed checks remain retryable.
      const replay = event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED'
      if (sameToken && (cancelLookup || (replay && Date.now() < verifiedUntil))) return

      if (!sameSession) verifiedUntil = 0
      current = info
      clearTimeout(expiryTimer)
      expiryTimer = setTimeout(clearSession, info.expires - Date.now())
      verify(session, info.expires)
    })

    return () => {
      active = false
      subscription.unsubscribe()
      clearTimeout(expiryTimer)
      clearTimeout(profileTimer)
      cancelLookup?.()
    }
  }, [])

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>
}
