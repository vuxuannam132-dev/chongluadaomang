import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  addUnique, findScenarioErrors, getNextTabIndex,
  getQuizRank, keyToOptionIndex, scoreQuiz,
  judgeMessage, swipeChoice, splitByFlags, findClueAt, placeCallout, START_INBOX,
} from '../lib/kiem-chung/logic'
import {
  QUIZ_QUESTIONS, SCENARIOS, INBOX_MESSAGES, FAKE_SITE_CLUES,
  QUIZ_RANKS, type Scenario,
} from '../lib/kiem-chung/content'

test('scoreQuiz counts only correct answers and ignores unanswered', () => {
  const qs = [{ answer: 1 }, { answer: 0 }, { answer: 2 }]
  assert.equal(scoreQuiz(qs, [1, 0, 2]), 3)
  assert.equal(scoreQuiz(qs, [1, 3, null]), 1)
  assert.equal(scoreQuiz(qs, []), 0)
})

test('getQuizRank picks rank by ratio, including both edges', () => {
  assert.equal(getQuizRank(QUIZ_RANKS, 10, 10).id, QUIZ_RANKS[0].id)
  assert.equal(getQuizRank(QUIZ_RANKS, 0, 10).id, QUIZ_RANKS.at(-1)!.id)
  assert.equal(getQuizRank(QUIZ_RANKS, 0, 0).id, QUIZ_RANKS.at(-1)!.id)
})

test('keyToOptionIndex maps 1-4 and A-D, rejects others', () => {
  assert.equal(keyToOptionIndex('1', 4), 0)
  assert.equal(keyToOptionIndex('d', 4), 3)
  assert.equal(keyToOptionIndex('B', 4), 1)
  assert.equal(keyToOptionIndex('4', 3), null)
  assert.equal(keyToOptionIndex('Enter', 4), null)
  assert.equal(keyToOptionIndex('e', 4), null)
})

test('getNextTabIndex wraps with arrows and supports Home/End', () => {
  assert.equal(getNextTabIndex('ArrowRight', 2, 3), 0)
  assert.equal(getNextTabIndex('ArrowLeft', 0, 3), 2)
  assert.equal(getNextTabIndex('Home', 2, 3), 0)
  assert.equal(getNextTabIndex('End', 0, 3), 2)
  assert.equal(getNextTabIndex('a', 0, 3), null)
})

test('addUnique does not duplicate', () => {
  const a = ['x']
  assert.equal(addUnique(a, 'x'), a)
  assert.deepEqual(addUnique(a, 'y'), ['x', 'y'])
})

test('findScenarioErrors reports broken links and missing endings', () => {
  const broken: Scenario = {
    id: 'b', title: 't', channel: 'c', contact: 'k', start: 'a',
    nodes: { a: { messages: ['hi'], choices: [{ label: 'go', next: 'missing' }] } },
  }
  assert.ok(findScenarioErrors(broken).length >= 2)
})

test('every scenario is well formed with a safe and a lost ending', () => {
  assert.equal(SCENARIOS.length, 4)
  for (const s of SCENARIOS) assert.deepEqual(findScenarioErrors(s), [], s.id)
})

test('quiz has 10 questions with valid answers, mixed positions', () => {
  assert.equal(QUIZ_QUESTIONS.length, 10)
  for (const q of QUIZ_QUESTIONS) {
    assert.ok(q.options.length === 4 && q.answer >= 0 && q.answer < 4, q.prompt)
    assert.ok(q.explain.length > 20)
  }
  assert.ok(new Set(QUIZ_QUESTIONS.map((q) => q.answer)).size >= 3)
})

test('inbox mixes scams and real messages, flags exist in the text', () => {
  assert.equal(INBOX_MESSAGES.length, 8)
  assert.equal(new Set(INBOX_MESSAGES.map((m) => m.id)).size, 8)
  assert.ok(INBOX_MESSAGES.filter((m) => !m.isScam).length >= 3)
  for (const m of INBOX_MESSAGES) for (const f of m.flags) assert.ok(m.text.includes(f), `${m.id}: ${f}`)
  assert.equal(new Set(FAKE_SITE_CLUES.map((c) => c.id)).size, 5)
})

test('judgeMessage keeps score, streak and best streak', () => {
  let s = judgeMessage(START_INBOX, true, true)
  s = judgeMessage(s, false, false)
  s = judgeMessage(s, false, true)
  assert.deepEqual(s, { index: 3, score: 2, streak: 0, best: 2 })
})

test('swipeChoice needs a long enough drag', () => {
  assert.equal(swipeChoice(-120), true)
  assert.equal(swipeChoice(120), false)
  assert.equal(swipeChoice(30), null)
})

test('splitByFlags marks phrases and keeps the whole text', () => {
  const parts = splitByFlags('vào a.top (gấp) ngay', ['a.top', '(gấp)'])
  assert.deepEqual(parts.filter((p) => p.flagged).map((p) => p.text), ['a.top', '(gấp)'])
  assert.equal(parts.map((p) => p.text).join(''), 'vào a.top (gấp) ngay')
})

test('findClueAt prefers the smallest zone and ignores misses', () => {
  const zones = [{ id: 'big', x: 0, y: 0, width: 200, height: 200 }, { id: 'small', x: 10, y: 10, width: 20, height: 20 }]
  assert.equal(findClueAt(zones, { x: 15, y: 15 }, 0), 'small')
  assert.equal(findClueAt(zones, { x: 150, y: 150 }, 0), 'big')
  assert.equal(findClueAt(zones, { x: 300, y: 300 }, 4), null)
})

test('callout stays inside a narrow stage and flips above near the bottom', () => {
  const stage = { width: 320, height: 600 }
  for (const lens of [{ x: 0, y: 40 }, { x: 320, y: 580 }]) {
    const c = placeCallout(lens, 68, stage)
    assert.ok(c.x >= 0 && c.x + c.width <= stage.width)
    assert.ok(c.y >= 0 && c.y < stage.height)
    assert.equal(c.below, lens.y < 300)
  }
})
