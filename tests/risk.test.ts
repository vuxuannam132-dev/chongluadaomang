import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildRiskGroups, readableBrand } from '../lib/risk'

test('default classifier labels are shown as unidentified', () => {
  assert.equal(readableBrand('Web Giả Mạo Giao Diện Quốc Tế').muted, true)
  assert.equal(readableBrand('Web Clone trên VERCEL').label, 'Chưa rõ, đặt trên .vercel')
  assert.equal(readableBrand('Netflix (Clone Web)').muted, false)
})

test('groups keep every record, named brands first, shares add to 1', () => {
  const items = Array.from({ length: 8 }, (_, i) => ({ brand: `B${i}`, count: 1 }))
  const groups = buildRiskGroups(
    { GAMBLING_BRAND: [], CLONE_PLATFORM: [{ brand: 'Web Giả Mạo Giao Diện Quốc Tế', count: 9 }, ...items], IMPERSONATED_AUTHORITY: [] },
    { GAMBLING_BRAND: 0, CLONE_PLATFORM: 20, IMPERSONATED_AUTHORITY: 5 }
  )
  const clone = groups[1]
  assert.equal(clone.rows[0].label, 'B0')
  assert.equal(clone.rows.reduce((s, r) => s + r.count, 0), 20)
  assert.equal(groups.reduce((s, g) => s + g.share, 0), 1)
  assert.deepEqual(groups[0].rows, [])
})

test('no data gives zero shares without dividing by zero', () => {
  const empty = { GAMBLING_BRAND: [], CLONE_PLATFORM: [], IMPERSONATED_AUTHORITY: [] }
  const groups = buildRiskGroups(empty, { GAMBLING_BRAND: 0, CLONE_PLATFORM: 0, IMPERSONATED_AUTHORITY: 0 })
  assert.ok(groups.every((g) => g.share === 0 && g.rows.length === 0))
})
