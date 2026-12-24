'use client'

import React, { useState } from 'react'
import { AlertTriangle, Lightbulb, RotateCw } from 'lucide-react'
import { SCAM_TRICKS, TRICK_FILTERS, type ScamTrick, type TrickGroup } from '@/lib/kiem-chung/content'
import { addUnique, getNextTabIndex } from '@/lib/kiem-chung/logic'
import { playSound } from '@/lib/kiem-chung/sound'
import { SectionHeading, Reveal } from './shared'
import { Malware3D, BadLink3D } from './objects-3d'

function TrickCard({ trick, index, flipped, onFlip }: { trick: ScamTrick; index: number; flipped: boolean; onFlip: () => void }) {
  const number = String(index + 1).padStart(2, '0')
  return (
    <button
      type="button"
      onClick={onFlip}
      aria-pressed={flipped}
      className={`kc-flip kc-focus kc-tone-${trick.tone} block w-full h-full text-left rounded-3xl cursor-pointer`}
      data-flipped={flipped}
    >
      <span className="kc-flip-inner h-full">
        <span className="kc-flip-face flex flex-col gap-4 p-6 rounded-3xl border-2 kc-tone shadow-lg" aria-hidden={flipped}>
          <span className="flex items-center justify-between">
            <span className="kc-solid px-3 py-1 rounded-full font-mono text-xs font-black">CHIÊU {number}</span>
            <AlertTriangle className="w-6 h-6" aria-hidden="true" />
          </span>
          <span className="block text-xl font-black leading-snug">{trick.title}</span>
          <span className="block rounded-2xl rounded-tl-sm border border-[var(--t-line)] bg-[var(--bg-surface)] p-4 text-sm font-semibold text-[var(--text-primary)]">
            {trick.bait}
          </span>
          <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-black">
            <RotateCw className="w-4 h-4" aria-hidden="true" /> Lật để soi dấu hiệu
          </span>
        </span>
        <span className="kc-flip-face kc-flip-back flex flex-col gap-3 p-6 rounded-3xl border-2 kc-tone shadow-lg" aria-hidden={!flipped}>
          <span className="block text-base font-black">Dấu hiệu nhận biết</span>
          {trick.signs.map((sign) => (
            <span key={sign} className="flex gap-2 text-sm leading-relaxed">
              <span className="font-black" aria-hidden="true">▸</span>
              {sign}
            </span>
          ))}
          <span className="mt-auto flex gap-2 rounded-2xl bg-[var(--bg-surface)] p-3 text-sm font-bold text-[var(--text-primary)]">
            <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-[var(--t-line)]" aria-hidden="true" />
            {trick.remember}
          </span>
        </span>
      </span>
    </button>
  )
}

export function WarningSigns() {
  const [filter, setFilter] = useState<TrickGroup | 'all'>('all')
  const [flipped, setFlipped] = useState<string | null>(null)
  const [seen, setSeen] = useState<string[]>([])
  const visible = SCAM_TRICKS.filter((t) => filter === 'all' || t.group === filter)

  const flip = (id: string) => {
    setFlipped((current) => (current === id ? null : id))
    setSeen((list) => addUnique(list, id))
    playSound('flip')
  }

  const onTabKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const current = TRICK_FILTERS.findIndex((f) => f.id === filter)
    const next = getNextTabIndex(e.key, current, TRICK_FILTERS.length)
    if (next === null) return
    e.preventDefault()
    setFilter(TRICK_FILTERS[next].id)
    e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus()
  }

  return (
    <section id="dau-hieu" className="relative scroll-mt-16 overflow-hidden bg-section-tech px-4 sm:px-6 py-20 sm:py-24">
      <Malware3D className="hidden 2xl:block absolute top-24 left-16" />
      <BadLink3D className="hidden 2xl:block absolute top-32 right-16" />
      <div className="relative max-w-6xl mx-auto space-y-10">
        <SectionHeading icon={AlertTriangle} tag="Dấu hiệu lừa đảo" title="Lật thẻ," highlight="lộ bẫy">
          Mặt trước là câu mồi kẻ gian hay dùng. Bấm chuột hoặc nhấn Enter để lật và xem dấu hiệu công nghệ cao đằng sau.
        </SectionHeading>

        <div className="flex flex-col items-center gap-3">
          <div role="tablist" aria-label="Lọc chiêu trò" onKeyDown={onTabKey} className="flex flex-wrap justify-center gap-2">
            {TRICK_FILTERS.map((f) => {
              const active = f.id === filter
              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  tabIndex={active ? 0 : -1}
                  onClick={() => { setFilter(f.id); playSound('tap') }}
                  className={`kc-focus px-5 py-2 rounded-full border-2 text-sm font-bold cursor-pointer ${active ? 'bg-[#064E3B] border-[#BEF264] text-white' : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)]'}`}
                >
                  {f.label}
                </button>
              )
            })}
          </div>
          <p className="font-mono text-xs font-bold text-[var(--text-secondary)]" aria-live="polite">
            Đã lật {seen.length}/{SCAM_TRICKS.length} thẻ
          </p>
        </div>

        <Reveal>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((trick) => (
              <li key={trick.id} className="kc-pop min-h-[340px]">
                <TrickCard trick={trick} index={SCAM_TRICKS.indexOf(trick)} flipped={flipped === trick.id} onFlip={() => flip(trick.id)} />
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
