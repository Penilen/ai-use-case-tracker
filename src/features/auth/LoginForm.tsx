import { useRef, useState, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import { supabase } from '../../lib/supabase'
import PasswordInput from './PasswordInput'

type Errors = { email?: string; password?: string }

// Vite embeds both values publicly. Only configure a dedicated grading account.
const demoEmail = import.meta.env.VITE_DEMO_MANAGER_EMAIL?.trim()
const demoPassword = import.meta.env.VITE_DEMO_MANAGER_PASSWORD

function loginError(error: unknown) {
  if (error && typeof error === 'object' && 'status' in error) {
    if (error.status === 429) return 'Too many attempts. Wait a few minutes and try again.'
    // Keep all credential rejections indistinguishable, including unknown accounts.
    if (typeof error.status === 'number' && error.status >= 400 && error.status < 500) {
      return 'Unable to sign in. Check your email and password and try again.'
    }
  }
  return 'Could not reach the sign-in service. Check your connection and try again.'
}

export default function LoginForm() {
  const [errors, setErrors] = useState<Errors>({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const submitting = useRef(false)

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    const form = event.currentTarget
    const email = form.elements.namedItem('email') as HTMLInputElement
    const password = form.elements.namedItem('password') as HTMLInputElement
    const address = email.value.trim()
    const issues: Errors = {}
    if (!address) issues.email = 'Enter your email address.'
    else if (email.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      issues.email = 'Enter a valid email address.'
    }
    // Existing credentials may predate the current registration policy.
    if (!password.value) issues.password = 'Enter your password.'
    setErrors(issues)
    setMessage('')
    if (issues.email || issues.password) {
      const first = issues.email ? email : password
      first.focus()
      return
    }

    submitting.current = true
    setBusy(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: address, password: password.value })
      if (error) setMessage(loginError(error))
    } catch (error) {
      setMessage(loginError(error))
    } finally {
      submitting.current = false
      setBusy(false)
    }
  }

  function clearError(field: keyof Errors) {
    setMessage('')
    setErrors(previous => ({ ...previous, [field]: undefined }))
  }

  return (
    <form noValidate onSubmit={submit}>
      <div className="field">
        <label htmlFor="email">Email address</label>
        <input id="email" name="email" type="email" autoComplete="username" required readOnly={busy}
          aria-invalid={!!errors.email} aria-describedby={errors.email ? 'email-error' : undefined}
          onChange={() => clearError('email')} />
        {errors.email && <p role="alert" id="email-error">{errors.email}</p>}
      </div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <PasswordInput id="password" name="password" autoComplete="current-password" required readOnly={busy}
          aria-invalid={!!errors.password} aria-describedby={errors.password ? 'password-error' : undefined}
          onChange={() => clearError('password')} />
        {errors.password && <p role="alert" id="password-error">{errors.password}</p>}
      </div>
      {message && <p role="alert">{message}</p>}
      <button type="submit" disabled={busy} aria-live="polite">
        {busy ? 'Signing in…' : 'Sign in'}
      </button>
      {!busy && <p>New employee? <Link to="/register">Create your own account</Link></p>}
      {demoEmail && demoPassword?.trim() && (
        <section aria-labelledby="demo-title" className="border-t border-divider pt-4 text-sm">
          <h2 id="demo-title" className="font-heading text-base font-semibold text-secondary">Demo manager</h2>
          <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1">
            <dt className="font-semibold">Email</dt>
            <dd className="select-all">{demoEmail}</dd>
            <dt className="font-semibold">Password</dt>
            <dd className="select-all whitespace-pre-wrap">{demoPassword}</dd>
          </dl>
        </section>
      )}
    </form>
  )
}
