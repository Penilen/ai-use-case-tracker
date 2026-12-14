import { useEffect, useState } from 'react'
import PageTitle from '../../components/PageTitle'
import { getDepartments, type Department } from '../../lib/departments'
import { statuses, type Status } from '../use-cases/useCases'
import { listForReview, type Filters, type ReviewCase } from './managerReview'
import '../use-cases/use-cases.css'
import './manager-review.css'

export default function ManagerReviewPage() {
  const [status, setStatus] = useState<Status | ''>('')
  const [departmentId, setDepartmentId] = useState('')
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
    <section className="cases manager-review">
      <PageTitle title="Manager Review" />
      <h1>Manager Review</h1>
      <div className="review-filters">
        <div className="field">
          <label htmlFor="review-status">Status</label>
          <select id="review-status" value={status} onChange={event => {
            setStatus(statuses.find(value => value === event.target.value) ?? '')
          }}>
            <option value="">All statuses</option>
            {statuses.map(value => <option key={value}>{value}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="review-department">Department</label>
          <select id="review-department" value={departmentId} disabled={!departments?.length}
            onChange={event => setDepartmentId(event.target.value)}>
            <option value="">All departments</option>
            {departments?.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </div>
        <button type="button" disabled={!status && !departmentId} onClick={() => {
          setStatus('')
          setDepartmentId('')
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
    </section>
  )
}

function Results({ status, departmentId }: Filters) {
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
      Could not load the complete submission list.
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
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
