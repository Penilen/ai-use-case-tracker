import { createClient } from '@supabase/supabase-js'

// Vite embeds these values in the browser bundle, so only public keys belong here.
const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const key = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

if (!url) throw new Error('Missing VITE_SUPABASE_URL')
if (!key) throw new Error('Missing VITE_SUPABASE_ANON_KEY')

const projectRef = /^https:\/\/([a-z0-9]+)\.supabase\.co\/?$/.exec(url)?.[1]
if (!projectRef) {
  throw new Error('VITE_SUPABASE_URL must be a hosted Supabase project URL')
}

// Catch configuration mistakes only. Supabase verifies the token and enforces access.
function isPublicKey(value: string, ref: string): boolean {
  if (/^sb_publishable_[A-Za-z0-9_-]+$/.test(value)) return true

  // Legacy anon keys are JWTs whose project reference must match the configured URL.
  const parts = value.split('.')
  if (parts.length !== 3 || parts.some(part => !part)) return false

  try {
    const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const claims = JSON.parse(atob(payload))
    return claims.role === 'anon' && claims.ref === ref
  } catch {
    return false
  }
}

if (!isPublicKey(key, projectRef)) {
  throw new Error('VITE_SUPABASE_ANON_KEY must be a publishable key or this project’s anon JWT')
}

export const supabase = createClient(url, key)
