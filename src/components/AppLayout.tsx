import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { useAuth } from '../features/auth/AuthContext'
import SignOutButton from '../features/auth/SignOutButton'
import ProductName from './ProductName'
import './AppLayout.css'

const paths = {
  documents: 'M8 3h9l4 4v11H8z M16 3v5h5 M4 7v15h13',
  review: 'M9 5H5v16h14V5h-4 M9 3h6v4H9z M8.5 13l2.5 2.5L16 11',
  analytics: 'M3 3v18h18 M8 17v-5 M13 17V6 M18 17V9',
  logout: 'M10 4H4v16h6 M9 12h12 M16 7l5 5-5 5',
}

function WorkspaceIcon({ name }: { name: keyof typeof paths }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={paths[name]} />
    </svg>
  )
}

function initials(name: string) {
  const words = name.trim().split(/\s+/)
  const ends = words.length > 1 ? [words[0], words[words.length - 1]] : words
  // Keep combining marks and multi-code-point initials together.
  if (typeof Intl.Segmenter !== 'function') {
    return ends.map(word => Array.from(word)[0]).join('').toUpperCase()
  }
  const segmenter = new Intl.Segmenter()
  return ends.map(word => segmenter.segment(word).containing(0)?.segment).join('').toUpperCase()
}

export default function AppLayout() {
  const { profile, revalidating } = useAuth()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const main = useRef<HTMLElement>(null)

  // Move focus on page changes, including Back and Forward, without stealing initial focus.
  const previousPath = useRef(pathname)
  useEffect(() => {
    if (previousPath.current !== pathname) main.current?.focus()
    previousPath.current = pathname
  }, [pathname])

  function dismiss() {
    setOpen(false)
    trigger.current?.focus()
  }

  if (!profile) return null
  const manager = profile.role === 'manager'

  return (
    <div className="app-layout">
      <a className="skip-link" href="#content">Skip to content</a>
      <header className="app-sidebar" onKeyDown={event => {
        if (open && event.key === 'Escape') dismiss()
      }}>
        <div className="app-brand">
          <ProductName />
          <button type="button" className="menu-trigger" ref={trigger}
            aria-expanded={open} aria-controls="app-menu" onClick={() => setOpen(!open)}>
            Menu
          </button>
        </div>
        <div id="app-menu" className={open ? 'expanded' : undefined}>
          <p className="workspace-label">Workspace</p>
          <nav aria-label="Main" onClick={event => {
            if (open && event.target instanceof Element && event.target.closest('a')) dismiss()
          }}>
            <NavLink to="/use-cases"><WorkspaceIcon name="documents" />My Use Cases</NavLink>
            {manager && !revalidating && <>
              <NavLink to="/manager/review"><WorkspaceIcon name="review" />Manager Review</NavLink>
              <NavLink to="/manager/analytics"><WorkspaceIcon name="analytics" />Analytics</NavLink>
            </>}
          </nav>
          <div className="app-account">
            <span className="app-avatar" aria-hidden="true">{initials(profile.full_name)}</span>
            <div className="app-identity">
              <p dir="auto">{profile.full_name}</p>
              <p>{manager && revalidating ? 'Checking access…' : manager ? 'Manager' : 'Employee'}</p>
            </div>
            <SignOutButton icon={<WorkspaceIcon name="logout" />} />
          </div>
        </div>
      </header>
      <main id="content" tabIndex={-1} ref={main} onFocus={() => setOpen(false)}>
        <Outlet />
      </main>
      <footer>
        <a href="https://github.com/Penilen/ai-use-case-tracker">Project repository on GitHub</a>
      </footer>
    </div>
  )
}
