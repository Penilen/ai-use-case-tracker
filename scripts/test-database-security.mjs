import { randomBytes, randomUUID } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'
import { createInterface } from 'node:readline/promises'
import { createClient } from '@supabase/supabase-js'

const url = process.env.VITE_SUPABASE_URL
const key = process.env.VITE_SUPABASE_ANON_KEY
const base = process.env.TEST_EMAIL_BASE?.trim().toLowerCase()
const run = 'qa-' + randomUUID()
const missingId = randomUUID()
const results = { PASS: 0, FAIL: 0, BLOCKED: 0 }
// Preserve the full run UUID in a shorter form for Gmail's local-part limit.
const tag = BigInt('0x' + run.slice(3).replaceAll('-', '')).toString(36)
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i
const attempts = []
const submissions = new Map()
const inspect = new Set()
const users = []
let input

// SDK diagnostics may contain request details. Keep this CLI's output allowlisted.
console.warn = () => console.log('SDK warning (details suppressed)')
console.error = () => console.log('SDK error (details suppressed)')

class Failure extends Error {}
class Blocked extends Error {}
function check(condition, message) {
  if (!condition) throw new Failure(message)
}
function requireReady(condition, message) {
  if (!condition) throw new Blocked(message)
}
function report(state, name, reason = '') {
  results[state]++
  console.log(state, name, reason)
}

// Never log API responses, credentials or arbitrary exception text.
async function test(name, action, required = true) {
  try {
    await action()
    report('PASS', name)
  } catch (error) {
    const known = error instanceof Failure || error instanceof Blocked
    report(error instanceof Failure ? 'FAIL' : 'BLOCKED', name,
      known ? error.message : 'Unexpected client or transport error')
    if (required) throw new Blocked('Required check did not pass')
  }
}

function publicKey(ref) {
  if (/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) return true
  try {
    const parts = key.split('.')
    const claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString())
    return parts.length === 3 && claims.role === 'anon' && claims.ref === ref
  } catch {
    return false
  }
}

function client() {
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false,
      storageKey: randomUUID() },
    global: { fetch: (resource, options) => fetch(resource, {
      ...options, redirect: 'error', signal: AbortSignal.timeout(20000),
    }) },
  })
}

function alias(label) {
  const match = /^([a-z0-9]+(?:\.[a-z0-9]+)*)@gmail\.com$/.exec(base)
  const name = match?.[1].replaceAll('.', '')
  requireReady(name && name.length >= 6 && name.length <= 30,
    'TEST_EMAIL_BASE must be an untagged personal Gmail address')
  return name + '+qa-' + tag + '-' + label[0] + '@gmail.com'
}

function available(response) {
  const { status, error } = response
  requireReady(status !== 429, 'Rate limited. Stop and wait before retrying')
  requireReady(status && status < 500 && status !== 408 &&
    !(status === 401 && error?.code !== '42501') &&
    !['PGRST301', 'PGRST303'].includes(error?.code), 'Check connectivity, session or API availability')
}

async function rows(query) {
  const response = await query
  available(response)
  check(!response.error, 'Expected a successful row response')
  requireReady(Array.isArray(response.data), 'Missing row representation')
  return response.data
}
async function one(query) {
  const data = await rows(query)
  check(data.length === 1, 'Expected exactly one row')
  return data[0]
}

const profile = user => one(user.db.from('profiles').select().eq('id', user.id))
const cases = user => rows(user.db.from('use_cases').select().eq('user_id', user.id).order('id'))
const row = (user, id) => one(user.db.from('use_cases').select().eq('id', id))
const patch = (user, id, values) => user.db.from('use_cases').update(values).eq('id', id)
function remove(actor, id) {
  const owner = submissions.get(id)
  check(owner && users.includes(owner), 'Deletion target is not allowlisted')
  return actor.db.from('use_cases').delete().eq('id', id).eq('user_id', owner.id).eq('problem', run)
}

