import { useEffect, useState } from 'react'
import { Link, Navigate, Outlet } from 'react-router'
import { useAuth } from './AuthContext'
import PageTitle from '../../components/PageTitle'
import AuthLayout from './AuthLayout'
import SignOutButton from './SignOutButton'

function LoadingAccount({ hasSession }: { hasSession: boolean }) {
  const [showRecovery, setShowRecovery] = useState(false)

  useEffect(() => {
    if (!hasSession) return
    // Delay only the recovery control. Authentication and guards run immediately.
    const timer = setTimeout(() => setShowRecovery(true), 1500)
    return () => clearTimeout(timer)
  }, [hasSession])

  return (
    <main className="account-loading">
      <PageTitle title="Checking your account" />
      <p role="status">Checking your account…</p>
      {hasSession && showRecovery && <SignOutButton />}
    </main>
  )
}

// Resolve the session and its profile before any route can redirect or show content.
export function ResolveAuth() {
  const { loading, session, profile, error } = useAuth()
  if (loading) return <LoadingAccount hasSession={!!session} />

  if (session && (error || !profile || profile.id !== session.user.id ||
    (profile.role !== 'employee' && profile.role !== 'manager'))) {
    return (
      <AuthLayout title="Profile unavailable">
        <p role="alert">We couldn’t verify your profile. Refresh to retry or sign out.</p>
        <SignOutButton />
      </AuthLayout>
    )
  }

  return <Outlet />
}

export function SignedOutOnly() {
  const { session } = useAuth()
  return session ? <Navigate to="/use-cases" replace /> : <Outlet />
}

export function RequireAuth() {
  const { session, profile } = useAuth()
  return session && profile ? <Outlet /> : <Navigate to="/login" replace />
}

export function RequireManager() {
  const { profile, revalidating } = useAuth()
  if (revalidating) return (
    <>
      <PageTitle title="Checking access" />
      <p role="status">Checking manager access…</p>
    </>
  )

  // RLS and database triggers independently enforce permissions on every data request.
  if (profile?.role === 'manager') return <Outlet />

  return (
    <>
      <PageTitle title="Access denied" />
      <h1>Access denied</h1>
      <p>This page is available to managers only.</p>
      <Link to="/use-cases">Go to My Use Cases</Link>
    </>
  )
}
