import { useEffect, useState } from 'react'
import { getDepartments } from '../../lib/departments'
import PageTitle from '../../components/PageTitle'
import { listAnalyticsRows } from './analytics'
import { statuses } from '../use-cases/useCases'
import { countByStatus, countByTool, hoursByDepartment, totalWeeklyHours } from './metrics'
import './analytics.css'

type Result = 'loading' | 'error' | {
  total: number
  departments: ReturnType<typeof hoursByDepartment>
  counts: ReturnType<typeof countByStatus>
  tools: ReturnType<typeof countByTool>
}

const hours = new Intl.NumberFormat('en', { maximumFractionDigits: 2 })

function formatHours(total: number) {
  if (total > 0 && total < 0.01) return 'Less than 0.01 hours'
  const value = hours.format(total)
  return value + (value === '1' ? ' hour' : ' hours')
}

export default function AnalyticsPage() {
  const [result, setResult] = useState<Result>('loading')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    Promise.all([
      listAnalyticsRows(signal),
      getDepartments(signal, { requireComplete: true }),
    ]).then(([rows, departments]) => {
      if (signal.aborted) return
      // Publish all metrics together only after validating both reads.
      setResult({
        total: totalWeeklyHours(rows),
        counts: countByStatus(rows),
        departments: hoursByDepartment(rows, departments),
        tools: countByTool(rows),
      })
    }).catch(() => {
      if (signal.aborted) return
      controller.abort() // Stop the other read if it is still pending.
      setResult('error')
    })
    return () => controller.abort()
  }, [attempt])

  const metrics = typeof result === 'object' ? result : null
  return (
    <section className="analytics">
      <PageTitle title="Analytics" />
      <h1>Analytics</h1>
      <h2>Total weekly hours saved</h2>
      <div role="status" aria-atomic="true">
        {result === 'loading' && 'Loading analytics…'}
        {metrics && (metrics.counts['In use'] > 0
          ? <strong>{formatHours(metrics.total)}</strong>
          : statuses.some(status => metrics.counts[status] > 0)
            ? 'No submissions are marked “In use” yet.'
            : 'No use cases submitted yet.')}
      </div>
      {result === 'error' && (
        <>
          <div role="alert">Could not load analytics.</div>
          <button type="button" onClick={() => {
            setResult('loading')
            setAttempt(previous => previous + 1)
          }}>Retry</button>
        </>
      )}
      <p>Only submissions marked “In use” contribute to weekly savings.</p>
      {metrics && (
        <table>
          <caption>Use cases per status</caption>
          <thead>
            <tr><th scope="col">Status</th><th scope="col">Submissions</th></tr>
          </thead>
          <tbody>
            {statuses.map(status => (
              <tr key={status}>
                <th scope="row">{status}</th>
                <td>{metrics.counts[status]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {metrics && (
        <table className="department-savings">
          <caption>Weekly hours saved by department</caption>
          <thead>
            <tr><th scope="col">Department</th><th scope="col">Hours (In use only)</th></tr>
          </thead>
          <tbody>
            {metrics.departments.map(({ id, name, hours }) => (
              <tr key={id}>
                <th scope="row">{name}</th>
                <td>{formatHours(hours)}</td>
              </tr>
            ))}
            {!metrics.departments.length && (
              <tr><td colSpan={2}>No departments available.</td></tr>
            )}
          </tbody>
        </table>
      )}
      {metrics && (
        <table>
          <caption>
            Most used AI tools
            <span className="tool-count-note">
              Each submission counts once, across all statuses. Counts do not measure usage frequency or unique employees.
            </span>
          </caption>
          <thead>
            <tr><th scope="col">AI tool</th><th scope="col">Submissions</th></tr>
          </thead>
          <tbody>
            {metrics.tools.map(({ tool, count }) => (
              <tr key={tool}>
                <th scope="row">{tool}</th>
                <td>{count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
