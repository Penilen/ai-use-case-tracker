import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'

// Load the real TS implementation and shared constants without initializing Supabase.
const mock = 'data:text/javascript,export const supabase = {}'
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier === '../../lib/supabase') return { url: mock, shortCircuit: true }
    if (specifier === '../use-cases/useCases') return next(specifier + '.ts', context)
    return next(specifier, context)
  },
})
const { supabase } = await import(mock)
const { listAnalyticsRows } = await import('../src/features/analytics/analytics.ts')
hooks.deregister()

const rows = Array.from({ length: 1201 }, (_, i) => ({
  id: 'aaaaaaaa-0000-4000-8000-' + String(i).padStart(12, '0'),
  status: 'In use',
  ai_tool: 'Claude',
  department_id: 'bbbbbbbb-0000-4000-8000-000000000001',
  hours_saved_per_week: i / 2,
}))
const first = rows[0]
const page = (data, count = data.length) => ({ data, count, error: null })

async function check(pages, expected, controller = new AbortController()) {
  const calls = []
  const { signal } = controller
  supabase.from = table => {
    const call = [table]
    calls.push(call)
    return {
      select(fields, options) { call.push(fields.replaceAll(' ', ''), options); return this },
      order(key, options) { call.push(key, options); return this },
      range(start, end) { call.push(start, end); return this },
      abortSignal(received) {
        call.push(received === signal)
        return pages[calls.length - 1]?.[1]
      },
    }
  }
  const result = listAnalyticsRows(signal)
  if (Array.isArray(expected)) assert.deepEqual(await result, expected)
  else await assert.rejects(result, expected)
  assert.deepEqual(calls, pages.map(([start]) => [
    'use_cases', 'id,status,ai_tool,department_id,hours_saved_per_week', { count: 'exact' },
    'id', { ascending: true }, start, start + 499, true,
  ]))
}

const incomplete = /Unable to retrieve complete analytics data/
const invalid = /Invalid analytics data/
test('AN-D01 empty', () => check([[0, page([])]], []))
test('AN-D02 single batch including zero and fractions', () =>
  check([[0, page(rows.slice(0, 3))]], rows.slice(0, 3)))
test('AN-D03 exactly 500', () => check([[0, page(rows.slice(0, 500))]], rows.slice(0, 500)))
test('AN-D04 1201 records', () => check([
  [0, page(rows.slice(0, 500), 1201)], [500, page(rows.slice(500, 1000), 1201)],
  [1000, page(rows.slice(1000), 1201)],
], rows))
test('AN-D05 server-capped pages', () => check([
  [0, page(rows.slice(0, 2), 5)], [2, page(rows.slice(2, 4), 5)], [4, page([rows[4]], 5)],
], rows.slice(0, 5)))
test('AN-D06 missing or invalid count', async () => {
  for (const count of [undefined, null, -1, 1.5, 2 ** 53, '1', NaN, Infinity]) {
    await check([[0, { ...page([first]), count }]], incomplete)
  }
})
test('AN-D07 changing count', () =>
  check([[0, page([first], 2)], [1, page([rows[1]], 3)]], incomplete))
test('AN-D08 duplicate IDs within and across pages', async () => {
  await check([[0, page([first, first])]], invalid)
  await check([[0, page([first], 2)], [1, page([{ ...first, id: first.id.toUpperCase() }], 2)]], invalid)
})
test('AN-D09 total and page overruns', async () => {
  await check([[0, page([first], 0)]], incomplete)
  await check([[0, page([first], 2)], [1, page(rows.slice(1, 3), 2)]], incomplete)
  await check([[0, page(rows.slice(0, 501))]], incomplete)
})
test('AN-D10 premature empty page', () =>
  check([[0, page([first], 2)], [1, page([], 2)]], incomplete))
test('AN-D11 malformed data and fields', async () => {
  await check([[0, page(null, 0)]], incomplete)
  for (const row of [null, [], {}, { ...first, title: 'extra' }, { ...first, id: 'bad' },
    { ...first, department_id: null }, { ...first, department_id: 'bad' },
    { ...first, status: 'In Use' }, { ...first, ai_tool: 'unknown' },
    ...[-1, Infinity, -Infinity, NaN, null, '0'].map(hours_saved_per_week => ({ ...first, hours_saved_per_week })),
  ]) await check([[0, page([row])]], invalid)
})
test('AN-D12 intermediate failure rejects entire read', () =>
  check([[0, page([first], 2)], [1, { ...page([rows[1]], 2), error: { message: 'mock' } }]], incomplete))
test('AN-D13 abort before, during and at completion', async () => {
  const aborted = { name: 'AbortError' }
  const before = new AbortController()
  before.abort()
  await check([], aborted, before)
  for (const count of [2, 1]) {
    const controller = new AbortController()
    const pending = Promise.resolve().then(() => {
      controller.abort()
      return page([first], count)
    })
    await check([[0, pending]], aborted, controller)
  }
})
