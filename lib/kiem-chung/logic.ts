import type { QuizRank, Scenario } from './content'

export function scoreQuiz(questions: ReadonlyArray<{ answer: number }>, answers: ReadonlyArray<number | null>): number {
  return questions.reduce((total, q, i) => total + (answers[i] === q.answer ? 1 : 0), 0)
}

/** Ranks must be ordered from highest to lowest minRatio; the last one is the fallback. */
export function getQuizRank(ranks: ReadonlyArray<QuizRank>, score: number, total: number): QuizRank {
  const ratio = total > 0 ? score / total : 0
  return ranks.find((r) => ratio >= r.minRatio) ?? ranks[ranks.length - 1]
}

export function keyToOptionIndex(key: string, optionCount: number): number | null {
  if (key.length !== 1) return null
  const byNumber = '123456789'.indexOf(key)
  const index = byNumber >= 0 ? byNumber : 'abcdefghi'.indexOf(key.toLowerCase())
  return index >= 0 && index < optionCount ? index : null
}

export function getNextTabIndex(key: string, current: number, count: number): number | null {
  if (key === 'ArrowRight' || key === 'ArrowDown') return (current + 1) % count
  if (key === 'ArrowLeft' || key === 'ArrowUp') return (current - 1 + count) % count
  if (key === 'Home') return 0
  if (key === 'End') return count - 1
  return null
}

export function addUnique(list: string[], item: string): string[] {
  return list.includes(item) ? list : [...list, item]
}

export function findScenarioErrors(scenario: Scenario): string[] {
  const errors: string[] = []
  const seen = new Set<string>()
  const outcomes = new Set<string>()
  const queue = [scenario.start]

  while (queue.length > 0) {
    const id = queue.shift()!
    if (seen.has(id)) continue
    seen.add(id)
    const node = scenario.nodes[id]
    if (!node) {
      errors.push(`missing node: ${id}`)
      continue
    }
    if (node.outcome) outcomes.add(node.outcome)
    else if (!node.choices?.length) errors.push(`dead end: ${id}`)
    node.choices?.forEach((c) => queue.push(c.next))
  }

  if (!outcomes.has('safe')) errors.push('no safe ending')
  if (!outcomes.has('lost')) errors.push('no lost ending')
  Object.keys(scenario.nodes)
    .filter((id) => !seen.has(id))
    .forEach((id) => errors.push(`unreachable node: ${id}`))
  return errors
}

/* ---------- Hộp thư đáng ngờ ---------- */
export interface InboxState { index: number; score: number; streak: number; best: number }
export const START_INBOX: InboxState = { index: 0, score: 0, streak: 0, best: 0 }
const SWIPE_THRESHOLD_PX = 90

export function judgeMessage(state: InboxState, saysScam: boolean, isScam: boolean): InboxState {
  const right = saysScam === isScam
  const streak = right ? state.streak + 1 : 0
  return { index: state.index + 1, score: state.score + (right ? 1 : 0), streak, best: Math.max(state.best, streak) }
}

/** Kéo trái = lừa đảo (true), kéo phải = tin được (false), kéo chưa đủ xa = null. */
export function swipeChoice(dx: number): boolean | null {
  if (dx <= -SWIPE_THRESHOLD_PX) return true
  return dx >= SWIPE_THRESHOLD_PX ? false : null
}

export function splitByFlags(text: string, flags: ReadonlyArray<string>): Array<{ text: string; flagged: boolean }> {
  if (!flags.length) return [{ text, flagged: false }]
  const escaped = flags.map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  return text
    .split(new RegExp(`(${escaped.join('|')})`))
    .filter(Boolean)
    .map((part) => ({ text: part, flagged: flags.includes(part) }))
}

/* ---------- Kính lúp ---------- */
export interface Box { x: number; y: number; width: number; height: number }
const CALLOUT_MAX_WIDTH = 250
const CALLOUT_HEIGHT = 110
const CALLOUT_GAP = 36

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** Vùng lỗi chứa tâm kính; ưu tiên vùng nhỏ nhất khi chồng nhau. */
export function findClueAt<T extends Box & { id: string }>(zones: ReadonlyArray<T>, point: { x: number; y: number }, slack: number): string | null {
  const hits = zones.filter(
    (z) => point.x >= z.x - slack && point.x <= z.x + z.width + slack && point.y >= z.y - slack && point.y <= z.y + z.height + slack
  )
  return hits.sort((a, b) => a.width * a.height - b.width * b.height)[0]?.id ?? null
}

/** Đặt ô chú thích dưới kính (hoặc trên nếu hết chỗ) và tính đường mũi tên nối vào. */
export function placeCallout(lens: { x: number; y: number }, radius: number, stage: { width: number; height: number }) {
  const width = Math.min(CALLOUT_MAX_WIDTH, stage.width - 16)
  const below = lens.y + radius + CALLOUT_GAP + CALLOUT_HEIGHT <= stage.height
  const x = clamp(lens.x + (lens.x < stage.width / 2 ? 40 : -width - 40), 8, stage.width - width - 8)
  const y = below ? lens.y + radius + CALLOUT_GAP : lens.y - radius - CALLOUT_GAP - CALLOUT_HEIGHT
  return {
    x, y, width, below,
    line: {
      x1: lens.x,
      y1: below ? lens.y + radius : lens.y - radius,
      x2: clamp(lens.x, x + 20, x + width - 20),
      y2: below ? y - 4 : y + CALLOUT_HEIGHT - 14,
    },
  }
}
