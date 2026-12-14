import { useEffect, useRef, useState } from 'react'
import PageTitle from '../../components/PageTitle'
import { useAuth } from '../auth/AuthContext'
import UseCaseForm from './UseCaseForm'
import { deleteOwn, listOwn, type UseCase } from './useCases'
import './use-cases.css'

export default function MyUseCasesPage() {
  const { user } = useAuth()
  // A new identity must never inherit another owner's rows, draft or pending callbacks.
  return user ? <Workspace key={user.id} owner={user.id} /> : null
}

function Workspace({ owner }: { owner: string }) {
  const [editor, setEditor] = useState<UseCase | 'create' | null>(null)
  const [notice, setNotice] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const title = !editor ? 'My Use Cases' : editor === 'create' ? 'Create use case' : 'Edit use case'

  useEffect(() => { heading.current?.focus() }, [title])

  return (
    <section className="cases">
      <PageTitle title={title} />
      <h1 ref={heading} tabIndex={-1}>{title}</h1>
      {notice && <div role="status">{notice}</div>}
      {editor ? (
        <UseCaseForm owner={owner} record={editor === 'create' ? undefined : editor}
          onClose={message => { setNotice(message); setEditor(null) }} />
      ) : (
        <CaseList owner={owner} afterSave={!!notice} onEdit={item => { setNotice(''); setEditor(item) }} onNotice={setNotice} />
      )}
    </section>
  )
}

function CaseList({ owner, afterSave, onEdit, onNotice }: {
  owner: string
  afterSave: boolean
  onEdit: (item: UseCase | 'create') => void
  onNotice: (message: string) => void
}) {
  const [rows, setRows] = useState<UseCase[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [error, setError] = useState('')
  const busy = useRef(false)
  const createButton = useRef<HTMLButtonElement>(null)
  const focusAfterDelete = useRef(false)

  // Wait for the pending state to clear so the button can receive focus.
  useEffect(() => {
    if (!deleting && focusAfterDelete.current) {
      focusAfterDelete.current = false
      createButton.current?.focus()
    }
  }, [deleting, rows])

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    listOwn(owner, signal).then(items => {
      if (!signal.aborted) setRows(items)
    }).catch(() => {
      if (!signal.aborted) setFailed(true)
    })
    return () => controller.abort()
  }, [owner, attempt])

  async function remove(item: UseCase) {
    if (busy.current || !window.confirm('Delete “' + item.title + '”? This cannot be undone.')) return
    busy.current = true
    setDeleting(item.id)
    setError('')
    onNotice('')
    try {
      await deleteOwn(owner, item.id)
      focusAfterDelete.current = true
      setRows(current => current?.filter(row => row.id !== item.id) ?? null)
      onNotice('Use case deleted.')
    } catch {
      setError('Could not confirm deletion. Refresh to check the record before retrying.')
    } finally {
      busy.current = false
      setDeleting(null)
    }
  }

  return (
    <>
      <button ref={createButton} className="primary" disabled={!!deleting} onClick={() => onEdit('create')}>Create use case</button>
      {error && <div role="alert">{error}</div>}
      {failed ? (
        <div role="alert">
          {afterSave
            ? 'Your use case was saved, but the list could not be refreshed. Retry to reload the list.'
            : 'Could not load your use cases.'}
          <button onClick={() => {
            setFailed(false)
            setAttempt(value => value + 1)
          }}>Retry</button>
        </div>
      ) : !rows ? <div role="status">Loading use cases…</div>
        : !rows.length ? <div>No use cases yet.</div>
        : <ul>
          {rows.map(item => (
            <li key={item.id}>
              <h2>{item.title}</h2>
              <span>{item.ai_tool}</span>
              <span>{item.hours_saved_per_week} hours saved per week</span>
              <span className="case-status" data-status={item.status}>{item.status}</span>
              <div className="case-actions">
                <button disabled={!!deleting} aria-label={'Edit ' + item.title} onClick={() => onEdit(item)}>Edit</button>
                <button disabled={!!deleting} aria-label={'Delete ' + item.title} onClick={() => remove(item)}>
                  {deleting === item.id ? 'Deleting…' : 'Delete'}
                </button>
              </div>
              {item.manager_comment && <div className="case-comment">Manager comment: {item.manager_comment}</div>}
            </li>
          ))}
        </ul>}
    </>
  )
}
