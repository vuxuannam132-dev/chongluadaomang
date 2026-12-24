'use client'

import React, { useEffect, useRef, useState } from 'react'
import { ArrowRight, Award, Brain, RotateCcw } from 'lucide-react'
import { QUIZ_QUESTIONS, QUIZ_RANKS } from '@/lib/kiem-chung/content'
import { getQuizRank, keyToOptionIndex, scoreQuiz } from '@/lib/kiem-chung/logic'
import { playSound } from '@/lib/kiem-chung/sound'
import { SectionHeading, Reveal } from './shared'

const TOTAL = QUIZ_QUESTIONS.length
const PASS_RATIO = 0.7
const LETTERS = ['A', 'B', 'C', 'D']

function optionStyle(isAnswer: boolean, isPicked: boolean, answered: boolean): string {
  if (!answered) return 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[#1F8A65] cursor-pointer'
  if (isAnswer) return 'kc-tone kc-tone-emerald'
  if (isPicked) return 'kc-tone kc-tone-coral kc-shake'
  return 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
}

function Result({ score, onRestart }: { score: number; onRestart: () => void }) {
  const rank = getQuizRank(QUIZ_RANKS, score, TOTAL)
  return (
    <div className="kc-pop text-center space-y-4 py-4">
      <span className="mx-auto flex w-24 h-24 items-center justify-center rounded-full bg-[#BEF264] border-4 border-[#064E3B] shadow-[0_8px_0_#064E3B]">
        <Award className="w-12 h-12 text-[#064E3B]" aria-hidden="true" />
      </span>
      <p className="font-mono text-5xl font-black text-[var(--text-primary)]">{score}/{TOTAL}</p>
      <h3 className="text-2xl font-black text-[var(--text-primary)]">{rank.title}</h3>
      <p className="text-[var(--text-secondary)]">{rank.message}</p>
      <button type="button" autoFocus onClick={onRestart} className="kc-focus inline-flex items-center gap-2 rounded-full bg-[#064E3B] border-2 border-[#BEF264] px-6 py-3 text-sm font-black text-white cursor-pointer">
        <RotateCcw className="w-4 h-4" aria-hidden="true" /> Làm lại
      </button>
    </div>
  )
}

export function Quiz() {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Array<number | null>>([])
  const [finished, setFinished] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  const question = QUIZ_QUESTIONS[index]
  const picked = answers[index] ?? null
  const answered = picked !== null

  useEffect(() => {
    if (answered) nextRef.current?.focus({ preventScroll: true })
  }, [answered, index])

  const answer = (option: number) => {
    if (answered) return
    setAnswers((list) => {
      const copy = [...list]
      copy[index] = option
      return copy
    })
    playSound(option === question.answer ? 'good' : 'bad')
  }

  const next = () => {
    if (index === TOTAL - 1) {
      setFinished(true)
      playSound(scoreQuiz(QUIZ_QUESTIONS, answers) / TOTAL >= PASS_RATIO ? 'win' : 'message')
      return
    }
    setIndex(index + 1)
    cardRef.current?.focus({ preventScroll: true })
  }

  const restart = () => {
    setIndex(0)
    setAnswers([])
    setFinished(false)
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (finished || e.ctrlKey || e.metaKey || e.altKey) return
    const option = keyToOptionIndex(e.key, question.options.length)
    if (option === null) return
    e.preventDefault()
    answer(option)
  }

  return (
    <section id="trac-nghiem" className="scroll-mt-16 bg-section-tech px-4 sm:px-6 py-20 sm:py-24 border-t border-[var(--border-subtle)]">
      <div className="max-w-3xl mx-auto space-y-10">
        <SectionHeading icon={Brain} tag="Trắc nghiệm kiến thức" title="Thử thách" highlight="10 câu">
          Bấm vào đáp án, hoặc chọn khung câu hỏi rồi nhấn phím 1–4 hay A–D. Enter để sang câu tiếp.
        </SectionHeading>

        <Reveal>
          <div ref={cardRef} tabIndex={0} onKeyDown={onKey} role="group" aria-label="Bài trắc nghiệm" className="kc-focus rounded-3xl border-2 border-[#1F8A65] bg-[var(--bg-surface)] p-5 sm:p-8 shadow-xl space-y-5">
            {finished ? (
              <Result score={scoreQuiz(QUIZ_QUESTIONS, answers)} onRestart={restart} />
            ) : (
              <>
                <div className="flex items-center justify-between font-mono text-xs font-black text-[var(--text-secondary)]">
                  <span>Câu {index + 1}/{TOTAL}</span>
                  <span>Đúng: {scoreQuiz(QUIZ_QUESTIONS, answers)}</span>
                </div>
                <ol className="flex gap-1.5" aria-hidden="true">
                  {QUIZ_QUESTIONS.map((q, i) => (
                    <li key={q.prompt} className={`h-2.5 flex-1 rounded-full ${answers[i] == null ? (i === index ? 'bg-[#F59E0B]' : 'bg-[var(--bg-surface-muted)]') : answers[i] === q.answer ? 'bg-[#10B981]' : 'bg-[#EF4444]'}`} />
                  ))}
                </ol>

                <div key={index} className="kc-pop space-y-4">
                  <h3 className="text-lg sm:text-xl font-black text-[var(--text-primary)]">{question.prompt}</h3>
                  <ul className="space-y-2.5">
                    {question.options.map((option, i) => {
                      const isAnswer = i === question.answer
                      return (
                        <li key={option}>
                          <button type="button" onClick={() => answer(i)} aria-disabled={answered} className={`kc-focus w-full flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-sm font-semibold ${optionStyle(isAnswer, picked === i, answered)}`}>
                            <kbd className="w-7 h-7 shrink-0 rounded-lg bg-[#BEF264] text-[#064E3B] font-mono text-xs font-black flex items-center justify-center">{LETTERS[i]}</kbd>
                            <span className="flex-1">{option}</span>
                            {answered && isAnswer && <span className="font-black">✓ Đúng</span>}
                            {answered && !isAnswer && picked === i && <span className="font-black">✕ Sai</span>}
                          </button>
                        </li>
                      )
                    })}
                  </ul>

                  <div aria-live="polite">
                    {answered && (
                      <p className="kc-pop kc-tone kc-tone-blue rounded-2xl border-2 p-4 text-sm leading-relaxed">
                        <strong>{picked === question.answer ? 'Chính xác! ' : 'Chưa đúng. '}</strong>{question.explain}
                      </p>
                    )}
                  </div>
                  {answered && (
                    <button ref={nextRef} type="button" onClick={next} className="kc-focus ml-auto flex items-center gap-2 rounded-full bg-[#064E3B] border-2 border-[#BEF264] px-6 py-3 text-sm font-black text-white cursor-pointer">
                      {index === TOTAL - 1 ? 'Xem kết quả' : 'Câu tiếp theo'} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
