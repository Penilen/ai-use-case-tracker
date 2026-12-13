import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { useAuth } from '../features/auth/AuthContext'
import SignOutButton from '../features/auth/SignOutButton'
import ProductName from './ProductName'
import './AppLayout.css'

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
          <nav aria-label="Main" onClick={event => {
            if (open && event.target instanceof HTMLAnchorElement) dismiss()
          }}>
            <NavLink to="/use-cases">My Use Cases</NavLink>
            {manager && !revalidating && <>
              <NavLink to="/manager/review">Manager Review</NavLink>
              <NavLink to="/manager/analytics">Analytics</NavLink>
            </>}
          </nav>
          <div className="app-account">
            <p>{profile.full_name}</p>
            <p>{manager && revalidating ? 'Checking access…' : manager ? 'Manager' : 'Employee'}</p>
            <SignOutButton />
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
