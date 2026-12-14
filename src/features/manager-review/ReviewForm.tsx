import { useEffect, useState, type SubmitEvent } from 'react'
import { statuses } from '../use-cases/useCases'
import { isCurrentReview, type ReviewDraft } from './managerReview'
import { useReview } from './reviewState'

export default function ReviewForm({ draft }: { draft: ReviewDraft }) {
  const { setDraft, outcome, save, close } = useReview()
  const { record } = draft
  const [version, setVersion] = useState<'checking' | 'current' | 'stale' | 'failed'>('checking')
  const [attempt, setAttempt] = useState(0)
  const [invalid, setInvalid] = useState(false)
  const pending = outcome === 'saving'
  const conflict = version === 'stale' || outcome === 'conflict'

  // On opening or returning through the guard, verify without rebasing the draft.
  useEffect(() => {
    if (outcome === 'saving') return
    const controller = new AbortController()
    const { signal } = controller
    isCurrentReview(record, signal).then(current => {
      if (!signal.aborted) setVersion(current ? 'current' : 'stale')
    }).catch(() => {
      if (!signal.aborted) setVersion('failed')
    })
    return () => controller.abort()
  }, [record, attempt, outcome])

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || conflict || version !== 'current') return
    if (invalid || !statuses.includes(draft.status)) {
      setInvalid(true)
      return
    }
    // Invalidate the previous check even if consecutive failures are batched by React.
    setVersion('checking')
    setAttempt(value => value + 1)
    void save()
  }

  return (
    <form className="review-form" onSubmit={submit}>
      <dl>
        <dt>Title</dt><dd>{record.title}</dd>
        <dt>Author</dt><dd>{record.author.full_name}</dd>
        <dt>Problem</dt><dd>{record.problem}</dd>
        <dt>AI tool</dt><dd>{record.ai_tool}</dd>
        <dt>Department</dt><dd>{record.department.name}</dd>
        <dt>Hours saved per week</dt><dd>{record.hours_saved_per_week}</dd>
      </dl>
      <fieldset className="field" disabled={pending}>
        <label htmlFor="review-status">Status</label>
        <select id="review-status" required value={draft.status} aria-invalid={invalid}
          aria-describedby={invalid ? 'status-error' : undefined}
          onChange={event => {
            const status = statuses.find(value => value === event.target.value)
            setInvalid(!status)
            if (status) setDraft({ ...draft, status })
          }}>
          {statuses.map(status => <option key={status}>{status}</option>)}
        </select>
        {invalid && <span id="status-error" role="alert">Select a valid status.</span>}
        <label htmlFor="review-comment">Manager comment (optional)</label>
        <textarea id="review-comment" rows={4} value={draft.comment}
          onChange={event => setDraft({ ...draft, comment: event.target.value })} />
      </fieldset>
      {pending ? <div role="status">Saving review…</div> : conflict ? (
        <div role="alert">This submission changed or is no longer available. Copy any notes you need, then cancel and reopen the latest submission.</div>
      ) : version === 'failed' ? (
        <div role="alert">Could not verify the current submission.
          <button type="button" onClick={() => {
            setVersion('checking')
            setAttempt(value => value + 1)
          }}>Retry check</button>
        </div>
      ) : version === 'checking' && <div role="status">Checking submission…</div>}
      {outcome === 'failed' && <div role="alert">Could not confirm the save. Check the latest review before retrying.</div>}
      <div className="case-actions">
        <button type="submit" className="primary" disabled={pending || conflict || version !== 'current'}>Save review</button>
        <button type="button" disabled={pending} onClick={() => close()}>Cancel</button>
      </div>
    </form>
  )
}
