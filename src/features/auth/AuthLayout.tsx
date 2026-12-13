import type { ReactNode } from 'react'
import ProductName from '../../components/ProductName'

type AuthLayoutProps = {
  variant?: 'login' | 'register'
  title: string
  subtitle?: string
  children: ReactNode
}

export default function AuthLayout({ variant, title, subtitle, children }: AuthLayoutProps) {
  return (
    <main className="auth">
      <header className="auth-brand">
        <ProductName />
        <div className="brand-copy">
          <p className="brand-headline">Make AI <span>impact visible.</span></p>
          <p className="product-purpose">
            Document how your team uses AI, measure time savings and turn everyday improvements into actionable insights.
          </p>
        </div>
        <ol className="brand-steps">
          <li><span>01</span> Document</li>
          <li><span>02</span> Evaluate</li>
          <li><span>03</span> Measure</li>
        </ol>
      </header>
      <section className="auth-workspace" data-variant={variant} aria-labelledby="title">
        <h1 id="title">{title}</h1>
        {subtitle && <p className="auth-subtitle">{subtitle}</p>}
        {children}
      </section>
    </main>
  )
}
