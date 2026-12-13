import { Navigate, useSearchParams } from 'react-router'
import AuthLayout from './features/auth/AuthLayout'
import { useAuth } from './features/auth/AuthContext'
import LoginForm from './features/auth/LoginForm'
import RegistrationForm from './features/auth/RegistrationForm'
import SignOutButton from './features/auth/SignOutButton'

export default function App() {
  const { session, loading, error, profile } = useAuth()
  const [params] = useSearchParams()
  const registering = params.get('view') === 'register'

  if (session) {
    return (
      <AuthLayout title="Your account">
        {/* Clear the registration URL so sign-out returns to the default login view. */}
        {registering && <Navigate to="/" replace />}
        {loading ? <p role="status">Checking your account…</p>
          : error || !profile ? <p role="alert">You’re signed in, but your profile could not be loaded. Refresh to retry.</p>
          : <p role="status">You’re signed in. Your profile is ready.</p>}
        <SignOutButton />
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title={registering ? 'Create your account' : 'Sign in'}
      subtitle={registering ? 'Start documenting your AI-powered work.' : undefined}
    >
      {loading ? <p role="status">Checking your account…</p>
        : registering ? <RegistrationForm /> : <LoginForm />}
    </AuthLayout>
  )
}
