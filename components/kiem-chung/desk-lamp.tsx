'use client'

import React, { useEffect, useRef, useState } from 'react'
import { createRope, ropePath, stepRope, type Point } from '@/lib/kiem-chung/rope'
import { playSound } from '@/lib/kiem-chung/sound'

const ANCHOR = { x: 288, y: 168 }
const SEGMENTS = 14
const SEGMENT = 11
const LENGTH = SEGMENTS * SEGMENT
const MAX_REACH = LENGTH * 1.3
const PULL_TO_LIGHT = 22
const FRAME_MS = 1000 / 60
const MAX_STEPS = 6
const VIEW = { width: 420, height: 440 }

/** Đèn bàn: kéo dây giật xuống là bật. */
export function DeskLamp({ lit, onTurnOn }: { lit: boolean; onTurnOn: () => void }) {
  const svg = useRef<SVGSVGElement>(null)
  const [initial] = useState(() => createRope(ANCHOR, SEGMENTS, SEGMENT))
  const rope = useRef(initial)
  const hand = useRef<Point | null>(null)
  const fired = useRef(false)
  const [knots, setKnots] = useState(initial)

  useEffect(() => {
    let frame = 0
    let last = 0
    const tick = (now: number) => {
      // Tính theo thời gian thật để máy chậm vẫn đung đưa đúng tốc độ.
      const steps = last ? Math.min(MAX_STEPS, Math.max(1, Math.round((now - last) / FRAME_MS))) : 1
      last = now
      for (let i = 0; i < steps; i++) rope.current = stepRope(rope.current, SEGMENT, hand.current)
      setKnots(rope.current)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  const switchOn = () => {
    if (fired.current) return
    fired.current = true
    playSound('unlock')
    onTurnOn()
  }

  const toView = (e: React.PointerEvent): Point => {
    const matrix = svg.current!.getScreenCTM()!.inverse()
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix)
    const dx = p.x - ANCHOR.x
    const dy = p.y - ANCHOR.y
    const scale = Math.min(1, MAX_REACH / (Math.hypot(dx, dy) || 1))
    return { x: ANCHOR.x + dx * scale, y: ANCHOR.y + dy * scale }
  }

  const drag = (e: React.PointerEvent) => {
    if (!hand.current) return
    hand.current = toView(e)
    if (hand.current.y - ANCHOR.y > LENGTH + PULL_TO_LIGHT) switchOn()
  }

  const release = () => {
    hand.current = null
  }

  /** Bàn phím hoặc cú nhấp đơn: giật dây một cái rồi bật. */
  const yank = () => {
    rope.current = rope.current.map((k, i) => (i ? { ...k, py: k.y - 9, px: k.x - 3 } : k))
    switchOn()
  }

  const end = knots[knots.length - 1]

  return (
    <svg ref={svg} viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} className="w-[min(92vw,26rem)] max-h-[68vh] select-none overflow-visible" role="group" aria-label="Đèn bàn. Kéo dây để bật đèn.">
      <defs>
        <radialGradient id="lampGlow">
          <stop offset="0" stopColor="#FEF9C3" stopOpacity="0.95" />
          <stop offset="0.45" stopColor="#FACC15" stopOpacity="0.45" />
          <stop offset="1" stopColor="#FACC15" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lampCone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FDE047" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FDE047" stopOpacity="0.05" />
        </linearGradient>
        <linearGradient id="lampMetal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#34D399" />
          <stop offset="1" stopColor="#065F46" />
        </linearGradient>
      </defs>

      {lit && <path d="M172 150 L292 150 L392 412 L96 412 Z" fill="url(#lampCone)" />}
      <rect x="10" y="412" width="400" height="14" rx="7" fill="#7C5A3A" />

      {/* Đế và cần đèn */}
      <ellipse cx="90" cy="408" rx="62" ry="12" fill="url(#lampMetal)" />
      <path d="M90 402 C 40 300 60 170 118 92 C 140 62 180 58 214 80" fill="none" stroke="url(#lampMetal)" strokeWidth="13" strokeLinecap="round" />
      <circle cx="60" cy="256" r="11" fill="#A7F3D0" />

      {/* Chao và bóng đèn */}
      <circle cx="232" cy="156" r={lit ? 110 : 38} fill="url(#lampGlow)" opacity={lit ? 1 : 0.35} />
      <circle cx="232" cy="150" r="26" fill={lit ? '#FDE047' : '#A8892A'} />
      <path d="M222 150 q10 -16 20 0" fill="none" stroke={lit ? '#FFFBEB' : '#5C4A12'} strokeWidth="3" strokeLinecap="round" />
      <path d="M205 66 Q 252 52 270 88 L 306 146 Q 310 156 298 156 L 168 156 Q 156 156 162 146 Z" fill="url(#lampMetal)" stroke="#022C22" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="212" cy="76" r="12" fill="#065F46" />

      {/* Dây kéo */}
      <circle cx={ANCHOR.x} cy={ANCHOR.y - 12} r="5" fill="#D6B36A" />
      <path d={ropePath([{ x: ANCHOR.x, y: ANCHOR.y - 12 }, ...knots])} fill="none" stroke="#E9C77B" strokeWidth="3.5" strokeLinecap="round" />

      <g
        role="button"
        tabIndex={0}
        aria-label="Kéo dây bật đèn"
        className="kc-focus cursor-grab active:cursor-grabbing"
        style={{ touchAction: 'none' }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          hand.current = toView(e)
        }}
        onPointerMove={drag}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' && e.key !== ' ') return
          e.preventDefault()
          yank()
        }}
      >
        <circle cx={end.x} cy={end.y + 10} r="30" fill="transparent" />
        <circle cx={end.x} cy={end.y + 10} r="12" fill="#FACC15" stroke="#854D0E" strokeWidth="3" />
      </g>
    </svg>
  )
}
