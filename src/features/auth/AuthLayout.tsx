import type { ReactNode } from 'react'

type AuthLayoutProps = { title: string; subtitle?: string; children: ReactNode }

export default function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <main className="auth">
      <header className="auth-brand">
        <p className="product-name">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
            <path d="M1 27V17l8-4v14zm11 0V11l8-4v20zm11 0V5l8-4v26z" />
          </svg>
          AI Use-Case Tracker
        </p>
        <div className="brand-copy">
          <p className="brand-headline">Make AI <span>impact visible.</span></p>
          <p className="product-purpose">
            Document how your team uses AI, measure time savings and turn everyday improvements into actionable insights.
          </p>
        </div>
        <ol className="brand-steps">
          <li><span>01</span> — Document</li>
          <li><span>02</span> — Evaluate</li>
          <li><span>03</span> — Measure</li>
        </ol>
      </header>
      <section className="auth-workspace" aria-labelledby="title">
        <h1 id="title">{title}</h1>
        {subtitle && <p className="auth-subtitle">{subtitle}</p>}
        {children}
      </section>
    </main>
  )
}
