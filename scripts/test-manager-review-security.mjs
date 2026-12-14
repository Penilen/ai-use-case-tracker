import { randomUUID } from 'node:crypto'
import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'
import { isDeepStrictEqual as equal } from 'node:util'
import { createClient } from '@supabase/supabase-js'

const url = process.env.VITE_SUPABASE_URL
const key = process.env.VITE_SUPABASE_ANON_KEY
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i
const sessions = []
const records = []
let stage = 'configuration'

// Only emit fixed diagnostics and synthetic identifiers, never raw SDK errors.
console.warn = console.error = () => console.log('SDK diagnostic suppressed')
class Failure extends Error {}
function check(ok) {
  if (!ok) throw new Failure()
}
function ready(ok) {
  if (!ok) throw new Error()
}
async function one(query) {
  const { data, error } = await query
  ready(!error && Array.isArray(data))
  check(data.length === 1)
  return data[0]
}

async function authenticate(input, role) {
  stage = role + ' authentication and profile'
  async function ask(label) {
    process.stdout.write(role + ' ' + label + ' (hidden): ')
    const answer = await input.question('')
    console.log()
    return answer
  }
  const email = (await ask('email')).trim().toLowerCase()
  const password = await ask('password')
  ready(email && password)
  const db = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: randomUUID() },
    global: { fetch: (resource, options) => fetch(resource, {
      ...options, redirect: 'error', signal: AbortSignal.timeout(20000),
    }) },
  })
  const login = await db.auth.signInWithPassword({ email, password })
  ready(!login.error && login.data.session)
  sessions.push(db)
  const identity = await db.auth.getUser()
  const id = identity.data.user?.id
  ready(!identity.error && uuid.test(id) && id === login.data.user.id && identity.data.user.email === email)
  const profile = await one(db.from('profiles').select('id,role,full_name').eq('id', id))
  ready(profile.id === id && profile.role === role && profile.full_name.trim())
  return { db, id, name: profile.full_name }
}

function target(query, record) {
  return query.eq('id', record.id).eq('user_id', record.owner.id)
}
const read = (r, actor = r.owner) => one(target(actor.db.from('use_cases').select(), r))
const update = (actor, r, values) => target(actor.db.from('use_cases').update(values), r).select()

async function create(owner, department) {
  const marker = 'mr-qa-' + randomUUID()
  const payload = { user_id: owner.id, title: marker, problem: marker, ai_tool: 'Gemini',
    department_id: department, hours_saved_per_week: 1 }
  // Keep the marker even if the insert commits but its response is lost.
  const record = { owner, marker }
  records.push(record)
  console.log('Synthetic marker', marker)
  const row = await one(owner.db.from('use_cases').insert(payload).select())
  ready(uuid.test(row.id) && row.user_id === owner.id && row.title === marker && row.problem === marker)
  record.id = row.id
  console.log('Synthetic record', row.id)
  check(equal(row, { ...row, ...payload, status: 'Idea', manager_comment: null }) &&
    row.updated_at && equal(await read(record), row))
  return record
}

async function persist(actor, r, values) {
  const before = await read(r)
  const saved = await one(update(actor, r, values).eq('updated_at', before.updated_at))
  const after = await read(r)
  check(after.updated_at && after.updated_at !== before.updated_at && equal(saved, after) &&
    equal(after, { ...before, ...values, updated_at: after.updated_at }))
  return after
}

async function denied(r, query, expected) {
  const before = await read(r)
  let response
  try {
    response = await query
  } finally {
    check(equal(before, await read(r)))
  }
  const { status, data, error } = response
  ready(status >= 200 && status < 500 && ![401, 408, 429].includes(status))
  if (error) {
    ready(['42501', 'P0001', '23514'].includes(error.code))
    console.log(stage, 'explicit rejection', error.code)
    check(error.code === expected)
  } else {
    ready(Array.isArray(data))
    console.log(stage, 'returned rows', data.length)
    check(expected === 'filtered' && data.length === 0)
  }
}

async function test(name, action) {
  stage = name
  await action()
  console.log('PASS', name)
}

