import assert from 'node:assert/strict'
import test from 'node:test'
import { countByStatus, countByTool, hoursByDepartment, totalWeeklyHours } from '../src/features/analytics/metrics.ts'

function row(index, status, hours, ai_tool = 'Claude') {
  return {
    id: 'aaaaaaaa-0000-4000-8000-' + String(index).padStart(12, '0'),
    department_id: 'bbbbbbbb-0000-4000-8000-000000000001',
    status, ai_tool, hours_saved_per_week: hours,
  }
}

// Eligible hours: 2.5 + 3.25 + 0.5 + 1.5 + 0 = 7.75. Excluded hours: 24.
const mixed = [
  row(1, 'In use', 2.5, 'ChatGPT'),
  row(2, 'Testing', 8),
  row(3, 'Idea', 4, 'Gemini'),
  row(4, 'In use', 3.25, 'Copilot'),
  row(5, 'Rejected', 12, 'Other'),
  row(6, 'In use', 0.5, 'ChatGPT'),
  row(7, 'In use', 1.5),
  row(8, 'In use', 0, 'Gemini'),
]

test('AN-M01 mixed statuses', () => assert.equal(totalWeeklyHours(mixed), 7.75))
test('AN-M02 empty', () => assert.equal(totalWeeklyHours([]), 0))
test('AN-M03 no eligible submissions', () =>
  assert.equal(totalWeeklyHours([mixed[1], mixed[2], mixed[4]]), 0))
test('AN-M04 eligible zero', () => assert.equal(totalWeeklyHours([mixed[7]]), 0))
test('AN-M05 fractions retain precision', () => {
  const sum = totalWeeklyHours([row(1, 'In use', 0.1), row(2, 'In use', 0.2)])
  assert.ok(Math.abs(sum - 0.3) <= Number.EPSILON)
  assert.equal(totalWeeklyHours([row(1, 'In use', 0.001)]), 0.001)
})
test('AN-M06 large excluded values', () => {
  const large = ['Idea', 'Testing', 'Rejected'].map((status, i) => row(i + 2, status, Number.MAX_VALUE))
  assert.equal(totalWeeklyHours([...large, mixed[0]]), 2.5)
})
test('AN-M07 reversed order', () => assert.equal(totalWeeklyHours(mixed.toReversed()), 7.75))
test('AN-M08 input preservation', () => {
  const frozen = Object.freeze(structuredClone(mixed).map(Object.freeze))
  totalWeeklyHours(frozen)
  assert.deepEqual(frozen, mixed)
})
test('AN-M09 overflow', () => {
  const max = Number.MAX_VALUE
  assert.throws(() => totalWeeklyHours([row(1, 'In use', max), row(2, 'In use', max)]),
    /Invalid weekly hours total/)
})

test('AN-M10 mixed status counts', () => {
  const expected = { Idea: 1, Testing: 1, 'In use': 5, Rejected: 1 }
  assert.deepEqual(countByStatus(mixed), expected)
  assert.deepEqual(countByStatus(mixed.toReversed()), expected)
})
test('AN-M11 empty status counts', () => {
  assert.deepEqual(countByStatus([]), { Idea: 0, Testing: 0, 'In use': 0, Rejected: 0 })
})
test('AN-M12 missing categories without eligible savings', () => {
  assert.deepEqual(countByStatus([mixed[1], mixed[2]]), { Idea: 1, Testing: 1, 'In use': 0, Rejected: 0 })
})
test('AN-M13 single status', () => {
  const rows = [row(1, 'Rejected', 3), row(2, 'Rejected', 0)]
  assert.deepEqual(countByStatus(rows), { Idea: 0, Testing: 0, 'In use': 0, Rejected: 2 })
})
test('AN-M14 status counting preserves input', () => {
  const frozen = Object.freeze(structuredClone(mixed).map(Object.freeze))
  countByStatus(frozen)
  assert.deepEqual(frozen, mixed)
})
test('AN-M15 counts reconcile to submission count', () => {
  for (const rows of [[], mixed, mixed.slice(1, 4), mixed.slice(5)]) {
    const counts = Object.values(countByStatus(rows))
    assert.equal(counts.reduce((sum, count) => sum + count, 0), rows.length)
  }
})

const finance = { id: mixed[0].department_id, name: 'Finance' }
const sales = { id: 'bbbbbbbb-0000-4000-8000-000000000002', name: 'Sales' }
const hr = { id: 'bbbbbbbb-0000-4000-8000-000000000003', name: 'HR' }
const departments = [sales, hr, finance]
const assigned = mixed.map((item, i) => ({
  ...item, department_id: [3, 6].includes(i) ? sales.id : finance.id,
}))