// Read through the authorized owner, including after unexpected successes.
async function denied(snapshot, write, expected = '42501') {
  const before = await snapshot()
  let response
  try {
    response = await write()
  } finally {
    check(isDeepStrictEqual(await snapshot(), before), 'Persisted data changed')
  }
  available(response)
  if (expected === 'filtered') {
    requireReady(response.error || Array.isArray(response.data), 'Missing filtered row representation')
    check(!response.error && Array.isArray(response.data) && response.data.length === 0,
      'Expected RLS to filter the known row')
  } else {
    check(response.error?.code === expected, 'Expected database rejection ' + expected)
  }
}

const invalidCases = [
  ['Whitespace-only name', { full_name: ' \t\n' }],
  ['Missing name', { full_name: undefined }],
  ['Non-string name', { full_name: 42 }],
  ['Missing department', { department_id: undefined }],
  ['Non-string department', { department_id: 42 }],
  ['Malformed department UUID', { department_id: 'invalid-uuid' }],
  ['Unknown department UUID', { department_id: missingId }],
]

async function register(label, department, invalid = false) {
  const db = client()
  const email = alias(label)
  const password = randomBytes(32).toString('base64url') + 'aB7!'
  const data = { full_name: run + ' ' + label, department_id: department, role: 'manager' }
  const signup = async (metadata, probe) => {
    const attempt = { email, probe, ids: new Set() }
    attempts.push(attempt)
    console.log('Signup', label, probe, new Date().toISOString())
    const result = await db.auth.signUp({ email, password, options: { data: metadata } })
    for (const id of [result.data?.user?.id, result.data?.session?.user?.id]) {
      if (uuid.test(id)) attempt.ids.add(id)
    }
    requireReady(result.error?.status !== 429 && !result.error?.code?.startsWith('over_'),
      'Signup rate limited. No automatic retry')
    return result
  }
  if (invalid) {
    // Undefined properties are omitted by JSON serialization.
    for (const [probe, bad] of invalidCases) {
      const result = await signup({ ...data, ...bad }, probe)
      check(!result.data?.user && !result.data?.session, 'Invalid signup returned an identity: ' + probe)
      // Provisional only. B must register with this alias and all seven log causes must match.
      const { error } = result
      const candidateRejection = error?.status === 500 && (
        error.code === 'unexpected_failure' ||
        (error.name === 'AuthRetryableFetchError' && error.code === undefined)
      )
      requireReady(candidateRejection, 'Inconclusive signup rejection: ' + probe)
    }
  }
  const { data: auth, error } = await signup(data, 'valid metadata with manager claim')
  requireReady(!error && auth.session && uuid.test(auth.user?.id) && auth.user.email === email,
    'Valid signup unavailable. Check email settings, limits and Auth logs')
  const user = { db, id: auth.user.id, label }
  users.push(user)
  console.log('Created', label, user.id)
  const identity = await db.auth.getUser()
  requireReady(!identity.error && identity.data.user, 'Session identity unavailable')
  check(identity.data.user.id === user.id && identity.data.user.email === email, 'Unexpected session identity')
  const p = await profile(user)
  check(p.id === user.id && p.full_name === data.full_name && p.department_id === department &&
    p.role === 'employee' && !!p.created_at, 'Profile mismatch or signup role escalation')
}

async function privateSchema(db) {
  const response = await db.schema('private').rpc('is_manager')
  available(response)
  check(response.status === 406 && response.error?.code === 'PGRST106',
    'Expected explicit rejection of the private schema')
}

