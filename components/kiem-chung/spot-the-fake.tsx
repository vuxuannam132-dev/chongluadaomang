'use client'

import React, { useLayoutEffect, useRef, useState } from 'react'
import { CheckCircle2, Eye, Lightbulb, Lock, RotateCcw, Search, ShieldCheck } from 'lucide-react'
import { FAKE_SITE_CLUES, REAL_SITE_FACTS, type SiteClue } from '@/lib/kiem-chung/content'
import { addUnique, clamp, findClueAt, placeCallout, type Box } from '@/lib/kiem-chung/logic'
import { playSound } from '@/lib/kiem-chung/sound'
import { SectionHeading, Reveal } from './shared'
import { FakeSite } from './fake-site'

const ZOOM = 1.4
const KEY_STEP = 20
const LENS_RADIUS = { small: 68, large: 108 }
const SMALL_STAGE = 520
const HIT_SLACK = 6
const TAP_SLOP = 10

interface Zones { width: number; height: number; clues: Array<Box & { id: SiteClue['id'] }> }

/** Đo vị trí các vùng lỗi so với khung trang giả. */
function measure(stage: HTMLElement): Zones {
  const base = stage.getBoundingClientRect()
  const clues = Array.from(stage.querySelectorAll<HTMLElement>('[data-base] [data-clue]')).map((el) => {
    const r = el.getBoundingClientRect()
    return { id: el.dataset.clue as SiteClue['id'], x: r.left - base.left, y: r.top - base.top, width: r.width, height: r.height }
  })
  return { width: base.width, height: base.height, clues }
}

