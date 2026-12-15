import { useEffect, useState } from 'react'
import { getDepartments } from '../../lib/departments'
import PageTitle from '../../components/PageTitle'
import { listAnalyticsRows } from './analytics'
import { statuses } from '../use-cases/useCases'
import { countByStatus, countByTool, hoursByDepartment, totalWeeklyHours } from './metrics'
import './analytics.css'

type Metrics = {
  total: number
  departments: ReturnType<typeof hoursByDepartment>
  counts: ReturnType<typeof countByStatus>
  tools: ReturnType<typeof countByTool>
}

const hours = new Intl.NumberFormat('en', { maximumFractionDigits: 2 })

function hourParts(total: number) {
  const value = total > 0 && total < 0.01 ? 'Less than 0.01' : hours.format(total)
  return { value, unit: value === '1' ? 'hour' : 'hours' }
}

export default function AnalyticsPage() {
  const [result, setResult] = useState<'loading' | 'error' | Metrics>('loading')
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
      <div role="status" aria-atomic="true">
        {result === 'loading' && 'Loading analytics…'}
        {metrics && <span className="sr-only">Analytics loaded.</span>}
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
      {metrics && <Dashboard metrics={metrics} />}
    </section>
  )
}

function Dashboard({ metrics }: { metrics: Metrics }) {
  const { counts, total, departments, tools } = metrics
  const submissions = statuses.reduce((sum, status) => sum + counts[status], 0)
  // Use submission counts as SVG path units to avoid rounded percentages.
  const segments = statuses.filter(status => counts[status] > 0).map((status, index, visible) => ({
    status,
    start: visible.slice(0, index).reduce((sum, key) => sum + counts[key], 0),
  }))
  const eligible = counts['In use']
  const weekly = hourParts(total)

  return (
    <div className="analytics-grid">
      <section className="weekly-savings">
        <h2>Total weekly hours saved</h2>
        {eligible ? (
          <div className="weekly-value">
            <strong>{weekly.value}</strong>
            <span>{weekly.unit} per week</span>
          </div>
        ) : (
          <strong>{submissions ? 'No submissions are marked “In use” yet.' : 'No use cases submitted yet.'}</strong>
        )}
        <div className="weekly-note">
          {eligible ? `Based on ${eligible.toLocaleString('en')} ${eligible === 1 ? 'submission' : 'submissions'} marked “In use”.`
            : 'Only submissions marked “In use” contribute to savings.'}
        </div>
      </section>

      <section className="status-summary">
        <h2>Use cases per status</h2>
        <div className="status-breakdown">
          <div className="status-ring">
            <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
              {!submissions && <circle cx="50" cy="50" r="42" stroke="var(--color-divider)" />}
              {segments.map(({ status, start }) => (
                <circle key={status} data-status={status} cx="50" cy="50" r="42"
                  pathLength={submissions} stroke="currentColor"
                  strokeDasharray={`${counts[status]} ${submissions}`} strokeDashoffset={-start} />
              ))}
              {/* Separate dark neighbors only when the line cannot obscure a small segment. */}
              {segments.length > 1 && segments.every(({ status }) => counts[status] / submissions > 0.01) &&
                segments.map(({ status, start }) => (
                  <line key={status} x1="86" x2="98" y1="50" y2="50" stroke="white"
                    strokeWidth="1" transform={`rotate(${start / submissions * 360} 50 50)`} />
                ))}
            </svg>
            <div>
              <strong className={submissions >= 10000 ? 'large-count' : undefined}>
                {submissions.toLocaleString('en')}
              </strong>{' '}
              {submissions === 1 ? 'submission' : 'submissions'}
            </div>
          </div>
          <dl>
            {statuses.map(status => (
              <div key={status}>
                <dt data-status={status}>{status}</dt>
                <dd>{counts[status].toLocaleString('en')}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Comparison title="Savings by department" note="Hours per week · In use only"
        rows={departments.map(({ id, name, hours }) => ({ id, name, value: hours }))}
        unit="hours" />
      <Comparison title="Most used AI tools" note="Submissions · All statuses"
        rows={tools.map(({ tool, count }) => ({ id: tool, name: tool, value: count }))}
        unit="submissions" />
    </div>
  )
}

type ComparisonProps = {
  title: string
  note: string
  rows: { id: string; name: string; value: number }[]
  unit: 'hours' | 'submissions'
}

function formattedHours(total: number) {
  const { value, unit } = hourParts(total)
  return value + ' ' + unit
}

function Comparison({ title, note, rows, unit }: ComparisonProps) {
  // Each panel has its own zero baseline and scale. Keep labels independent of bar width.
  const maximum = rows.reduce((max, row) => Math.max(max, row.value), 0)
  return (
    <section className="analytics-comparison" data-unit={unit}>
      <h2>{title}</h2>
      <div className="comparison-note">{note}</div>
      {!rows.length ? <p>No departments available.</p> : (
        <dl>
          {rows.map(({ id, name, value }) => (
            <div key={id}>
              <dt>{name}</dt>
              <dd>
                {unit === 'hours' ? formattedHours(value) : value.toLocaleString('en')}
                <span aria-hidden="true" className="comparison-track">
                  <span style={{ width: maximum ? `${value / maximum * 100}%` : '0%' }} />
                </span>
              </dd>
            </div>
          ))}
        </dl>
      )}
      <div className="comparison-footnote">
        {unit === 'hours'
          ? 'Savings are grouped by the department selected on each submission.'
          : 'Counts submitted use cases, not usage frequency or unique employees.'}
      </div>
    </section>
  )
}
