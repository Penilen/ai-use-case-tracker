import { randomUUID } from 'node:crypto'
import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'
import { isDeepStrictEqual as equal } from 'node:util'
import { createClient } from '@supabase/supabase-js'

const url = process.env.VITE_SUPABASE_URL
const key = process.env.VITE_SUPABASE_ANON_KEY
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i
const sessions = []
const fixtures = []
let stage = 'preflight'

// Never forward SDK errors, response bodies or operator input to the terminal.
console.warn = console.error = () => console.log('SDK diagnostic suppressed')
class Failure extends Error {}
function requireReady(ok) {
  if (!ok) throw new Error()
}
function check(ok) {
  if (!ok) throw new Failure()
}
function client() {
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: randomUUID() },
    global: { fetch: (resource, options) => fetch(resource, {
      ...options, redirect: 'error', signal: AbortSignal.timeout(20000),
    }) },
  })
}
async function rows(query) {
  const { data, error } = await query
  requireReady(!error && Array.isArray(data))
  return data
}
async function one(query) {
  const data = await rows(query)
  requireReady(data.length === 1)
  return data[0]
}
async function test(id, action) {
  stage = id
  await action()
  console.log('PASS', id)
}
const profile = ({ db, id }) => one(db.from('profiles').select().eq('id', id))

async function prepare() {
  requireReady(process.stdin.isTTY && process.stdout.isTTY &&
    /^https:\/\/[a-z0-9]+\.supabase\.co\/?$/.test(url) && /^sb_publishable_[\w-]+$/.test(key))
  const input = createInterface({ input: process.stdin, terminal: true, historySize: 0,
    output: new Writable({ write(_chunk, _encoding, done) { done() } }) })
  async function ask(label) {
    process.stdout.write(label + ' (hidden): ')
    const answer = await input.question('')
    console.log()
    requireReady(answer.length)
    return answer
  }
  async function employee(label) {
    stage = label + ' identity'
    const db = client()
    const email = (await ask(label + ' email')).trim().toLowerCase()
    const password = await ask(label + ' password')
    const login = await db.auth.signInWithPassword({ email, password })
    requireReady(!login.error && login.data.session)
    sessions.push(db)
    const { data: { user }, error } = await db.auth.getUser()
    requireReady(!error && user && uuid.test(user.id) && user.id === login.data.user.id && user.email === email)
    const actor = { db, id: user.id }
    const p = await profile(actor)
    requireReady(p.id === actor.id && p.role === 'employee')
    return actor
  }
  try {
    requireReady(await ask('Enter approved project reference from Dashboard') === new URL(url).hostname.split('.')[0])
    requireReady(await ask('Type controlled to confirm both disposable accounts are yours and authorized') === 'controlled')
    const a = await employee('A')
    const b = await employee('B')
    requireReady(a.id !== b.id)
    const anon = client()
    const departments = db => rows(db.from('departments').select('id,name').order('id'))
    let list
    await test('SEC15-REG anonymous departments', async () => {
      list = await departments(anon)
      requireReady(['Sales', 'Marketing', 'Finance', 'HR', 'IT'].every(name =>
        list.some(d => d.name === name && uuid.test(d.id))))
    })
    await test('SEC15 authenticated departments', async () => {
      for (const actor of [a, b]) {
        check(equal(await departments(actor.db), list))
        const p = await profile(actor)
        requireReady(p.role === 'employee' && list.some(d => d.id === p.department_id))
      }
    })
    stage = 'mutation consent'
    requireReady(await ask('Type RUN to authorize fixture writes, denied role update probe and cleanup') === 'RUN')
    return { a, b, anon, department: list.find(d => d.name === 'Sales').id }
  } finally {
    input.close()
  }
}

