'use client'

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { isMuted, playSound, setMuted, subscribeMuted } from '@/lib/kiem-chung/sound'

export function Reveal({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setVisible(true)
      observer.disconnect()
    }, { threshold: 0.04 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className={`kc-reveal ${className}`} data-visible={visible}>
      {children}
    </div>
  )
}

export function SectionHeading({
  icon: Icon, tag, title, highlight, children, onEmerald = false,
}: {
  icon: React.ElementType
  tag: string
  title: string
  highlight: string
  children: React.ReactNode
  onEmerald?: boolean
}) {
  return (
    <Reveal className="text-center space-y-4 max-w-3xl mx-auto">
      <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#BEF264] border border-[#064E3B] text-[#064E3B] font-mono text-xs font-black uppercase tracking-wider shadow-[0_3px_0_#064E3B]">
        <Icon className="w-3.5 h-3.5" aria-hidden="true" />
        {tag}
      </span>
      <h2 className={`text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight leading-tight ${onEmerald ? 'text-white drop-shadow-[0_4px_0_#064E3B]' : 'text-[#0F172A] dark:text-[#F8FAFC]'}`}>
        {title}{' '}
        <span className="inline-block rounded-xl bg-[#BEF264] text-[#064E3B] px-2.5 py-0.5 drop-shadow-none">
          {highlight}
        </span>
      </h2>
      <p className={onEmerald ? 'text-[19px] font-bold text-white leading-relaxed' : 'text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed'}>
        {children}
      </p>
    </Reveal>
  )
}

export function SoundToggle() {
  const muted = useSyncExternalStore(subscribeMuted, isMuted, () => false)
  const Icon = muted ? VolumeX : Volume2

  const toggle = () => {
    setMuted(!muted)
    if (muted) playSound('good')
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={!muted}
      className="kc-focus fixed bottom-24 md:bottom-4 right-4 z-30 inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-[#064E3B] text-white border-2 border-[#BEF264] text-xs font-bold shadow-lg cursor-pointer"
    >
      <Icon className="w-4 h-4 text-[#BEF264]" aria-hidden="true" />
      <span className="sr-only sm:not-sr-only">Âm thanh: {muted ? 'Tắt' : 'Bật'}</span>
    </button>
  )
}
