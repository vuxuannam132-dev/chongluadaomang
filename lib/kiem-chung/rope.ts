/** Sợi dây mô phỏng bằng tích phân Verlet: nặng, đung đưa, chùng khi được đẩy lên, co giãn nhẹ khi kéo căng. */
export interface Point { x: number; y: number }
export interface Knot extends Point { px: number; py: number }

export const GRAVITY = 0.7
const DAMPING = 0.975
const ITERATIONS = 24

export function createRope(anchor: Point, segments: number, length: number): Knot[] {
  return Array.from({ length: segments + 1 }, (_, i) => {
    const x = anchor.x
    const y = anchor.y + i * length
    return { x, y, px: x, py: y }
  })
}

/** Một khung hình. Điểm đầu ghim vào đèn; điểm cuối ghim vào tay khi đang kéo. */
export function stepRope(rope: ReadonlyArray<Knot>, length: number, hand: Point | null): Knot[] {
  const next = rope.map((k, i) =>
    i === 0 ? { ...k } : { x: k.x + (k.x - k.px) * DAMPING, y: k.y + (k.y - k.py) * DAMPING + GRAVITY, px: k.x, py: k.y }
  )
  const last = next.length - 1
  if (hand) Object.assign(next[last], { x: hand.x, y: hand.y })

  for (let pass = 0; pass < ITERATIONS; pass++) {
    for (let i = 0; i < last; i++) {
      const a = next[i]
      const b = next[i + 1]
      const dx = b.x - a.x
      const dy = b.y - a.y
      const distance = Math.hypot(dx, dy)
      // Dây chỉ chống lại việc bị kéo dài, không chống việc chùng lại.
      if (distance <= length) continue
      const excess = (distance - length) / distance
      const aFixed = i === 0
      const bFixed = Boolean(hand) && i + 1 === last
      const aShare = aFixed ? 0 : bFixed ? 1 : 0.5
      const bShare = bFixed ? 0 : aFixed ? 1 : 0.5
      a.x += dx * excess * aShare
      a.y += dy * excess * aShare
      b.x -= dx * excess * bShare
      b.y -= dy * excess * bShare
    }
  }
  return next
}

/** Đường cong mượt đi qua các nút dây. */
export function ropePath(rope: ReadonlyArray<Point>): string {
  const [first, ...rest] = rope
  let d = `M${first.x} ${first.y}`
  for (let i = 0; i < rest.length - 1; i++) {
    const mid = { x: (rest[i].x + rest[i + 1].x) / 2, y: (rest[i].y + rest[i + 1].y) / 2 }
    d += ` Q${rest[i].x} ${rest[i].y} ${mid.x} ${mid.y}`
  }
  const end = rest[rest.length - 1]
  return `${d} L${end.x} ${end.y}`
}
