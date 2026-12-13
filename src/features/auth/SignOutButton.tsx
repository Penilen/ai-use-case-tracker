import { useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { supabase } from '../../lib/supabase'

export default function SignOutButton({ icon }: { icon?: ReactNode }) {
  const navigate = useNavigate()
  const pending = useRef(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  async function signOut() {
    if (pending.current) return
    pending.current = true
    setBusy(true)
    setFailed(false)
    try {
      // AuthProvider handles SIGNED_OUT even if a profile lookup is still pending.
      const { error } = await supabase.auth.signOut()
      if (error) {
        setFailed(true)
        return
      }
      // Recovery pages such as /missing can remain visible after SIGNED_OUT.
      navigate('/login', { replace: true })
    } catch {
      setFailed(true)
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  return (
    <>
      {failed && <p role="alert">Could not sign out. Check your connection and try again.</p>}
      <button type="button" disabled={busy} onClick={signOut} aria-live="polite">
        {icon}
        {busy ? 'Signing out…' : 'Sign out'}
      </button>
    </>
  )
}
