import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { getDepartments, type Department } from '../../lib/departments'
import { saveOwn, tools, validate, type Errors, type Fields, type UseCase } from './useCases'

type Props = {
  owner: string
  record?: UseCase
  onClose: (message: string) => void
}

export default function UseCaseForm({ owner, record, onClose }: Props) {
  const [departments, setDepartments] = useState<Department[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const busy = useRef(false)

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

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy.current || !departments?.length) return
    const form = event.currentTarget
    const data = new FormData(form)
    const fields = {
      title: String(data.get('title') ?? ''),
      problem: String(data.get('problem') ?? ''),
      tool: String(data.get('tool') ?? ''),
      department: String(data.get('department') ?? ''),
      hours: String(data.get('hours') ?? ''),
    }
    const issues = validate(fields, departments)
    setErrors(issues)
    setError('')
    const first = Object.keys(issues)[0]
    if (first) {
      form.querySelector<HTMLElement>('[name="' + first + '"]')?.focus()
      return
    }
    busy.current = true
    setSaving(true)
    try {
      await saveOwn(owner, fields, record?.id)
      onClose(record ? 'Use case updated.' : 'Use case created.')
    } catch {
      setError('Could not confirm the save. Check your connection and verify your use cases before retrying.')
    } finally {
      busy.current = false
      setSaving(false)
    }
  }

  function input(name: keyof Fields) {
    return {
      id: name, name, required: true,
      onChange: () => {
        if (errors[name]) setErrors(current => ({ ...current, [name]: undefined }))
      },
      'aria-invalid': !!errors[name],
      'aria-describedby': errors[name] ? name + '-error' : undefined,
    }
  }

  function feedback(name: keyof Fields) {
    return errors[name] && <span id={name + '-error'} role="alert">{errors[name]}</span>
  }

  return (
    <form noValidate onSubmit={submit}>
      {record && <div>
        Status: <span className="case-status" data-status={record.status}>{record.status}</span>
        {record.manager_comment && <div className="case-comment">Manager comment: {record.manager_comment}</div>}
      </div>}
      <fieldset className="field" disabled={saving}
        onPointerDown={event => { event.currentTarget.dataset.pointer = 'true' }}
        onKeyDown={event => { delete event.currentTarget.dataset.pointer }}
        onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) delete event.currentTarget.dataset.pointer
        }}
      >
        <label htmlFor="title">Title</label>
        <input {...input('title')} defaultValue={record?.title} />
        {feedback('title')}
        <label htmlFor="problem">Problem it solves</label>
        <textarea {...input('problem')} rows={4} defaultValue={record?.problem} />
        {feedback('problem')}
        <label htmlFor="tool">AI tool</label>
        <select {...input('tool')} defaultValue={record?.ai_tool ?? ''}>
          <option value="" disabled>Select an AI tool</option>
          {tools.map(tool => <option key={tool}>{tool}</option>)}
        </select>
        {feedback('tool')}
        <label htmlFor="department">Department</label>
        {/* Mount the prefilled select only once the matching UUID option exists. */}
        <select {...input('department')} key={departments?.length ?? -1}
          disabled={!departments?.length} defaultValue={record?.department_id ?? ''}>
          <option value="" disabled>Select a department</option>
          {departments?.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        {feedback('department')}
        {failed || departments?.length === 0 ? (
          <div role="alert">{failed ? 'Could not load departments.' : 'No departments available.'}
            <button type="button" onClick={() => {
              setFailed(false)
              setDepartments(null)
              setAttempt(value => value + 1)
            }}>Reload departments</button>
          </div>
        ) : !departments && <div role="status">Loading departments…</div>}
        <label htmlFor="hours">Hours saved per week</label>
        <input {...input('hours')} type="number" min="0" step="any" defaultValue={record?.hours_saved_per_week} />
        {feedback('hours')}
        <div className="case-actions">
          <button className="primary" type="submit" disabled={!departments?.length}>
            {saving ? 'Saving…' : record ? 'Save changes' : 'Create use case'}
          </button>
          <button type="button" onClick={() => onClose('')}>Cancel</button>
        </div>
      </fieldset>
      {error && <div role="alert">{error}</div>}
    </form>
  )
}
