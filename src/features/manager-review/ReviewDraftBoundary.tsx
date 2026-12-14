import { Outlet } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import { ReviewContext, useReviewState } from './reviewState'

function ReviewWorkspace() {
  const state = useReviewState()
  return <ReviewContext.Provider value={state}><Outlet /></ReviewContext.Provider>
}

export default function ReviewDraftBoundary() {
  const { profile } = useAuth()
  // ResolveAuth unmounts this branch on session replacement, logout or profile failure.
  // Only the same verified manager keeps state while RequireManager hides its outlet.
  return profile?.role === 'manager' ? <ReviewWorkspace key={profile.id} /> : <Outlet />
}
