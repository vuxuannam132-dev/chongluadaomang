import type { QuizRank, Scenario, TimedStep } from './content'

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

/** Index of the step running at `elapsed` seconds; steps.length once all are over. */
export function getActivePhase(steps: ReadonlyArray<TimedStep>, elapsed: number): number {
  const index = steps.findIndex((s) => elapsed < s.endsAt)
  return index === -1 ? steps.length : index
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
