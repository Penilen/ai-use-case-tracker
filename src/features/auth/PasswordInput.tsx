import { useState, type ComponentProps } from 'react'

type PasswordProps = ComponentProps<'input'> & { id: string }

export default function PasswordInput({ id, ...props }: PasswordProps) {
  const [visible, setVisible] = useState(false)
  const action = visible ? 'Hide' : 'Show'

  return (
    <div className="password-control">
      {/* Keep the same uncontrolled input and autofill hint when toggling visibility. */}
      <input {...props} id={id} type={visible ? 'text' : 'password'}
        autoCapitalize="none" spellCheck={false} />
      <button type="button" className="reveal" aria-controls={id}
        aria-label={`${action} ${id === 'confirm' ? 'confirm password' : 'password'}`}
        onClick={() => setVisible(current => !current)}>
        {action}
      </button>
    </div>
  )
}
