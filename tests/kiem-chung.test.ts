import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  addUnique, findScenarioErrors, getActivePhase, getNextTabIndex,
  getQuizRank, keyToOptionIndex, scoreQuiz,
} from '../lib/kiem-chung/logic'
import {
  QUIZ_QUESTIONS, SCENARIOS, SCAM_TRICKS, FAKE_SITE_CLUES,
  GOLDEN_MINUTE, QUIZ_RANKS, TRICK_FILTERS, type Scenario,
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

test('getActivePhase follows elapsed time and finishes', () => {
  assert.equal(getActivePhase(GOLDEN_MINUTE, 0), 0)
  assert.equal(getActivePhase(GOLDEN_MINUTE, 14.9), 0)
  assert.equal(getActivePhase(GOLDEN_MINUTE, 15), 1)
  assert.equal(getActivePhase(GOLDEN_MINUTE, 59), 3)
  assert.equal(getActivePhase(GOLDEN_MINUTE, 60), GOLDEN_MINUTE.length)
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

test('tricks and clues have unique ids and usable filters', () => {
  assert.equal(SCAM_TRICKS.length, 6)
  assert.equal(new Set(SCAM_TRICKS.map((t) => t.id)).size, 6)
  for (const f of TRICK_FILTERS.slice(1)) assert.ok(SCAM_TRICKS.some((t) => t.group === f.id), f.id)
  assert.equal(new Set(FAKE_SITE_CLUES.map((c) => c.id)).size, 5)
})