async function run(employee, manager) {
  stage = 'department controls'
  const departments = await manager.db.from('departments').select('id').limit(2)
  ready(!departments.error && departments.data.length === 2 && departments.data.every(d => uuid.test(d.id)))
  const department = departments.data[0].id
  const alternateDepartment = departments.data[1].id
  ready(department !== alternateDepartment)
  stage = 'employee fixture'
  const r = await create(employee, department)
  const review = { status: 'In use', manager_comment: 'Synthetic review' }
  await test('MR-SEC-01', async () => {
    const { author, ...row } = await one(target(manager.db.from('use_cases')
      .select('*,author:profiles!user_id(full_name)'), r))
    check(author?.full_name === employee.name && equal(row, await read(r)))
  })
  await test('MR-SEC-02', () => persist(manager, r, review))
  await test('MR-SEC-03', async () => {
    const changes = { title: 'Changed', problem: 'Changed', ai_tool: 'Other',
      department_id: alternateDepartment, hours_saved_per_week: 2 }
    for (const [field, value] of Object.entries(changes)) {
      await denied(r, update(manager, r, { [field]: value }), 'P0001')
      await denied(r, update(manager, r, { [field]: value, status: 'Testing' }), 'P0001')
    }
  })
  await test('MR-SEC-04', () => denied(r, update(manager, r, { user_id: manager.id }), '42501'))
  await test('MR-SEC-05', () => denied(r, target(manager.db.from('use_cases').delete(), r).select(), 'filtered'))
  await test('MR-SEC-06', async () => {
    await denied(r, update(employee, r, { status: 'Rejected' }), 'P0001')
    await denied(r, update(employee, r, { manager_comment: null }), 'P0001')
  })
  await test('MR-SEC-07', () => denied(r, update(manager, r, { status: 'Unknown' }), '23514'))
  await test('MR-SEC-08', async () => {
    const own = await create(manager, department)
    await persist(manager, own, review)
  })
  await test('MR-CONC-01', async () => {
    const fresh = await create(employee, department)
    const original = await read(fresh, manager)
    check(equal(original, await read(fresh)))
    const latest = await persist(employee, fresh, { hours_saved_per_week: 3 })
    check(latest.updated_at !== original.updated_at && equal(await read(fresh, manager), latest))
    await denied(fresh, update(manager, fresh, review).eq('updated_at', original.updated_at), 'filtered')
    check(equal(await read(fresh), latest))
  })
}

async function cleanup() {
  for (const r of records) {
    try {
      const db = r.owner.db
      if (!r.id) {
        // Never infer deletion authority from a marker alone.
        const candidates = await db.from('use_cases').select('id').eq('user_id', r.owner.id)
          .eq('title', r.marker).eq('problem', r.marker)
        for (const row of candidates.data ?? []) {
          if (uuid.test(row.id)) console.log('Inspect possible residual ID', row.id)
        }
        throw new Error()
      }
      const removed = await one(target(db.from('use_cases').delete(), r).select('id'))
      const remaining = await db.from('use_cases').select('id').eq('id', r.id)
      check(removed.id === r.id && !remaining.error && remaining.data.length === 0)
      console.log('CLEANED', r.id)
    } catch {
      process.exitCode = 1
      console.log('CLEANUP UNCONFIRMED', r.id ?? r.marker)
    }
  }
  for (const db of sessions) {
    try {
      ready(!(await db.auth.signOut({ scope: 'local' })).error)
    } catch {
      process.exitCode = 1
      console.log('Local session sign-out unconfirmed')
    }
  }
}

try {
  ready(/^https:\/\/[a-z0-9]+\.supabase\.co\/?$/.test(url) && /^sb_publishable_[a-zA-Z0-9_-]+$/.test(key))
  ready(process.stdin.isTTY && process.stdout.isTTY)
  // Terminal mode disables echo. Discard readline rendering and disable history.
  const input = createInterface({ input: process.stdin, terminal: true, historySize: 0,
    output: new Writable({ write(_chunk, _encoding, done) { done() } }) })
  let employee, manager
  try {
    employee = await authenticate(input, 'employee')
    manager = await authenticate(input, 'manager')
    ready(employee.id !== manager.id)
  } finally {
    input.close()
  }
  await run(employee, manager)
} catch (error) {
  process.exitCode = 1
  console.log(error instanceof Failure ? 'FAIL' : 'INCONCLUSIVE', stage, '— stopping')
} finally {
  await cleanup()
}
