import ReviewDraftBoundary from './features/manager-review/ReviewDraftBoundary'
import ManagerReviewPage from './features/manager-review/ManagerReviewPage'
import MyUseCasesPage from './features/use-cases/MyUseCasesPage'
import { Link, Navigate, Route, Routes, useSearchParams } from 'react-router'
import PageTitle from './components/PageTitle'
import AppLayout from './components/AppLayout'
import { useAuth } from './features/auth/AuthContext'
import AuthLayout from './features/auth/AuthLayout'
import LoginForm from './features/auth/LoginForm'
import RegistrationForm from './features/auth/RegistrationForm'
import { RequireAuth, RequireManager, ResolveAuth, SignedOutOnly } from './features/auth/RouteGuards'
import SignOutButton from './features/auth/SignOutButton'

function Home() {
  const { session } = useAuth()
  const [params] = useSearchParams()
  if (session) return <Navigate to="/use-cases" replace />
  // Keep previously bookmarked registration links working.
  return <Navigate to={params.get('view') === 'register' ? '/register' : '/login'} replace />
}

function NotFound() {
  const { session } = useAuth()
  return (
    <AuthLayout title="Page not found">
      <p role="status">We couldn’t find that page.</p>
      {session ? <><Link to="/use-cases">Go to My Use Cases</Link><SignOutButton /></>
        : <Link to="/login">Go to sign in</Link>}
    </AuthLayout>
  )
}

function Placeholder({ title, description }: { title: string; description: string }) {
  return (
    <>
      <PageTitle title={title} />
      <h1>{title}</h1>
      <p>{description}</p>
    </>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<ResolveAuth />}>
        <Route index element={<Home />} />
        <Route element={<SignedOutOnly />}>
          <Route path="login" element={<AuthLayout variant="login" title="Sign in"><LoginForm /></AuthLayout>} />
          <Route path="register" element={
            <AuthLayout variant="register" title="Create your account" subtitle="Start documenting your AI-powered work.">
              <RegistrationForm />
            </AuthLayout>
          } />
        </Route>
        <Route element={<RequireAuth />}>
          <Route element={<AppLayout />}>
            <Route path="use-cases" element={<MyUseCasesPage />} />
            <Route element={<ReviewDraftBoundary />}>
              <Route element={<RequireManager />}>
                <Route path="manager/review" element={<ManagerReviewPage />} />
              </Route>
            </Route>
            <Route element={<RequireManager />}>
              <Route path="manager/analytics" element={
                <Placeholder title="Analytics" description="Reports on AI adoption and weekly time savings will be available in a later phase." />
              } />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
