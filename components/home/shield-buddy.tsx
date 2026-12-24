'use client'

import React, { useEffect, useRef } from 'react'

export type BuddyMood = 'idle' | 'thinking' | 'safe' | 'suspicious' | 'danger'

const EYE_TRAVEL = 5

const MOODS: Record<BuddyMood, { light: string; dark: string; mouth: string; line: string }> = {
  idle: { light: '#D9F99D', dark: '#84CC16', mouth: 'M62 92q18 14 36 0', line: 'Dán thứ bạn nghi ngờ, mình soi giúp!' },
  thinking: { light: '#BAE6FD', dark: '#0284C7', mouth: 'M66 96h28', line: 'Đang soi từng dấu hiệu…' },
  safe: { light: '#BBF7D0', dark: '#16A34A', mouth: 'M58 88q22 26 44 0', line: 'Chưa thấy bẫy. Vẫn đừng đưa OTP nhé.' },
  suspicious: { light: '#FDE68A', dark: '#D97706', mouth: 'M62 98q18-8 36 2', line: 'Khoan đã, kiểm tra thêm cho chắc.' },
  danger: { light: '#FECACA', dark: '#DC2626', mouth: 'M62 102q18-20 36 0', line: 'Dừng lại! Đừng bấm, đừng chuyển tiền.' },
}

/** Linh vật khiên: mắt nhìn theo con trỏ, đổi màu theo kết quả kiểm tra. */
export function ShieldBuddy({ mood, className = '' }: { mood: BuddyMood; className?: string }) {
  const eyes = useRef<SVGGElement>(null)
  const { light, dark, mouth, line } = MOODS[mood]

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = eyes.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      const distance = Math.hypot(dx, dy) || 1
      el.style.translate = `${(dx / distance) * EYE_TRAVEL}px ${(dy / distance) * EYE_TRAVEL}px`
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <svg viewBox="0 0 160 176" className={`h-20 w-20 sm:h-28 sm:w-28 shrink-0 buddy-float ${mood === 'thinking' ? 'buddy-think' : ''}`} aria-hidden="true">
        <defs>
          <linearGradient id="buddyFill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={light} /><stop offset="1" stopColor={dark} />
          </linearGradient>
        </defs>
        <path d="M80 14c24 14 44 18 62 20 4 0 6 3 6 7 0 66-20 108-65 130a7 7 0 0 1-6 0C32 149 12 107 12 41c0-4 2-7 6-7 18-2 38-6 62-20z" fill="#064E3B" transform="translate(0 5)" />
        <path d="M80 8c24 14 44 18 62 20 4 0 6 3 6 7 0 66-20 108-65 130a7 7 0 0 1-6 0C32 143 12 101 12 35c0-4 2-7 6-7 18-2 38-6 62-20z" fill="url(#buddyFill)" stroke="#064E3B" strokeWidth="5" />
        <ellipse cx="46" cy="46" rx="18" ry="9" fill="#FFFFFF" opacity=".55" transform="rotate(-24 46 46)" />
        <g ref={eyes} style={{ transition: 'translate .12s' }}>
          <circle cx="58" cy="68" r="8" fill="#052E16" /><circle cx="102" cy="68" r="8" fill="#052E16" />
          <circle cx="61" cy="65" r="2.6" fill="#FFFFFF" /><circle cx="105" cy="65" r="2.6" fill="#FFFFFF" />
        </g>
        <path d={mouth} fill="none" stroke="#052E16" strokeWidth="6" strokeLinecap="round" />
      </svg>
      <p role="status" className="relative max-w-[15rem] rounded-3xl rounded-bl-md bg-white px-4 py-2.5 text-sm font-bold text-[#064E3B] shadow-[0_5px_0_#064E3B]">
        {line}
      </p>
    </div>
  )
}
