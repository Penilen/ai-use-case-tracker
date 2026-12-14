import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import PageTitle from '../../components/PageTitle'
import { getDepartments, type Department } from '../../lib/departments'
import { statuses } from '../use-cases/useCases'
import { listForReview, type Filters, type ReviewCase } from './managerReview'
import { useReview } from './reviewState'
import ReviewForm from './ReviewForm'
import '../use-cases/use-cases.css'
import './manager-review.css'

export default function ManagerReviewPage() {
  const { draft, notice, setNotice } = useReview()
  const heading = useRef<HTMLHeadingElement>(null)
  const confirmation = useRef<HTMLDivElement>(null)
  const title = draft ? 'Review use case' : 'Manager Review'
  // Focus the confirmed outcome before the list paints, independently of its requests.
  useLayoutEffect(() => { (confirmation.current ?? heading.current)?.focus() }, [title])

  return (
    <section className="cases manager-review">
      <PageTitle title={title} />
      <h1 ref={heading} tabIndex={-1}>{title}</h1>
      {notice && (
        <div className="review-confirmation">
          <div ref={confirmation} role="status" tabIndex={-1}>{notice}</div>
          <button type="button" aria-label="Dismiss review confirmation" onClick={() => {
            setNotice('')
            heading.current?.focus()
          }}>Dismiss</button>
        </div>
      )}
      {draft ? <ReviewForm draft={draft} /> : <Listing />}
    </section>
  )
}

function Listing() {
  const { filters, setFilters, notice, setNotice } = useReview()
  const { status, department } = filters
  const departmentId = department?.id ?? ''
  function change(next: typeof filters) {
    // A different filter invalidates the filter-specific explanation, not the save.
    if (notice) setNotice('Review saved.')
    setFilters(next)
  }
  const [departments, setDepartments] = useState<Department[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    getDepartments(signal).then(items => {
      if (!signal.aborted) setDepartments(items)
    }).catch(() => {
      if (!signal.aborted) setFailed(true)
    })
    return () => controller.abort()
  }, [attempt])

  return (
    <>
      <div className="review-filters">
        <div className="field">
          <label htmlFor="review-status">Status</label>
          <select id="review-status" value={status} onChange={event => {
            change({ department, status: statuses.find(value => value === event.target.value) ?? '' })
          }}>
            <option value="">All statuses</option>
            {statuses.map(value => <option key={value}>{value}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="review-department">Department</label>
          <select id="review-department" value={departmentId} disabled={!departments?.length}
            onChange={event => change({ status, department: departments?.find(item => item.id === event.target.value) ?? null })}>
            <option value="">All departments</option>
            {department && !departments?.some(item => item.id === departmentId) && (
              <option value={departmentId} disabled>{department.name}</option>
            )}
            {departments?.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </div>
        <button type="button" disabled={!status && !departmentId} onClick={() => {
          change({ status: '', department: null })
        }}>Clear filters</button>
      </div>
      {failed || departments?.length === 0 ? (
        <div role="alert">
          {failed ? 'Could not load departments.' : 'No departments available.'}
          <button type="button" onClick={() => {
            setDepartments(null)
            setFailed(false)
            setAttempt(value => value + 1)
          }}>Reload departments</button>
        </div>
      ) : !departments && <div role="status">Loading departments…</div>}
      {/* Reset only the results on filter changes so stale rows never appear under new filters. */}
      <Results key={status + ':' + departmentId} status={status} departmentId={departmentId} />
    </>
  )
}

function Results({ status, departmentId }: Filters) {
  const { setDraft, setNotice, notice } = useReview()
  const [rows, setRows] = useState<ReviewCase[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const filtered = status || departmentId

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    listForReview({ status, departmentId }, signal).then(items => {
      if (!signal.aborted) setRows(items)
    }).catch(() => {
      if (!signal.aborted) setFailed(true)
    })
    return () => controller.abort()
  }, [status, departmentId, attempt])

  if (failed) return (
    <div role="alert">
      {notice ? 'Could not refresh the list. Retry only reloads submissions.' : 'Could not load the complete submission list.'}
      <button type="button" onClick={() => {
        setFailed(false)
        setAttempt(value => value + 1)
      }}>Retry</button>
    </div>
  )
  if (!rows) return <div role="status">{filtered ? 'Filtering submissions…' : 'Loading submissions…'}</div>
  if (!rows.length) return (
    <div role="status">{filtered ? 'No submissions match these filters.' : 'No use cases submitted yet.'}</div>
  )

  return (
    <div className="review-table" role="region" aria-label="Submissions" tabIndex={0}>
      <table>
        <caption className="sr-only">Use cases, newest first</caption>
        <thead>
          <tr>
            <th scope="col">Title</th>
            <th scope="col">Author</th>
            <th scope="col">Department</th>
            <th scope="col">AI tool</th>
            <th scope="col" className="review-hours">Hours saved per week</th>
            <th scope="col">Status</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.id}>
              <th scope="row">{row.title}</th>
              <td>{row.author.full_name}</td>
              <td>{row.department.name}</td>
              <td>{row.ai_tool}</td>
              <td className="review-hours">{row.hours_saved_per_week}</td>
              <td><span className="case-status" data-status={row.status}>{row.status}</span></td>
              <td>
                <button type="button" aria-label={'Review ' + row.title} onClick={() => {
                  setNotice('')
                  setDraft({ record: row, status: row.status, comment: row.manager_comment ?? '' })
                }}>Review</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
