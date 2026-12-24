'use client'

import React from 'react'
import { ArrowDown, ArrowRight, Gamepad2, Lightbulb, Search, Sparkles } from 'lucide-react'
import { HASHTAGS, HERO_STATS } from '@/lib/kiem-chung/content'
import { BadLink3D, Laptop3D, LogStack3D, Malware3D, Padlock3D } from './objects-3d'

const MAX_TILT_DEG = 22

export function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function followPointer(e: React.PointerEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect()
  const x = (e.clientX - rect.left) / rect.width - 0.5
  const y = (e.clientY - rect.top) / rect.height - 0.5
  e.currentTarget.style.setProperty('--ry', `${x * MAX_TILT_DEG * 2}deg`)
  e.currentTarget.style.setProperty('--rx', `${-y * MAX_TILT_DEG}deg`)
}

function Stamp() {
  return (
    <div className="relative w-24 h-24 rounded-full bg-[#BEF264] border-2 border-[#064E3B] shadow-[0_7px_0_#064E3B]" aria-hidden="true">
      <svg viewBox="0 0 120 120" className="w-full h-full animate-spin-slow">
        <path id="kcStamp" d="M60 60m-42 0a42 42 0 1 1 84 0a42 42 0 1 1-84 0" fill="none" />
        <text fill="#064E3B" fontSize="10.2" fontWeight="900" letterSpacing="1.4">
          <textPath href="#kcStamp">KIỂM TRA TRƯỚC • TIN TƯỞNG SAU •</textPath>
        </text>
      </svg>
      <ArrowRight className="absolute inset-0 m-auto w-7 h-7 text-[#064E3B] -rotate-45" strokeWidth={3} />
    </div>
  )
}

export function Hero({ onResetLight }: { onResetLight: () => void }) {
  return (
    <section
      onPointerMove={followPointer}
      className="relative min-h-[calc(100vh-4rem)] flex flex-col overflow-hidden bg-section-emerald"
    >
      <button
        type="button"
        onClick={onResetLight}
        className="kc-focus absolute top-4 left-4 z-20 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#064E3B] border border-white/40 text-white text-xs font-mono font-bold cursor-pointer"
      >
        <Lightbulb className="w-3.5 h-3.5 text-[#BEF264]" aria-hidden="true" />
        Tắt đèn thử lại
      </button>

      <Padlock3D className="hidden lg:block absolute top-24 left-8 2xl:left-24 z-10" />
      <BadLink3D className="hidden xl:block absolute top-20 right-8 2xl:right-24" />
      <Laptop3D className="hidden xl:block absolute bottom-32 left-8 2xl:left-24" />
      <LogStack3D className="hidden xl:block absolute bottom-52 right-8 2xl:right-24" />
      <Malware3D className="hidden xl:block absolute top-[42%] right-16 2xl:right-48" />
      <div className="hidden xl:block absolute bottom-24 right-12 animate-bob-equilibrium">
        <Stamp />
      </div>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-4 py-20 max-w-3xl mx-auto space-y-6">
        <p className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#BEF264] border-2 border-[#064E3B] text-[#064E3B] shadow-[0_3px_0_#064E3B] font-mono text-xs sm:text-sm font-black tracking-widest uppercase">
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          #SoiSangSuThat
        </p>

        <h1 className="text-4xl sm:text-6xl font-black uppercase tracking-tight text-white leading-[1.12]">
          <span className="block drop-shadow-[0_5px_0_#064E3B]">Soi kỹ tin đồn</span>
          <span className="block text-[#BEF264] drop-shadow-[0_5px_0_#064E3B]">chắn đứng lừa đảo!</span>
        </h1>

        <p className="text-[19px] font-bold text-white leading-relaxed">
          Đừng vội tin lời hù dọa hay món hời trên mạng. Lật thẻ, soi bẫy, nhập vai và tự kiểm tra để giữ an toàn cho cả gia đình.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <button
            type="button"
            onClick={() => scrollToId('dau-hieu')}
            className="kc-focus inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white text-[#064E3B] font-black shadow-[0_5px_0_#064E3B] cursor-pointer"
          >
            Bắt đầu khám phá
            <ArrowDown className="w-5 h-5 animate-bounce" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollToId('trac-nghiem')}
            className="kc-focus inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#064E3B] border-2 border-white/80 text-white font-bold shadow-[0_5px_0_#042f24] cursor-pointer"
          >
            <Gamepad2 className="w-5 h-5" aria-hidden="true" />
            Làm trắc nghiệm
          </button>
          <button
            type="button"
            onClick={() => scrollToId('tra-cuu-nhanh')}
            className="kc-focus inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#BEF264] text-[#064E3B] font-black shadow-[0_5px_0_#064E3B] cursor-pointer"
          >
            <Search className="w-5 h-5" aria-hidden="true" />
            Tra sổ đen
          </button>
        </div>

        <dl className="flex flex-wrap justify-center gap-3 pt-3">
          {HERO_STATS.map((s) => (
            <div key={s.label} className="flex items-baseline gap-2 px-4 py-2 rounded-2xl bg-[#064E3B] border border-white/25">
              <dt className="order-2 text-xs font-bold text-white">{s.label}</dt>
              <dd className="order-1 text-2xl font-black font-mono text-[#BEF264]">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="kc-marquee-wrap relative z-10 overflow-hidden bg-[#BEF264] border-y-4 border-[#064E3B] py-2.5" aria-hidden="true">
        <div className="kc-marquee">
          {[...HASHTAGS, ...HASHTAGS, ...HASHTAGS, ...HASHTAGS].map((tag, i) => (
            <span key={i} className={`px-6 font-mono text-sm font-black text-[#064E3B] whitespace-nowrap ${i < HASHTAGS.length ? '' : 'kc-dup'}`}>{tag} ✦</span>
          ))}
        </div>
      </div>
    </section>
  )
}
