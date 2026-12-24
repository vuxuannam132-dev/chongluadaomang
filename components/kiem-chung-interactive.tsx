'use client'

import React, { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { AdvisoriesClient } from './advisories-client'
import { RealisticEdisonBulb } from './realistic-edison-bulb'
import { Hero } from './kiem-chung/hero'
import { WarningSigns } from './kiem-chung/warning-signs'
import { SpotTheFake } from './kiem-chung/spot-the-fake'
import { GoldenRules } from './kiem-chung/golden-rules'
import { Scenarios } from './kiem-chung/scenarios'
import { Quiz } from './kiem-chung/quiz'
import { Reveal, SectionHeading, SoundToggle } from './kiem-chung/shared'
import './kiem-chung/kiem-chung.css'

const LIGHT_REVEAL_MS = 1350

type LightState = 'off' | 'turning-on' | 'on'

/** Màn "tắt đèn": kéo dây bóng Edison để mở trang. */
function LightSwitchOverlay({ lit, onTurnOn, onSkip }: { lit: boolean; onTurnOn: () => void; onSkip: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onSkip()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onSkip])

  return (
    <div className={`fixed inset-0 z-40 flex flex-col items-center overflow-y-auto bg-[#06120E] transition-opacity duration-500 ${lit ? 'opacity-0 pointer-events-none delay-700' : 'opacity-100'}`}>
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(circle at 50% 25%, rgba(190,242,100,0.96) 0%, rgba(31,138,101,0.98) 45%, #1F8A65 100%)',
          clipPath: lit ? 'circle(150% at 50% 25%)' : 'circle(0% at 50% 25%)',
          transition: 'clip-path 0.85s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />
      <div className="relative z-10 pt-24 pb-8 flex flex-col items-center gap-4">
        <RealisticEdisonBulb onLightTurnOn={onTurnOn} isLit={lit} />
        <button type="button" onClick={onSkip} className="kc-focus text-sm font-bold text-white underline underline-offset-4 cursor-pointer">
          Bỏ qua (phím Esc)
        </button>
      </div>
    </div>
  )
}

export function KiemChungInteractive() {
  const [light, setLight] = useState<LightState>('off')

  useEffect(() => {
    if (light !== 'turning-on') return
    const timer = setTimeout(() => setLight('on'), LIGHT_REVEAL_MS)
    return () => clearTimeout(timer)
  }, [light])

  const resetLight = () => {
    setLight('off')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="relative w-full overflow-x-clip">
      {light !== 'on' && (
        <LightSwitchOverlay
          lit={light === 'turning-on'}
          onTurnOn={() => setLight('turning-on')}
          onSkip={() => setLight('on')}
        />
      )}

      {/* inert: không cho Tab lọt xuống nội dung khi đèn còn tắt */}
      <div inert={light === 'off'}>
        <Hero onResetLight={resetLight} />
        <WarningSigns />
        <SpotTheFake />
        <GoldenRules />
        <Scenarios />

        <section id="tra-cuu-nhanh" className="scroll-mt-16 bg-section-tech px-4 sm:px-6 py-20 text-[#0F172A] dark:text-[#F8FAFC]">
          <div className="max-w-6xl mx-auto space-y-8">
            <SectionHeading icon={Search} tag="Cơ sở dữ liệu cộng đồng" title="Tra cứu" highlight="sổ đen lừa đảo">
              Đối chiếu số tài khoản, số điện thoại đáng ngờ hoặc gửi báo cáo cho ban quản trị.
            </SectionHeading>
            <Reveal>
              <AdvisoriesClient />
            </Reveal>
          </div>
        </section>

        <Quiz />
        <SoundToggle />
      </div>
    </div>
  )
}
