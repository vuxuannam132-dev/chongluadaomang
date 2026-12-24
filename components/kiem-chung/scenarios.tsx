'use client'

import React, { useEffect, useRef, useState } from 'react'
import { MessagesSquare, Phone, RotateCcw, ShieldCheck, Skull } from 'lucide-react'
import { SCENARIOS, type Scenario } from '@/lib/kiem-chung/content'
import { addUnique, keyToOptionIndex } from '@/lib/kiem-chung/logic'
import { playSound } from '@/lib/kiem-chung/sound'
import { SectionHeading, Reveal } from './shared'
import { BadLink3D, Malware3D } from './objects-3d'

interface Line { from: 'them' | 'me'; text: string }

const linesOf = (scenario: Scenario, nodeId: string): Line[] =>
  scenario.nodes[nodeId].messages.map((text) => ({ from: 'them', text }))

function PhoneChat({ scenario, onFinish }: { scenario: Scenario; onFinish: (safe: boolean) => void }) {
  const [nodeId, setNodeId] = useState(scenario.start)
  const [lines, setLines] = useState<Line[]>(() => linesOf(scenario, scenario.start))
  const logRef = useRef<HTMLDivElement>(null)
  const screenRef = useRef<HTMLDivElement>(null)
  const node = scenario.nodes[nodeId]

  useEffect(() => {
    const log = logRef.current
    if (log) log.scrollTop = log.scrollHeight
  }, [lines])

  const choose = (index: number) => {
    const choice = node.choices?.[index]
    if (!choice) return
    const next = scenario.nodes[choice.next]
    setNodeId(choice.next)
    setLines((l) => [...l, { from: 'me', text: choice.label }, ...linesOf(scenario, choice.next)])
    playSound(next.outcome === 'safe' ? 'win' : next.outcome === 'lost' ? 'bad' : 'message')
    if (next.outcome) onFinish(next.outcome === 'safe')
    screenRef.current?.focus({ preventScroll: true })
  }

  const restart = () => {
    setNodeId(scenario.start)
    setLines(linesOf(scenario, scenario.start))
    playSound('tap')
  }

  const onKey = (e: React.KeyboardEvent) => {
    const index = keyToOptionIndex(e.key, node.choices?.length ?? 0)
    if (index === null) return
    e.preventDefault()
    choose(index)
  }

  return (
    <div ref={screenRef} tabIndex={0} onKeyDown={onKey} role="group" aria-label={`Kịch bản ${scenario.title}. Nhấn phím 1 hoặc 2 để chọn.`} className="kc-focus mx-auto w-full max-w-[400px] rounded-[2.5rem] border-[10px] border-[#0B1220] bg-[var(--bg-surface)] shadow-2xl overflow-hidden">
      <div className="flex items-center gap-3 bg-[#064E3B] px-4 py-3 text-white">
        <span className="w-9 h-9 rounded-full bg-[#BEF264] flex items-center justify-center text-[#064E3B]"><Phone className="w-4 h-4" aria-hidden="true" /></span>
        <div>
          <p className="text-sm font-black">{scenario.contact}</p>
          <p className="text-[11px]">{scenario.channel} · Mô phỏng</p>
        </div>
      </div>

      <div ref={logRef} className="h-72 overflow-y-auto space-y-2.5 p-4" aria-live="polite">
        {lines.map((line, i) => (
          <p key={i} className={`kc-pop max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${line.from === 'me' ? 'ml-auto rounded-br-sm bg-[#047857] text-white' : 'rounded-bl-sm bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'}`}>
            {line.text}
          </p>
        ))}
      </div>

      <div className="border-t border-[var(--border-subtle)] p-3 space-y-2 min-h-[150px]">
        {node.choices?.map((choice, i) => (
          <button key={`${nodeId}-${choice.label}`} type="button" onClick={() => choose(i)} className="kc-focus w-full flex items-center gap-2.5 rounded-2xl border-2 border-[#1F8A65] px-3 py-2.5 text-left text-sm font-bold text-[var(--text-primary)] cursor-pointer hover:bg-[var(--bg-surface-muted)]">
            <kbd className="w-6 h-6 shrink-0 rounded-md bg-[#BEF264] text-[#064E3B] font-mono text-xs font-black flex items-center justify-center">{i + 1}</kbd>
            {choice.label}
          </button>
        ))}
        {node.outcome && (
          <div className={`kc-pop kc-tone rounded-2xl border-2 p-3.5 space-y-2 ${node.outcome === 'safe' ? 'kc-tone-emerald' : 'kc-tone-coral kc-shake'}`}>
            <p className="flex items-center gap-2 font-black">
              {node.outcome === 'safe' ? <ShieldCheck className="w-5 h-5" aria-hidden="true" /> : <Skull className="w-5 h-5" aria-hidden="true" />}
              {node.outcome === 'safe' ? 'Bạn an toàn!' : 'Bạn đã mất tiền!'}
            </p>
            <p className="text-sm leading-relaxed">{node.lesson}</p>
            <button type="button" onClick={restart} className="kc-focus kc-solid inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-black cursor-pointer">
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" /> Chơi lại
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export function Scenarios() {
  const [activeId, setActiveId] = useState(SCENARIOS[0].id)
  const [survived, setSurvived] = useState<string[]>([])
  const active = SCENARIOS.find((s) => s.id === activeId) ?? SCENARIOS[0]

  return (
    <section id="kich-ban" className="relative scroll-mt-16 overflow-hidden bg-section-emerald px-4 sm:px-6 py-20 sm:py-24">
      <Malware3D className="hidden xl:block absolute bottom-24 left-12" />
      <BadLink3D className="hidden xl:block absolute top-32 right-12" />
      <div className="relative max-w-5xl mx-auto space-y-10">
        <SectionHeading icon={MessagesSquare} tag="Kịch bản lừa đảo phổ biến" title="Nhập vai:" highlight="bạn sẽ làm gì?" onEmerald>
          Bốn tình huống thường gặp ngoài đời. Chọn cách trả lời và xem hậu quả ngay, sai ở đây không mất đồng nào.
        </SectionHeading>

        <Reveal className="grid gap-8 lg:grid-cols-[1fr_400px] items-start">
          <div className="space-y-3">
            {SCENARIOS.map((s, i) => {
              const selected = s.id === active.id
              return (
                <button key={s.id} type="button" aria-pressed={selected} onClick={() => { setActiveId(s.id); playSound('tap') }} className={`kc-focus w-full flex items-center gap-4 rounded-2xl border-2 px-5 py-4 text-left cursor-pointer transition-transform ${selected ? 'bg-white text-[#064E3B] border-[#BEF264] translate-x-2' : 'bg-[#064E3B] text-white border-white/25'}`}>
                  <span className={`font-mono text-2xl font-black ${selected ? 'text-[#047857]' : 'text-[#BEF264]'}`}>{String(i + 1).padStart(2, '0')}</span>
                  <span className="flex-1">
                    <span className="block font-black">{s.title}</span>
                    <span className="block text-xs">{s.channel}</span>
                  </span>
                  {survived.includes(s.id) && <span className="rounded-full bg-[#BEF264] px-2.5 py-0.5 text-[11px] font-black text-[#064E3B]">✓ Đã thoát</span>}
                </button>
              )
            })}
            <p className="rounded-2xl bg-[#064E3B] px-5 py-3 text-sm font-bold text-white" aria-live="polite">
              Bạn đã thoát bẫy {survived.length}/{SCENARIOS.length} kịch bản.
            </p>
          </div>
          <PhoneChat key={active.id} scenario={active} onFinish={(safe) => safe && setSurvived((l) => addUnique(l, active.id))} />
        </Reveal>
      </div>
    </section>
  )
}