// Register intent before dispatch. A lost response can still leave a committed row.
function fixture(owner, department) {
  const marker = 'employee-qa-' + randomUUID()
  const payload = { user_id: owner.id, title: marker, problem: marker, ai_tool: 'Gemini',
    department_id: department, hours_saved_per_week: 1.25 }
  const record = { owner, payload, marker }
  console.log('Synthetic marker', marker)
  return record
}
function target(query, r) {
  return query.eq('id', r.id).eq('user_id', r.owner.id).eq('problem', r.marker)
}
const read = r => one(target(r.owner.db.from('use_cases').select(), r))

// Read through both expected owners so a spoofed insert or transfer cannot hide
// behind the first employee's RLS scope. Never use a marker alone for deletion.
async function snapshot(actors, r) {
  return Promise.all(actors.map(async actor => {
    const { data, error, count } = await actor.db.from('use_cases').select('*', { count: 'exact' })
      .eq('user_id', actor.id).eq('problem', r.marker).order('id')
    requireReady(!error && Array.isArray(data) && count === data.length)
    return data
  }))
}

async function denied(query, expected, anonymous = false) {
  const { status, error, data } = await query
  if (error) {
    const code = error.code
    if (status === 400 && /^23/.test(code)) {
      console.log(stage, 'constraint violation, authorization unproven')
      throw new Error()
    }
    const privilege = code === '42501' && status === (anonymous ? 401 : 403)
    const guard = code === 'P0001' && status === 400 &&
      ['Invalid author or initial review fields', 'Only managers can change review fields'].includes(error.message)
    requireReady(privilege || guard)
    console.log(stage, 'explicit rejection', code)
    check(code === expected)
    return
  }
  requireReady(status >= 200 && status < 300)
  check(expected === 'filtered' && status === 200 && Array.isArray(data) && data.length === 0)
  console.log(stage, 'RLS filtered, zero rows')
}

async function unchanged(getState, attempt) {
  const before = await getState()
  const verify = async () => check(equal(before, await getState()))
  try {
    await attempt()
  } catch (error) {
    // A failed read must not mask a confirmed authorization failure.
    try {
      await verify()
    } catch (secondary) {
      if (!(error instanceof Failure)) throw secondary
      console.log(stage, secondary instanceof Failure ? 'Persisted state changed' : 'Persisted state verification unavailable')
    }
    throw error
  }
  await verify()
}

