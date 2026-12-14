import { useLayoutEffect, useRef, type ReactNode } from 'react'
import PageTitle from '../../components/PageTitle'
import ProductName from '../../components/ProductName'

type AuthLayoutProps = {
  variant?: 'login' | 'register'
  title: string
  subtitle?: string
  children: ReactNode
}

export default function AuthLayout({ variant, title, subtitle, children }: AuthLayoutProps) {
  const heading = useRef<HTMLHeadingElement>(null)
  const previous = useRef(variant)

  // Only transitions between public forms (including Back/Forward) reset orientation.
  useLayoutEffect(() => {
    if (previous.current && variant && previous.current !== variant) {
      window.scrollTo(0, 0)
      heading.current?.focus({ preventScroll: true })
    }
    previous.current = variant
  }, [variant])

  return (
    <main className="auth"
      // Text inputs can match :focus-visible even when clicked.
      onPointerDown={event => { event.currentTarget.dataset.pointer = 'true' }}
      onKeyDown={event => { delete event.currentTarget.dataset.pointer }}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) delete event.currentTarget.dataset.pointer
      }}>
      <PageTitle title={title} />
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
        <h1 id="title" ref={heading} tabIndex={-1}>{title}</h1>
        {subtitle && <p className="auth-subtitle">{subtitle}</p>}
        {children}
      </section>
    </main>
  )
}
