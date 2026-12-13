import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { getDepartments, passwordChecks, register, validate, type Department, type Errors, type Fields } from './registration'

const labels = {
  fullName: 'Full name', email: 'Email address', department: 'Department',
  password: 'Password', confirm: 'Confirm password',
}

export default function RegistrationForm() {
  const [departments, setDepartments] = useState<Department[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [errors, setErrors] = useState<Errors>({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [success, setSuccess] = useState('')
  const [visible, setVisible] = useState({ password: false, confirm: false })
  const [checks, setChecks] = useState(() => passwordChecks(''))
  const submitting = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    getDepartments(signal).then(rows => {
      if (!signal.aborted) setDepartments(rows)
    }).catch(() => {
      if (!signal.aborted) setFailed(true)
    })
    return () => controller.abort()
  }, [attempt])

  const ready = !!departments?.length
  const departmentMessage = failed ? 'Could not load departments.'
    : departments === null ? 'Loading departments…'
    : !ready ? 'No departments are available.' : ''

  function retry() {
    setFailed(false)
    setDepartments(null)
    setAttempt(attempt + 1)
  }

  function showErrors(form: HTMLFormElement, issues: Errors) {
    setErrors(issues)
    if (!Object.keys(issues).length) return
    const first = form.elements.namedItem(Object.keys(issues)[0])
    if (first instanceof HTMLElement) first.focus()
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current || !departments?.length) return
    const form = event.currentTarget
    const fields = Object.fromEntries(new FormData(form)) as Fields
    // Password managers may fill the input without firing a change event.
    setChecks(passwordChecks(fields.password))
    const issues = validate(fields, departments)
    const email = form.elements.namedItem('email')
    if (email instanceof HTMLInputElement && email.validity.typeMismatch) {
      issues.email = 'Enter a valid email address.'
    }
    setMessage('')
    showErrors(form, issues)
    if (Object.keys(issues).length) return

    submitting.current = true
    setBusy(true)
    try {
      const { data, error } = await register(fields)
      if (error?.code === 'weak_password') {
        showErrors(form, { password: 'Choose a stronger password and try again.' })
      } else if (error?.code === 'email_address_invalid') {
        showErrors(form, { email: 'Check your email address and try again.' })
      } else if (error?.status === 429) {
        setMessage('Too many attempts. Wait a few minutes and try again.')
      } else if (error || !data.user) {
        setMessage('Unable to create an account. If you already have an account, please sign in.')
      } else {
        setSuccess(data.session ? 'Account created. Checking your session…'
          : 'Check your email for a confirmation link to finish registration.')
      }
    } catch {
      setMessage('Could not reach the registration service. Check your connection and try again.')
    } finally {
      submitting.current = false
      setBusy(false)
    }
  }

  function field(name: keyof Fields, type: 'text' | 'email' = 'text') {
    const issue = errors[name]
    const descriptions = [issue && name + '-error', name === 'password' && 'password-rules']
      .filter(Boolean).join(' ')
    const props = {
      id: name, name, required: true, 'aria-invalid': !!issue,
      'aria-describedby': descriptions || undefined,
      onChange: () => {
        setMessage('')
        setErrors(previous => ({
          ...previous, [name]: undefined,
          ...(name === 'password' ? { confirm: undefined } : {}),
        }))
      },
    }
    return (
      <div className="field">
        <label htmlFor={name}>{labels[name]}</label>
        {name === 'department' ? (
          <select {...props} disabled={!ready || busy} defaultValue="">
            <option value="" disabled>Select a department</option>
            {departments?.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        ) : name === 'password' || name === 'confirm' ? (
          <div className="password-control">
            {/* Keep the same uncontrolled input and autofill hint when toggling visibility. */}
            <input {...props} type={visible[name] ? 'text' : 'password'} readOnly={busy}
              onInput={name === 'password' ? event => setChecks(passwordChecks(event.currentTarget.value)) : undefined}
              autoComplete="new-password" autoCapitalize="none" spellCheck={false} />
            <button type="button" className="reveal" aria-controls={name}
              aria-label={`${visible[name] ? 'Hide' : 'Show'} ${name === 'confirm' ? 'confirm password' : 'password'}`}
              onClick={() => setVisible(current => ({ ...current, [name]: !current[name] }))}>
              {visible[name] ? 'Hide' : 'Show'}
            </button>
          </div>
        ) : (
          <input {...props} type={type} readOnly={busy} autoComplete={type === 'email' ? 'email' : 'name'} />
        )}
        {issue && <p role="alert" id={name + '-error'}>{issue}</p>}
        {name === 'password' && (
          <ul id="password-rules" aria-label="Password requirements" aria-live="polite">
            {checks.map(({ label, met }) => (
              <li key={label} className={met ? 'met' : undefined} aria-atomic="true">
                <span aria-hidden="true">{met ? '✓' : '○'}</span>
                <span className="sr-only">{met ? 'Met: ' : 'Required: '}</span>
                {label}
              </li>
            ))}
          </ul>
        )}
      </div>
    )
  }

  if (success) return <p role="status">{success}</p>

  return (
    <form noValidate onSubmit={submit}>
      {field('fullName')}
      {field('email', 'email')}
      {field('department')}
      {departmentMessage && (
        <div>
          <p role={failed || departments ? 'alert' : 'status'}>{departmentMessage}</p>
          {(failed || departments) && <button type="button" onClick={retry}>Reload departments</button>}
        </div>
      )}
      <div className="passwords">
        {field('password')}
        {field('confirm')}
      </div>
      {message && <p role="alert">{message}</p>}
      <button type="submit" disabled={!ready || busy} aria-live="polite">
        {busy ? 'Creating account…' : 'Create account'}
      </button>
    </form>
  )
}
