import { useEffect, useState } from 'react'
import PageTitle from '../../components/PageTitle'
import { listAnalyticsRows } from './analytics'
import { totalWeeklyHours } from './metrics'
import './analytics.css'

type Result = 'loading' | 'error' | 'empty' | 'ineligible' | number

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
    listAnalyticsRows(signal).then(rows => {
      if (signal.aborted) return
      if (!rows.length) return setResult('empty')
      const total = totalWeeklyHours(rows)
      // An eligible submission can legitimately report zero savings.
      setResult(total === 0 && !rows.some(row => row.status === 'In use') ? 'ineligible' : total)
    }).catch(() => {
      if (!signal.aborted) setResult('error')
    })
    return () => controller.abort()
  }, [attempt])

  return (
    <section className="analytics">
      <PageTitle title="Analytics" />
      <h1>Analytics</h1>
      <h2>Total weekly hours saved</h2>
      <div role="status" aria-atomic="true">
        {result === 'loading' && 'Loading analytics…'}
        {result === 'empty' && 'No use cases submitted yet.'}
        {result === 'ineligible' && 'No submissions are marked “In use” yet.'}
        {typeof result === 'number' && <strong>{formatHours(result)}</strong>}
      </div>
      {result === 'error' && (
        <>
          <div role="alert">Could not load weekly savings.</div>
          <button type="button" onClick={() => {
            setResult('loading')
            setAttempt(previous => previous + 1)
          }}>Retry</button>
        </>
      )}
      <p>Only submissions marked “In use” contribute to weekly savings.</p>
    </section>
  )
}