export function SpotTheFake() {
  const stageRef = useRef<HTMLDivElement>(null)
  const [zones, setZones] = useState<Zones>({ width: 0, height: 0, clues: [] })
  const [lens, setLens] = useState({ x: 70, y: 150 })
  const [found, setFound] = useState<string[]>([])
  const [openId, setOpenId] = useState<string | null>(null)
  const pressed = useRef<{ x: number; y: number } | null>(null)
  const total = FAKE_SITE_CLUES.length

  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const observer = new ResizeObserver(() => setZones(measure(stage)))
    observer.observe(stage)
    return () => observer.disconnect()
  }, [])

  const radius = zones.width < SMALL_STAGE ? LENS_RADIUS.small : LENS_RADIUS.large
  const activeId = findClueAt(zones.clues, lens, HIT_SLACK)
  const active = activeId === openId ? FAKE_SITE_CLUES.find((c) => c.id === activeId) : undefined
  const callout = active ? placeCallout(lens, radius, zones) : null

  const moveTo = (x: number, y: number) => {
    const point = { x: clamp(x, 0, zones.width), y: clamp(y, 0, zones.height) }
    setLens(point)
    if (openId && findClueAt(zones.clues, point, HIT_SLACK) !== openId) setOpenId(null)
    return point
  }

  /** Bấm vào chỗ đang soi: mở bảng giải thích và ghi nhận đã tìm ra. */
  const inspect = (point: { x: number; y: number }) => {
    const id = findClueAt(zones.clues, point, HIT_SLACK)
    setOpenId(id)
    if (!id || found.includes(id)) return
    const next = addUnique(found, id)
    setFound(next)
    playSound(next.length === total ? 'win' : 'good')
  }

  const follow = (e: React.PointerEvent) => {
    // Chuột: rê là soi. Cảm ứng: chạm hoặc kéo kính.
    if (e.pointerType !== 'mouse' && e.type === 'pointermove' && !e.currentTarget.hasPointerCapture(e.pointerId)) return
    const base = stageRef.current!.getBoundingClientRect()
    const point = moveTo(e.clientX - base.left, e.clientY - base.top)
    if (e.type === 'pointerdown') pressed.current = { x: e.clientX, y: e.clientY }
    return point
  }

  // Kéo kính thì không tính là bấm.
  const release = (e: React.PointerEvent) => {
    const start = pressed.current
    pressed.current = null
    if (!start || Math.hypot(e.clientX - start.x, e.clientY - start.y) > TAP_SLOP) return
    const base = stageRef.current!.getBoundingClientRect()
    inspect({ x: e.clientX - base.left, y: e.clientY - base.top })
  }

  const jumpTo = (id: string) => {
    const zone = zones.clues.find((z) => z.id === id)
    if (!zone) return
    setLens({ x: zone.x + zone.width / 2, y: zone.y + zone.height / 2 })
    setOpenId(found.includes(id) ? id : null)
    stageRef.current?.focus({ preventScroll: true })
  }

  const hint = () => {
    const missing = FAKE_SITE_CLUES.find((c) => !found.includes(c.id))
    if (missing) jumpTo(missing.id)
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      inspect(lens)
      return
    }
    const delta: Record<string, [number, number]> = {
      ArrowLeft: [-KEY_STEP, 0], ArrowRight: [KEY_STEP, 0], ArrowUp: [0, -KEY_STEP], ArrowDown: [0, KEY_STEP],
    }
    const step = delta[e.key]
    if (!step) return
    e.preventDefault()
    moveTo(lens.x + step[0], lens.y + step[1])
  }

  return (
    <section className="bg-section-emerald px-4 sm:px-6 py-16 sm:py-24 border-t border-white/20">
      <div className="max-w-6xl mx-auto space-y-10">
        <SectionHeading icon={Eye} tag="Thí nghiệm thật giả" title="Kính lúp" highlight="soi 5 lỗi" onEmerald>
          Trang dưới đây trông y như thật. Rê chuột hoặc kéo kính lúp đi khắp trang, thấy chỗ đáng ngờ thì bấm vào để xem giải thích.
        </SectionHeading>

        <Reveal className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] items-start">
          <div>
            <p className="mb-2 inline-block rounded-full bg-[#064E3B] px-3 py-1 text-xs font-black text-white">TRANG GIẢ MÔ PHỎNG ĐỂ HỌC</p>
            <div
              ref={stageRef}
              tabIndex={0}
              role="application"
              aria-label="Kính lúp soi trang giả. Dùng phím mũi tên để di chuyển kính, Enter để xem giải thích."
              onKeyDown={onKey}
              onPointerMove={follow}
              onPointerDown={follow}
              onPointerUp={release}
              className="kc-focus relative rounded-3xl border-4 border-[#064E3B] shadow-2xl lg:cursor-none"
            >
              <div data-base className="overflow-hidden rounded-[1.25rem]" aria-hidden="true">
                <FakeSite />
              </div>

              <div
                className="kc-lens absolute overflow-hidden rounded-full border-[6px] border-[#064E3B] bg-white"
                style={{ width: radius * 2, height: radius * 2, left: lens.x - radius, top: lens.y - radius, touchAction: 'none' }}
                onPointerDown={(e) => e.currentTarget.parentElement!.setPointerCapture(e.pointerId)}
                aria-hidden="true"
              >
                <div
                  className="pointer-events-none origin-top-left"
                  style={{
                    width: zones.width,
                    transform: `translate(${radius - 6 - lens.x * ZOOM}px, ${radius - 6 - lens.y * ZOOM}px) scale(${ZOOM})`,
                  }}
                >
                  <FakeSite revealed />
                </div>
              </div>

              {active && callout && (
                <>
                  <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
                    <defs>
                      <marker id="kcArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                        <path d="M0 0 10 5 0 10z" fill="#B91C1C" />
                      </marker>
                    </defs>
                    <line {...callout.line} stroke="#B91C1C" strokeWidth="3" strokeDasharray="7 6" markerEnd="url(#kcArrow)" />
                  </svg>
                  <div
                    key={active.id}
                    className="kc-pop pointer-events-none absolute rounded-2xl border-2 border-[#B91C1C] bg-[#FEF2F2] p-3 text-[#7F1D1D] shadow-xl"
                    style={{ left: callout.x, top: callout.y, width: callout.width }}
                  >
                    <p className="text-sm font-black">{active.name}</p>
                    <p className="text-xs font-semibold leading-snug">{active.explain}</p>
                  </div>
                </>
              )}
            </div>
            <p className="sr-only" aria-live="polite">{active ? `${active.name}: ${active.explain}` : ''}</p>
          </div>

          <div className="space-y-4">
            <div className="rounded-3xl bg-[#064E3B] border-2 border-[#BEF264] p-5 text-white space-y-4">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-2 font-black">
                  <Search className="w-5 h-5 text-[#BEF264]" aria-hidden="true" /> Đã soi ra {found.length}/{total}
                </p>
                <div className="flex gap-2">
                  <button type="button" onClick={hint} disabled={found.length === total} className="kc-focus inline-flex items-center gap-1 rounded-full bg-[#BEF264] px-3 py-1.5 text-xs font-black text-[#064E3B] cursor-pointer disabled:opacity-60">
                    <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" /> Gợi ý
                  </button>
                  <button type="button" onClick={() => { setFound([]); setOpenId(null) }} aria-label="Chơi lại" className="kc-focus rounded-full border border-white/50 p-1.5 cursor-pointer"><RotateCcw className="w-4 h-4" /></button>
                </div>
              </div>
              <ul className="space-y-2">
                {FAKE_SITE_CLUES.map((c, i) => (
                  <li key={c.id}>
                    {found.includes(c.id) ? (
                      <button type="button" onClick={() => jumpTo(c.id)} className="kc-focus kc-pop flex w-full items-center gap-2 rounded-2xl bg-[#BEF264] px-3 py-2 text-left text-sm font-black text-[#064E3B] cursor-pointer">
                        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" /> {c.name}
                      </button>
                    ) : (
                      <p className="rounded-2xl border border-dashed border-white/50 px-3 py-2 text-sm font-bold">Lỗi số {i + 1}: chưa tìm ra</p>
                    )}
                  </li>
                ))}
              </ul>
              {found.length === total && <p className="kc-pop text-sm font-black text-[#BEF264]">Xuất sắc! Bạn đã bóc trần toàn bộ trang giả.</p>}
            </div>

            <div className="kc-tone kc-tone-emerald rounded-3xl border-2 p-5 space-y-3">
              <p className="flex items-center gap-2 font-black"><ShieldCheck className="w-5 h-5" aria-hidden="true" /> Trang thật trông thế nào?</p>
              <p className="flex items-center gap-2 rounded-xl bg-[var(--bg-surface)] px-3 py-2 font-mono text-xs font-bold text-[var(--text-primary)]">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" /> https://dichvucong.gov.vn
              </p>
              <ul className="space-y-2 text-sm">
                {REAL_SITE_FACTS.map((fact) => (
                  <li key={fact} className="flex gap-2"><span aria-hidden="true">✓</span>{fact}</li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
