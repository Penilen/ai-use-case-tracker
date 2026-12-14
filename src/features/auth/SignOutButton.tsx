import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { supabase } from '../../lib/supabase'

export default function SignOutButton({ icon }: { icon?: ReactNode }) {
  const navigate = useNavigate()
  const pending = useRef(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  const button = useRef<HTMLButtonElement>(null)
  const restoreFocus = useRef(false)

  useLayoutEffect(() => {
    // Disabling a focused button can drop focus to the body. Respect any subsequent user action.
    if (busy && restoreFocus.current) {
      const cancel = () => { restoreFocus.current = false }
      document.addEventListener('focusin', cancel)
      document.addEventListener('pointerdown', cancel, true)
      return () => {
        document.removeEventListener('focusin', cancel)
        document.removeEventListener('pointerdown', cancel, true)
      }
    }
    if (failed && restoreFocus.current && document.activeElement === document.body) {
      button.current?.focus()
    }
  }, [busy, failed])

  async function signOut() {
    if (pending.current) return
    restoreFocus.current = document.activeElement === button.current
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
      <button ref={button} type="button" disabled={busy} onClick={signOut} aria-live="polite">
        {icon}
        {busy ? 'Signing out…' : 'Sign out'}
      </button>
    </>
  )
}