test('AN-M16 sum multiple submissions in one department', () => {
  assert.deepEqual(hoursByDepartment(mixed, [finance]), [{ ...finance, hours: 7.75 }])
})
test('AN-M17 group by submission ID mapping across departments', () => {
  // Finance: 2.5 + 0.5 + 0. Sales: 3.25 + 1.5. HR: no submissions.
  assert.deepEqual(hoursByDepartment(assigned, departments), [
    { ...finance, hours: 3 }, { ...hr, hours: 0 }, { ...sales, hours: 4.75 },
  ])
})
test('AN-M18 exclude Idea, Testing and Rejected', () => {
  assert.deepEqual(hoursByDepartment([mixed[1], mixed[2], mixed[4]], [finance]),
    [{ ...finance, hours: 0 }])
})
test('AN-M19 retain departments with no rows', () => {
  assert.deepEqual(hoursByDepartment([], [hr, finance]), [{ ...finance, hours: 0 }, { ...hr, hours: 0 }])
  assert.deepEqual(hoursByDepartment([], []), [])
})
test('AN-M20 zero and small fractions', () => {
  assert.equal(hoursByDepartment([mixed[7], row(9, 'In use', 0.001)], [finance])[0].hours, 0.001)
})
test('AN-M21 missing mappings even for excluded submissions', () => {
  for (const item of [mixed[0], mixed[1]]) {
    assert.throws(() => hoursByDepartment([item], [hr]), /Unknown submission department/)
  }
})
test('AN-M22 malformed or inconsistent directory', () => {
  for (const bad of [null, { ...hr, id: 'bad' }, { ...hr, name: ' ' },
    { ...hr, id: finance.id.toUpperCase() }, { ...hr, name: finance.name }]) {
    assert.throws(() => hoursByDepartment([], [finance, bad]), /department/)
  }
})
test('AN-M23 department overflow', () => {
  const rows = [1, 2].map(i => row(i, 'In use', Number.MAX_VALUE))
  assert.throws(() => hoursByDepartment(rows, [finance]), /Invalid department hours total/)
})
test('AN-M24 frozen inputs and deterministic ordering', () => {
  const freeze = items => Object.freeze(structuredClone(items).map(Object.freeze))
  assert.deepEqual(hoursByDepartment(freeze(assigned), freeze(departments)),
    hoursByDepartment(assigned.toReversed(), departments.toReversed()))
})
test('AN-M25 reconcile grouped and overall savings', () => {
  const rows = [row(1, 'In use', 0.1), { ...row(2, 'In use', 0.2), department_id: sales.id },
    row(3, 'In use', 0.3)]
  const sum = hoursByDepartment(rows, departments).reduce((n, group) => n + group.hours, 0)
  // Allow one scaled epsilon per addition in each of the two summation orders.
  const tolerance = 2 * rows.length * Number.EPSILON
  assert.ok(Math.abs(sum - 0.6) <= tolerance)
  assert.ok(Math.abs(sum - totalWeeklyHours(rows)) <= tolerance)
})

const toolRanking = [
  { tool: 'ChatGPT', count: 2 },
  { tool: 'Claude', count: 2 },
  { tool: 'Gemini', count: 2 },
  { tool: 'Copilot', count: 1 },
  { tool: 'Other', count: 1 },
]
const alphabetical = ['ChatGPT', 'Claude', 'Copilot', 'Gemini', 'Other']

test('AN-M26 mixed tools and statuses', () => assert.deepEqual(countByTool(mixed), toolRanking))
test('AN-M27 every status contributes once', () => {
  for (const status of ['Idea', 'Testing', 'In use', 'Rejected']) {
    assert.deepEqual(countByTool([row(1, status, 0, 'Other')])[0], { tool: 'Other', count: 1 })
  }
})
test('AN-M28 empty dataset', () => {
  assert.deepEqual(countByTool([]), alphabetical.map(tool => ({ tool, count: 0 })))
})
test('AN-M29 retain unused tools', () => {
  const unused = countByTool(mixed.slice(0, 2)).filter(item => item.count === 0)
  assert.deepEqual(unused.map(item => item.tool), ['Copilot', 'Gemini', 'Other'])
})
test('AN-M30 single tool', () => {
  const rows = mixed.map(item => ({ ...item, ai_tool: 'Gemini' }))
  assert.deepEqual(countByTool(rows).map(item => item.count), [8, 0, 0, 0, 0])
  assert.equal(countByTool(rows)[0].tool, 'Gemini')
})
test('AN-M31 descending counts', () => {
  const rows = ['Other', 'Claude', 'Other', 'Copilot', 'Other', 'Claude']
    .map((tool, i) => row(i, 'Idea', 0, tool))
  assert.deepEqual(countByTool(rows).map(item => item.count), [3, 2, 1, 0, 0])
})
test('AN-M32 alphabetical ties', () => {
  const rows = alphabetical.toReversed().map((tool, i) => row(i, 'Testing', 0, tool))
  assert.deepEqual(countByTool(rows).map(item => item.tool), alphabetical)
})
test('AN-M33 frozen input', () => {
  const frozen = Object.freeze(structuredClone(mixed).map(Object.freeze))
  countByTool(frozen)
  assert.deepEqual(frozen, mixed)
})
test('AN-M34 reordered input', () => assert.deepEqual(countByTool(mixed.toReversed()), toolRanking))
test('AN-M35 tool counts reconcile with submissions and statuses', () => {
  for (const rows of [[], mixed, mixed.slice(1, 5), mixed.slice(5)]) {
    const total = countByTool(rows).reduce((sum, item) => sum + item.count, 0)
    assert.equal(total, rows.length)
    assert.equal(total, Object.values(countByStatus(rows)).reduce((sum, count) => sum + count, 0))
  }
})
