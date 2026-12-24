'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { Check, Search, ShieldCheck } from 'lucide-react'
import { RULE_3D, RULE_4B, RULE_TAC_TIM_TU } from '@/lib/kiem-chung/content'
import { getNextTabIndex } from '@/lib/kiem-chung/logic'
import { playSound } from '@/lib/kiem-chung/sound'
import { SectionHeading, Reveal } from './shared'
import { LogStack3D, Padlock3D } from './objects-3d'
import { scrollToId } from './hero'

const LAYERS = [
  { id: '3d', name: '3Đ', caption: 'Lớp 1 · Phòng ngừa mạng xã hội', tone: 'emerald' },
  { id: 'ttt', name: 'TẮC – TÌM – TỪ', caption: 'Lớp 2 · Phản xạ khi nhận tin lạ', tone: 'blue' },
  { id: '4b', name: '4B', caption: 'Lớp 3 · Khẩn cấp khi lỡ sập bẫy', tone: 'coral' },
] as const

const PAUSE_SECONDS = 5

function Layer3D() {
  return (
    <ol className="grid gap-4 md:grid-cols-3">
      {RULE_3D.map((rule, i) => (
        <li key={rule.title} className={`kc-tone kc-tone-${rule.tone} rounded-2xl border-2 p-5 space-y-3`}>
          <h3 className="flex items-center gap-2 text-lg font-black">
            <span className="kc-solid w-8 h-8 rounded-lg flex items-center justify-center text-sm">{i + 1}</span>
            {rule.title}
          </h3>
          <ul className="space-y-2 text-sm leading-relaxed">
            {rule.points.map((p) => (
              <li key={p} className="flex gap-2"><span aria-hidden="true">▸</span>{p}</li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  )
}

function LayerPause() {
  const [left, setLeft] = useState<number | null>(null)

  useEffect(() => {
    if (left === null || left === 0) return
    const timer = setTimeout(() => {
      setLeft(left - 1)
      playSound(left === 1 ? 'good' : 'tap')
    }, 1000)
    return () => clearTimeout(timer)
  }, [left])

  const counting = left !== null && left > 0
  return (
    <div className="space-y-5">
      <ol className="grid gap-4 md:grid-cols-3">
        {RULE_TAC_TIM_TU.map((r) => (
          <li key={r.word} className="kc-tone kc-tone-blue rounded-2xl border-2 p-5 space-y-2">
            <p className="text-4xl font-black">{r.word}</p>
            <h3 className="font-black">{r.meaning}</h3>
            <p className="text-sm leading-relaxed">{r.detail}</p>
          </li>
        ))}
      </ol>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <button type="button" onClick={() => setLeft(PAUSE_SECONDS)} disabled={counting} className="kc-focus rounded-full bg-[#064E3B] border-2 border-[#BEF264] px-6 py-3 text-sm font-black text-white cursor-pointer disabled:opacity-70">
          Tập “dừng 5 giây” ngay
        </button>
        <p className="text-sm font-bold text-[var(--text-primary)]" aria-live="polite">
          {counting && `Hít thở… còn ${left} giây`}
          {left === 0 && 'Tốt! Giờ bạn đủ tỉnh táo để TÌM cách kiểm chứng.'}
        </p>
      </div>
    </div>
  )
}

function Layer4B() {
  const [done, setDone] = useState<string[]>([])
  const toggle = (code: string) => {
    setDone((list) => (list.includes(code) ? list.filter((c) => c !== code) : [...list, code]))
    playSound('tap')
  }
  return (
    <div className="space-y-4">
      <p className="text-sm font-bold text-[var(--text-primary)]" aria-live="polite">
        Diễn tập: đã đánh dấu {done.length}/{RULE_4B.length} bước{done.length === RULE_4B.length && ' – bạn đã sẵn sàng ứng phó!'}
      </p>
      <ul className="grid gap-3 md:grid-cols-2">
        {RULE_4B.map((b) => {
          const checked = done.includes(b.code)
          return (
            <li key={b.code}>
              <button type="button" role="checkbox" aria-checked={checked} onClick={() => toggle(b.code)} className="kc-focus kc-tone kc-tone-coral w-full h-full flex gap-3 rounded-2xl border-2 p-4 text-left cursor-pointer">
                <span className={`w-9 h-9 shrink-0 rounded-xl flex items-center justify-center text-sm font-black ${checked ? 'bg-[#BEF264] text-[#064E3B]' : 'kc-solid'}`}>
                  {checked ? <Check className="w-5 h-5" strokeWidth={3} aria-hidden="true" /> : b.code}
                </span>
                <span>
                  <span className="block font-black">{b.code} · {b.title}</span>
                  <span className="block text-sm leading-relaxed">{b.detail}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function GoldenRules() {
  const [layer, setLayer] = useState(0)

  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const next = getNextTabIndex(e.key, layer, LAYERS.length)
    if (next === null) return
    e.preventDefault()
    setLayer(next)
    e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus()
  }

  return (
    <section id="quy-tac-vang" className="relative scroll-mt-16 overflow-hidden bg-section-tech px-4 sm:px-6 py-20 sm:py-24">
      <Padlock3D className="hidden 2xl:block absolute top-24 left-16" />
      <LogStack3D className="hidden 2xl:block absolute top-32 right-16" />
      <div className="relative max-w-6xl mx-auto space-y-10">
        <SectionHeading icon={ShieldCheck} tag="Biện pháp phòng tránh" title="Bộ quy tắc vàng:" highlight="3 lớp giáp">
          Từ phản xạ hằng ngày đến xử lý khẩn cấp. Chọn từng lớp giáp (bấm chuột hoặc dùng phím mũi tên) để luyện.
        </SectionHeading>

        <div role="tablist" aria-label="Ba lớp giáp" onKeyDown={onKey} className="mx-auto max-w-xl space-y-5">
          {LAYERS.map((l, i) => (
            <button
              key={l.id}
              id={`layer-tab-${l.id}`}
              type="button"
              role="tab"
              aria-selected={layer === i}
              aria-controls="layer-panel"
              tabIndex={layer === i ? 0 : -1}
              onClick={() => { setLayer(i); playSound('flip') }}
              className={`kc-plate kc-focus kc-tone-${l.tone} w-full flex items-center justify-between gap-3 rounded-2xl px-6 py-4 text-left cursor-pointer ${layer === i ? 'kc-solid' : 'kc-tone border-2'}`}
            >
              <span className="text-xl font-black">{l.name}</span>
              <span className="text-xs sm:text-sm font-bold text-right">{l.caption}</span>
            </button>
          ))}
        </div>

        <div id="layer-panel" role="tabpanel" aria-labelledby={`layer-tab-${LAYERS[layer].id}`} key={layer} className="kc-pop">
          {layer === 0 && <Layer3D />}
          {layer === 1 && <LayerPause />}
          {layer === 2 && <Layer4B />}
        </div>

        <Reveal className="flex flex-col md:flex-row items-center justify-between gap-5 rounded-3xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <p className="text-lg font-black text-[var(--text-primary)] text-center md:text-left">Đang có link hoặc tin nhắn khả nghi cần giải mã ngay?</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/#scanner" className="kc-focus inline-flex items-center gap-2 rounded-full bg-[#BEF264] border-2 border-[#064E3B] px-6 py-3 text-sm font-black text-[#064E3B]">
              <Search className="w-4 h-4" aria-hidden="true" /> Mở công cụ kiểm tra AI
            </Link>
            <button type="button" onClick={() => scrollToId('tra-cuu-nhanh')} className="kc-focus rounded-full border-2 border-[#1F8A65] px-6 py-3 text-sm font-bold text-[var(--text-primary)] cursor-pointer">
              Tra cứu STK đen
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