async function run({ a, b, anon, department }) {
  const actors = [a, b]
  const r = fixture(a, department)
  let original
  await test('SEC02 create own', async () => {
    requireReady((await snapshot(actors, r)).every(items => !items.length))
    fixtures.push(r)
    original = await one(a.db.from('use_cases').insert(r.payload).select())
    requireReady(uuid.test(original.id) && original.user_id === a.id && original.problem === r.marker)
    r.id = original.id
    console.log('Fixture ID', r.id)
    check(equal(original, { ...original, ...r.payload, status: 'Idea', manager_comment: null }))
  })
  await test('SEC02 read own', async () => check(equal(await read(r), original)))
  const state = async () => {
    const current = await snapshot(actors, r)
    check(equal(current, [[original], []]))
    return current
  }
  const write = (id, query, code, anonymous = false) =>
    test(id, () => unchanged(state, () => denied(query, code, anonymous)))
  async function restrictedInsert(id, db, owner, overrides, code) {
    await test(id, async () => {
      const candidate = fixture(owner, department)
      const inspect = () => snapshot(actors, candidate)
      requireReady((await inspect()).every(items => !items.length))
      // Minimal return avoids a SELECT denial masking a write permission error.
      await unchanged(inspect, async () => {
        fixtures.push(candidate)
        await denied(db.from('use_cases').insert({ ...candidate.payload, ...overrides }), code, db === anon)
        candidate.rejected = true
      })
    })
  }
  const cases = db => db.from('use_cases')
  const update = (db, values) => target(cases(db).update(values), r).select('id')
  await test('SEC02 / SEC-01', () => denied(cases(b.db).select('id').eq('id', r.id), 'filtered'))
  await restrictedInsert('SEC03 / SEC-04', b.db, a, {}, 'P0001')
  await write('SEC04 / SEC-02', update(b.db, { hours_saved_per_week: 2 }), 'filtered')
  await write('SEC05 / SEC-03', target(cases(b.db).delete(), r).select('id'), 'filtered')
  await restrictedInsert('SEC06 / SEC-05', a.db, a, { status: 'Testing' }, '42501')
  await restrictedInsert('SEC07 / SEC-06', a.db, a, { manager_comment: r.marker }, '42501')
  await write('SEC08 / SEC-07', update(a.db, { status: 'Testing' }), 'P0001')
  await write('SEC09 / SEC-08', update(a.db, { manager_comment: r.marker }), 'P0001')
  await write('SEC10 / SEC-09', update(a.db, { user_id: b.id }), '42501')
  await test('SEC16 profile read', () => denied(anon.from('profiles').select('id').eq('id', a.id), '42501', true))
  // Probe the write grant without changing any profile value even if it is misconfigured.
  await test('SEC16 profile update', () => unchanged(() => profile(a), () =>
    denied(anon.from('profiles').update({ role: 'employee' }).eq('id', a.id).eq('role', 'employee'), '42501', true)))
  await test('SEC16 submission read', () => denied(cases(anon).select('id').eq('id', r.id), '42501', true))
  await restrictedInsert('SEC16 insert', anon, a, {}, '42501')
  await write('SEC16 update', target(cases(anon).update({ hours_saved_per_week: 2 }), r), '42501', true)
  await write('SEC16 delete', target(cases(anon).delete(), r), '42501', true)
  await test('SEC02 edit own', async () => {
    const changed = await one(update(a.db, { hours_saved_per_week: 2 }))
    const saved = await read(r)
    check(changed.id === r.id && saved.updated_at !== original.updated_at &&
      equal(saved, { ...original, hours_saved_per_week: 2, updated_at: saved.updated_at }))
  })
  await test('SEC12 profile role', () => unchanged(() => profile(a), () =>
    denied(a.db.from('profiles').update({ role: 'manager' }).eq('id', a.id), '42501')))
}

async function cleanup() {
  for (const r of fixtures) {
    try {
      const found = (await snapshot(actorsForCleanup, r)).flat()
      // A timeout can precede a late commit. Absence alone cannot resolve it.
      if (!r.id && r.rejected && !found.length) continue
      for (const row of found) {
        if (uuid.test(row.id)) console.log('Cleanup candidate', row.id)
      }
      requireReady(found.length === 1)
      const row = found[0]
      requireReady(uuid.test(row.id) && row.user_id === r.owner.id && row.title === r.marker &&
        (r.id ? row.id === r.id : equal(row, { ...row, ...r.payload })))
      r.id = row.id
      const removed = await one(target(r.owner.db.from('use_cases').delete(), r).eq('title', r.marker).select('id'))
      requireReady(removed.id === r.id && (await snapshot(actorsForCleanup, r)).every(items => !items.length))
      console.log('CLEANED', r.id)
    } catch {
      process.exitCode = 1
      console.log('CLEANUP UNCONFIRMED', r.marker, r.id ?? 'inspect both owners')
    }
  }
  for (const db of sessions) {
    try {
      requireReady(!(await db.auth.signOut({ scope: 'local' })).error)
    } catch {
      process.exitCode = 1
      console.log('Local sign-out unconfirmed')
    }
  }
}

let actorsForCleanup
try {
  const { a, b, anon, department } = await prepare()
  actorsForCleanup = [a, b]
  await run({ a, b, anon, department })
} catch (error) {
  process.exitCode = 1
  console.log(error instanceof Failure ? 'FAIL' : 'INCONCLUSIVE', stage, '— stopped, inspect run markers and profile role')
} finally {
  await cleanup()
}
