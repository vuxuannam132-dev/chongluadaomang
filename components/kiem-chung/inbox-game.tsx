'use client'

import React, { useRef, useState } from 'react'
import { Check, Flame, Inbox, RotateCcw, ShieldAlert, ShieldCheck, Trophy, X } from 'lucide-react'
import { INBOX_MESSAGES } from '@/lib/kiem-chung/content'
import { judgeMessage, splitByFlags, swipeChoice, START_INBOX, type InboxState } from '@/lib/kiem-chung/logic'
import { playSound } from '@/lib/kiem-chung/sound'
import { SectionHeading, Reveal } from './shared'

const DRAG_TILT_PER_PX = 0.05

/** Trò phân loại tin nhắn: kéo thẻ (hoặc phím ← →) để chọn "Lừa" hay "Tin được". */
export function InboxGame() {
  const [state, setState] = useState<InboxState>(START_INBOX)
  const [picked, setPicked] = useState<boolean | null>(null)
  const [drag, setDrag] = useState(0)
  const dragStart = useRef<number | null>(null)

  const total = INBOX_MESSAGES.length
  const done = state.index >= total
  const message = INBOX_MESSAGES[Math.min(state.index, total - 1)]
  const answered = picked !== null
  const correct = picked === message.isScam

  const choose = (saysScam: boolean) => {
    if (answered || done) return
    setPicked(saysScam)
    setDrag(0)
    playSound(saysScam === message.isScam ? 'good' : 'bad')
  }

  const next = () => {
    if (picked === null) return
    const updated = judgeMessage(state, picked, message.isScam)
    setState(updated)
    setPicked(null)
    if (updated.index >= total) playSound('win')
    else playSound('message')
  }

  const reset = () => {
    setState(START_INBOX)
    setPicked(null)
    setDrag(0)
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); choose(true) }
    if (e.key === 'ArrowRight') { e.preventDefault(); choose(false) }
  }

  const endDrag = () => {
    if (dragStart.current === null) return
    dragStart.current = null
    const choice = swipeChoice(drag)
    if (choice === null) setDrag(0)
    else choose(choice)
  }

  const streak = answered ? (correct ? state.streak + 1 : 0) : state.streak

  return (
    <section id="dau-hieu" className="scroll-mt-16 overflow-hidden bg-section-tech px-4 sm:px-6 py-16 sm:py-24">
      <div className="max-w-3xl mx-auto space-y-8">
        <SectionHeading icon={Inbox} tag="Phản xạ 8 tin nhắn" title="Hộp thư" highlight="đáng ngờ">
          Kéo thẻ sang trái nếu là lừa, sang phải nếu tin được. Trên máy tính có thể dùng phím ← và →.
        </SectionHeading>

        <Reveal className="space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex flex-1 gap-1.5" role="img" aria-label={`Tin ${Math.min(state.index + 1, total)} trên ${total}`}>
              {INBOX_MESSAGES.map((m, i) => (
                <span key={m.id} className={`h-2 flex-1 rounded-full ${i < state.index ? 'bg-[#1F8A65]' : i === state.index ? 'bg-[#B45309]' : 'bg-[var(--border-subtle)]'}`} />
              ))}
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#064E3B] px-3 py-1 font-mono text-sm font-black text-white">
              <Flame className={`w-4 h-4 text-[#FBBF24] ${streak >= 2 ? 'kc-flame' : ''}`} aria-hidden="true" />
              {streak}
              <span className="sr-only"> câu đúng liên tiếp</span>
            </span>
          </div>

          {done ? (
            <div className="kc-pop rounded-[2rem] border-2 border-[#064E3B] bg-[#BEF264] p-8 text-center text-[#064E3B] space-y-3">
              <Trophy className="w-14 h-14 mx-auto" aria-hidden="true" />
              <p className="text-4xl font-black">{state.score}/{total}</p>
              <p className="font-bold">
                Chuỗi đúng dài nhất: {state.best}. {state.score === total ? 'Không tin nào qua được mắt bạn!' : 'Chơi lại để luyện thêm phản xạ nhé.'}
              </p>
              <button type="button" onClick={reset} className="kc-focus inline-flex items-center gap-2 rounded-full bg-[#064E3B] px-6 py-3 font-black text-white cursor-pointer">
                <RotateCcw className="w-4 h-4" aria-hidden="true" /> Chơi lại
              </button>
            </div>
          ) : (
            <>
              <div className="relative">
                <div className="absolute inset-x-6 -bottom-3 h-10 rounded-[2rem] border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)]" aria-hidden="true" />
                <div
                  key={message.id}
                  tabIndex={0}
                  role="group"
                  aria-label={`Tin nhắn từ ${message.sender}. Phím trái: lừa đảo, phím phải: tin được.`}
                  onKeyDown={onKey}
                  onPointerDown={(e) => {
                    if (answered) return
                    dragStart.current = e.clientX
                    e.currentTarget.setPointerCapture(e.pointerId)
                  }}
                  onPointerMove={(e) => dragStart.current !== null && setDrag(e.clientX - dragStart.current)}
                  onPointerUp={endDrag}
                  onPointerCancel={endDrag}
                  className="kc-focus kc-deal relative min-h-[260px] touch-pan-y select-none rounded-[2rem] border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xl cursor-grab active:cursor-grabbing"
                  style={{ transform: `translateX(${drag}px) rotate(${drag * DRAG_TILT_PER_PX}deg)`, transition: drag ? 'none' : 'transform .25s ease' }}
                >
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-[#064E3B] text-lg font-black text-white" aria-hidden="true">
                      {message.sender.charAt(0)}
                    </span>
                    <div>
                      <p className="font-black text-[var(--text-primary)]">{message.sender}</p>
                      <p className="text-xs text-[var(--text-secondary)]">{message.channel}</p>
                    </div>
                  </div>
                  <p className="mt-4 rounded-3xl rounded-tl-md bg-[var(--bg-page)] p-4 text-lg leading-relaxed text-[var(--text-primary)]">
                    {splitByFlags(message.text, answered ? message.flags : []).map((part, i) =>
                      part.flagged ? <mark key={i} className="kc-flag">{part.text}</mark> : <React.Fragment key={i}>{part.text}</React.Fragment>
                    )}
                  </p>
                  {drag !== 0 && (
                    <span className={`absolute top-4 right-4 rounded-full px-4 py-1.5 text-sm font-black text-white ${drag < 0 ? 'bg-[#B91C1C]' : 'bg-[#047857]'}`}>
                      {drag < 0 ? 'LỪA ĐẢO' : 'TIN ĐƯỢC'}
                    </span>
                  )}
                </div>
              </div>

              {answered ? (
                <div className={`kc-pop mt-6 rounded-3xl border-2 p-5 space-y-3 kc-tone ${correct ? 'kc-tone-emerald' : 'kc-tone-coral kc-shake'}`} role="status">
                  <p className="flex items-center gap-2 text-lg font-black">
                    {correct ? <Check className="w-5 h-5" aria-hidden="true" /> : <X className="w-5 h-5" aria-hidden="true" />}
                    {correct ? 'Chuẩn!' : 'Chưa đúng.'} Đây là {message.isScam ? 'tin lừa đảo' : 'tin bình thường'}.
                  </p>
                  <p className="leading-relaxed">{message.why}</p>
                  <button type="button" autoFocus onClick={next} className="kc-focus kc-solid rounded-full px-6 py-2.5 font-black cursor-pointer">
                    {state.index + 1 === total ? 'Xem kết quả' : 'Tin tiếp theo'}
                  </button>
                </div>
              ) : (
                <div className="mt-6 grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => choose(true)} className="kc-focus inline-flex items-center justify-center gap-2 rounded-full bg-[#B91C1C] py-4 text-lg font-black text-white shadow-[0_5px_0_#7F1D1D] cursor-pointer">
                    <ShieldAlert className="w-5 h-5" aria-hidden="true" /> Lừa đảo
                  </button>
                  <button type="button" onClick={() => choose(false)} className="kc-focus inline-flex items-center justify-center gap-2 rounded-full bg-[#047857] py-4 text-lg font-black text-white shadow-[0_5px_0_#064E3B] cursor-pointer">
                    <ShieldCheck className="w-5 h-5" aria-hidden="true" /> Tin được
                  </button>
                </div>
              )}
            </>
          )}
        </Reveal>
      </div>
    </section>
  )
}
