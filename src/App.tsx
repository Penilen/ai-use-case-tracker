import AuthLayout from './features/auth/AuthLayout'
import { useAuth } from './features/auth/AuthContext'
import RegistrationForm from './features/auth/RegistrationForm'

export default function App() {
  const { session, loading, error, profile } = useAuth()

  return (
    <AuthLayout
      title={session ? 'Your account' : 'Create your account'}
      subtitle={session ? undefined : 'Start documenting your AI-powered work.'}
    >
      {loading ? <p role="status">Checking your account…</p>
        : !session ? <RegistrationForm />
        : error || !profile ? <p role="alert">You’re signed in, but your profile could not be loaded. Refresh to retry.</p>
        : <p role="status">You’re signed in. Your profile is ready.</p>}
    </AuthLayout>
  )
}