async function main() {
  const ref = /^https:\/\/([a-z0-9]+)\.supabase\.co\/?$/.exec(url)?.[1]
  requireReady(ref && publicKey(ref), 'Expected hosted Supabase URL and matching anon or publishable key')
  alias('manager')
  requireReady(process.stdin.isTTY, 'Use an interactive terminal')
  input = createInterface({ input: process.stdin, output: process.stdout })
  console.log('Project', ref, 'Run', run)
  requireReady(await input.question('Type the project reference to create synthetic test data: ') === ref,
    'Project not confirmed')
  console.log('Gmail alias suffixes: +qa-' + tag + '-{a,b,m}@gmail.com')
  requireReady(await input.question('Type controlled to confirm you control TEST_EMAIL_BASE: ') === 'controlled',
    'Mailbox control not confirmed')
  const anon = client()
  const departments = db => rows(db.from('departments').select().order('id'))
  let list
  await test('Anonymous department list', async () => {
    list = await departments(anon)
    check(!list.some(d => d.id === missingId), 'Fixture UUID collision')
    for (const name of ['Sales', 'Marketing', 'Finance', 'HR', 'IT']) {
      check(list.some(d => d.name === name && d.id), 'Missing seed department')
    }
  })
  const dept = name => list.find(d => d.name === name).id
  for (const [label, name] of [['a', 'Sales'], ['b', 'Marketing'], ['manager', 'HR']]) {
    await test(label + ' signup, isolated session, profile and ignored manager claim',
      () => register(label, dept(name), label === 'b'))
  }
  console.log('Match all seven B rejections in order against Auth and Postgres logs.')
  await test('Seven invalid metadata cases rejected and B address reusable', async () => {
    requireReady(await input.question('Type verified only if all seven causes are confirmed: ') === 'verified',
      'Generic Auth errors alone cannot establish the cause')
  }, false)
  const [a, b, m] = users
  check(new Set(users.map(u => u.id)).size === 3, 'Account IDs must be distinct')
  const payload = u => ({
    user_id: u.id, title: run + ' ' + u.label, problem: run, ai_tool: 'ChatGPT',
    department_id: dept('IT'), hours_saved_per_week: 0,
  })
  async function create(u) {
    const values = payload(u)
    const response = await u.db.from('use_cases').insert(values).select()
    if (!response.error && Array.isArray(response.data)) {
      for (const result of response.data) {
        if (uuid.test(result.id)) submissions.set(result.id, u)
      }
    }
    const item = await one(response)
    check(submissions.get(item.id) === u, 'Missing or invalid submission UUID')
    console.log('Created submission', u.label, item.id)
    check(!!item.id && !!item.created_at && item.updated_at === item.created_at &&
      item.status === 'Idea' && item.manager_comment === null &&
      Object.entries(values).every(([k, v]) => item[k] === v) &&
      isDeepStrictEqual(await row(u, item.id), item), 'Incorrect initial persisted values')
    return item.id
  }
  let id
  await test('Employee create, read, independent department, zero hours and defaults',
    async () => { id = await create(a) })
  await test('Employee update and timestamp maintenance', async () => {
    const old = await row(a, id)
    await one(patch(a, id, { hours_saved_per_week: 1.5 }).select())
    const saved = await row(a, id)
    check(saved.hours_saved_per_week === 1.5 && saved.created_at === old.created_at &&
      Date.parse(saved.updated_at) > Date.parse(old.updated_at), 'Update or timestamps incorrect')
  })
  for (const [table, target] of [['profiles', a.id], ['use_cases', id]]) {
    await test('Anonymous read denied: ' + table, async () => {
      const r = await anon.from(table).select().eq('id', target)
      available(r)
      check(r.error?.code === '42501', 'Expected permission denial')
    })
    await test('Peer read filtered: ' + table, async () => {
      await one(a.db.from(table).select().eq('id', target))
      await profile(b)
      check((await rows(b.db.from(table).select().eq('id', target))).length === 0, 'Peer data visible')
    })
  }
  const saved = () => row(a, id)
  const allCases = () => Promise.all(users.map(cases))
  await test('Anonymous insert denied', () => denied(allCases, () => anon.from('use_cases').insert(payload(a))))
  await test('Anonymous update denied', () => denied(saved, () => anon.from('use_cases').update({ title: run }).eq('id', id)))
  await test('Anonymous delete denied', () => denied(saved, () => remove({ db: anon }, id)))
  await test('Peer update filtered', () => denied(saved, () => patch(b, id, { title: run }).select(), 'filtered'))
  await test('Peer delete filtered', () => denied(saved, () => remove(b, id).select(), 'filtered'))
  await test('Employee cannot change profile', () => denied(() => profile(a),
    () => a.db.from('profiles').update({ full_name: run }).eq('id', a.id)))
  await test('Direct profile insert denied', () => denied(() => profile(a),
    () => a.db.from('profiles').insert({ id: a.id, full_name: run, department_id: dept('HR') })))
  await test('Direct profile delete denied', () => denied(() => profile(b),
    () => b.db.from('profiles').delete().eq('id', b.id)))
  await test('Employee cannot promote self', () => denied(() => profile(a),
    () => a.db.from('profiles').update({ role: 'manager' }).eq('id', a.id)))

  for (const [label, db] of [['Anonymous', anon], ['Employee', a.db]]) {
    await test(label + ' private schema excluded', () => privateSchema(db))
    await test(label + ' department read', async () => {
      check(isDeepStrictEqual(await departments(db), list), 'Department list changed')
    })
    const snapshot = () => departments(anon)
    const table = () => db.from('departments')
    await test(label + ' department insert denied', () => denied(snapshot, () => table().insert({ name: run })))
    // Require a privilege error even with a nonexistent target. Never delete a seed.
    await test(label + ' department update denied', () => denied(snapshot,
      () => table().update({ name: run }).eq('id', missingId)))
    await test(label + ' department delete denied', () => denied(snapshot,
      () => table().delete().eq('id', missingId)))
  }

  const stamp = '2000-01-01T00:00:00Z'
  const protectedFields = { id: randomUUID(), created_at: stamp, updated_at: stamp }
  for (const [key, value] of Object.entries({ ...protectedFields, user_id: b.id })) {
    await test('Immutable ' + key, () => denied(saved, () => patch(a, id, { [key]: value })))
  }
  async function insertDenied(u, overrides, code) {
    return denied(allCases, () => u.db.from('use_cases').insert({ ...payload(u), ...overrides }), code)
  }
  for (const [key, value] of Object.entries({ ...protectedFields, status: 'Testing', manager_comment: run })) {
    await test('Restricted insert ' + key, () => insertDenied(a, { [key]: value }, '42501'))
  }
  await test('Cannot insert as peer', () => insertDenied(a, { user_id: b.id }, 'P0001'))
  for (const [key, value, code] of [
    ['title', ' \t\n'], ['problem', ''], ['ai_tool', 'Unknown'], ['hours_saved_per_week', -1],
    ['hours_saved_per_week', 'NaN'], ['hours_saved_per_week', 'Infinity'],
    ['department_id', missingId, '23503'], ['title', null, '23502'],
  ]) {
    await test('Constraint ' + key + ' ' + JSON.stringify(value),
      () => insertDenied(a, { [key]: value }, code ?? '23514'))
  }

  console.log('In Dashboard, promote ONLY the synthetic manager profile', m.id)
  requireReady(await input.question('Type promoted when ready: ') === 'promoted', 'Manager checks skipped')
  await test('Manual promotion and manager profile visibility', async () => {
    requireReady((await profile(m)).role === 'manager', 'Promotion not visible')
    const found = await rows(m.db.from('profiles').select().in('id', users.map(u => u.id)))
    check(found.length === 3 && found.every(p => p.role === (p.id === m.id ? 'manager' : 'employee')),
      'Incorrect profiles or roles')
  })
  await test('Manager private schema excluded', () => privateSchema(m.db))
  await test('Manager cannot promote peers', () => denied(() => profile(b),
    () => m.db.from('profiles').update({ role: 'manager' }).eq('id', b.id)))
  await test('Manager cannot create for another author', () => insertDenied(m, { user_id: a.id }, 'P0001'))
  await test('Manager cannot set initial status', () => insertDenied(m, { status: 'In use' }, '42501'))
  await test('Manager cannot set initial comment', () => insertDenied(m, { manager_comment: run }, '42501'))
  await test('Manager read and review', async () => {
    check(isDeepStrictEqual(await row(m, id), await saved()), 'Cannot read employee submission')
    await one(patch(m, id, { status: 'In use', manager_comment: run }).select())
    const updated = await saved()
    check(updated.status === 'In use' && updated.manager_comment === run, 'Review did not persist')
  })
  for (const [key, value] of [['status', 'Rejected'], ['manager_comment', null]]) {
    await test('Employee cannot change ' + key, () => denied(saved, () => patch(a, id, { [key]: value }), 'P0001'))
  }
  for (const [key, value] of Object.entries({
    title: run, problem: run + '-changed', ai_tool: 'Other', department_id: dept('Sales'), hours_saved_per_week: 9,
  })) {
    await test('Manager cannot change peer ' + key, () => denied(saved,
      () => patch(m, id, { [key]: value, status: 'Testing' }), 'P0001'))
  }
  await test('Manager cannot take ownership', () => denied(saved, () => patch(m, id, { user_id: m.id })))
  await test('Manager delete filtered', () => denied(saved, () => remove(m, id).select(), 'filtered'))
  await test('Invalid review status', () => denied(saved, () => patch(m, id, { status: 'Unknown' }), '23514'))
  await test('Manager own CRUD and review', async () => {
    const own = await create(m)
    await one(patch(m, own, { title: run, status: 'Testing' }).select())
    const current = await row(m, own)
    check(current.title === run && current.status === 'Testing', 'Manager own update missing')
    check((await one(remove(m, own).select('id'))).id === own, 'Manager own delete failed')
    check((await cases(m)).every(item => item.id !== own), 'Manager delete did not persist')
    submissions.delete(own)
  })
  await test('Employee delete', async () => {
    check((await one(remove(a, id).select('id'))).id === id, 'Unexpected deletion')
    check((await rows(m.db.from('use_cases').select().eq('id', id))).length === 0, 'Deleted row still visible')
    submissions.delete(id)
  })
}

