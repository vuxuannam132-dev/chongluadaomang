import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRope, ropePath, stepRope, type Knot } from '../lib/kiem-chung/rope'

const anchor = { x: 0, y: 0 }
const run = (rope: Knot[], frames: number, hand: { x: number; y: number } | null = null) => {
  for (let i = 0; i < frames; i++) rope = stepRope(rope, 10, hand)
  return rope
}

test('rope stays pinned, keeps its length and settles hanging straight', () => {
  const start = createRope(anchor, 10, 10).map((k, i) => ({ ...k, x: i * 10, y: 0, px: i * 10, py: 0 }))
  const end = run(start, 900)
  assert.deepEqual([end[0].x, end[0].y], [0, 0])
  const tail = end.at(-1)!
  assert.ok(Math.abs(tail.x) < 3, String(tail.x))
  assert.ok(tail.y > 95 && tail.y < 108, String(tail.y))
})

test('pushing the handle up leaves slack that bends the rope', () => {
  let rope = createRope(anchor, 10, 10).map((k, i) => (i ? { ...k, x: k.x + 1, px: k.x + 1 } : k))
  rope = run(rope, 200, { x: 0, y: 30 })
  assert.deepEqual([rope.at(-1)!.x, rope.at(-1)!.y], [0, 30])
  assert.ok(Math.max(...rope.map((k) => k.y)) > 32)
})

test('path starts at the anchor and ends at the handle', () => {
  const d = ropePath(createRope(anchor, 3, 10))
  assert.match(d, /^M0 0 /)
  assert.match(d, /L0 30$/)
  assert.doesNotMatch(d, /NaN/)
})
