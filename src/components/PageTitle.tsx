import { useLayoutEffect } from 'react'

// Set titles from rendered content so guarded URLs cannot disclose a page before access resolves.
export default function PageTitle({ title }: { title: string }) {
  useLayoutEffect(() => {
    const product = document.title
    document.title = `${title} · ${product}`
    return () => { document.title = product }
  }, [title])

  return null
}