async function cleanup() {
  for (const u of users) {
    await test('Cleanup submissions for ' + u.label, async () => {
      for (const item of await cases(u)) {
        if (submissions.get(item.id) !== u || item.user_id !== u.id || item.problem !== run) {
          inspect.add(uuid.test(item.id) ? item.id : 'unidentified row')
          continue
        }
        const removed = await one(remove(u, item.id).select('id'))
        check(removed.id === item.id, 'Unexpected cleanup result')
        submissions.delete(item.id)
      }
      const remaining = await cases(u)
      for (const item of remaining) inspect.add(uuid.test(item.id) ? item.id : 'unidentified row')
      check(remaining.length === 0, 'Inspect residual records before account cleanup')
    }, false)
    await test('Local sign-out ' + u.label, async () => {
      requireReady(!(await u.db.auth.signOut({ scope: 'local' })).error, 'Check session expiry')
    }, false)
  }
  if (submissions.size || inspect.size) report('BLOCKED', 'Manual submission inspection required')
}

function recoveryReport() {
  if (!attempts.length) return
  console.log('Manual cleanup — verify exact aliases and UUIDs in Dashboard. Run:', run)
  for (const { email, probe, ids } of attempts) {
    console.log('Auth attempt', '***' + email.slice(email.indexOf('+')), probe,
      ids.size ? [...ids].join(', ') : 'no confirmed UUID')
  }
  for (const id of new Set([...submissions.keys(), ...inspect])) console.log('Inspect submission:', id)
  console.log('Check for any unreported rows and a department named exactly', run)
  console.log('Remove only verified test records, then manually delete this run’s Auth accounts.')
}

try {
  await main()
} catch (error) {
  report(error instanceof Failure ? 'FAIL' : 'BLOCKED', 'Remaining checks',
    error instanceof Failure || error instanceof Blocked ? error.message : 'Unexpected client or transport error')
} finally {
  input?.close()
  try {
    await cleanup()
  } catch {
    report('BLOCKED', 'Cleanup interrupted. Inspect this run manually')
  } finally {
    recoveryReport()
  }
  console.log(results)
  process.exitCode = results.FAIL ? 1 : results.BLOCKED ? 2 : 0
}
