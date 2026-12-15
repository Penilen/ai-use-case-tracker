import assert from 'node:assert/strict'
import test from 'node:test'
import { countByStatus, totalWeeklyHours } from '../src/features/analytics/metrics.ts'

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
