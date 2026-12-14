import { createContext, useContext, useRef, useState } from 'react'
import type { Department } from '../../lib/departments'
import { saveReview, type Filters, type ReviewDraft } from './managerReview'

export function useReviewState() {
  // Retain the selected label with its ID while the list reloads department options.
  const [filters, setFilters] = useState<{ status: Filters['status']; department: Department | null }>({
    status: '', department: null,
  })
  const [draft, setDraft] = useState<ReviewDraft | null>(null)
  const [notice, setNotice] = useState('')
  const [outcome, setOutcome] = useState<'idle' | 'saving' | 'conflict' | 'failed'>('idle')
  const busy = useRef(false)

  function close(message = '') {
    setDraft(null)
    setOutcome('idle')
    setNotice(message)
  }

  // A pending write belongs to this workspace, not the form that the guard may unmount.
  // Only an explicit submit starts a write. Revalidation never replays it.
  async function save() {
    if (!draft || busy.current || outcome === 'conflict') return
    busy.current = true
    setOutcome('saving')
    try {
      const result = await saveReview(draft)
      if (result === 'conflict') {
        setOutcome('conflict')
        return
      }
      const hidden = filters.status && filters.status !== draft.status
      close(hidden ? 'Review saved. This submission no longer matches your filters.' : 'Review saved.')
    } catch {
      setOutcome('failed')
    } finally {
      busy.current = false
    }
  }

  return { filters, setFilters, draft, setDraft, notice, setNotice, outcome, close, save }
}

export const ReviewContext = createContext<ReturnType<typeof useReviewState> | null>(null)

export function useReview() {
  const state = useContext(ReviewContext)
  if (!state) throw new Error('Review workspace required')
  return state
}
