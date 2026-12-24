'use client'

interface LucianStepperProps {
  currentStep: number // 0 to 3
  steps?: string[]
}

const DEFAULT_STEPS = ['Tiếp nhận & Cách ly', 'Bóc tách kỹ thuật', 'Đối soát AI & Data', 'Xuất báo cáo']

/**
 * LucianStepper — Lucian UX/UI #444
 * Accessible, animated multi-step progress bar with SVG checkmarks, breathing active halos, and expanding connector lines.
 */
export function LucianStepper({ currentStep, steps = DEFAULT_STEPS }: LucianStepperProps) {
  return (
    <div className="w-full py-3 px-4 rounded-xl mb-2" style={{ background: 'rgba(255,255,255,.03)', borderBottom: '1px solid rgba(255,255,255,.08)' }}>
      <ol className="relative flex items-center justify-between w-full max-w-lg mx-auto m-0 p-0 list-none" aria-label="Tiến trình kiểm chứng">
        {steps.map((label, idx) => {
          const isDone = idx < currentStep
          const isCur = idx === currentStep

          return (
            <li key={idx} className="relative flex-1 flex flex-col items-center gap-2">
              {/* Connector line to next step */}
              {idx > 0 && (
                <div
                  className="absolute top-[18px] right-1/2 w-full h-[2.5px] -z-0 overflow-hidden"
                  style={{ background: 'rgba(255,255,255,.12)' }}
                  aria-hidden="true"
                >
                  <span
                    className="block h-full transition-transform duration-500 ease-out"
                    style={{
                      background: 'var(--brand-purple)',
                      transformOrigin: '0 50%',
                      transform: idx <= currentStep ? 'scaleX(1)' : 'scaleX(0)',
                    }}
                  />
                </div>
              )}

              {/* Step circle */}
              <div
                className={`relative z-10 w-9 h-9 rounded-full flex items-center justify-center font-mono text-xs font-bold transition-all duration-300 ${
                  isCur ? 'scale-110' : ''
                }`}
                style={{
                  background: isDone
                    ? 'var(--brand-purple)'
                    : isCur
                    ? '#161B26'
                    : '#0D1117',
                  color: isDone ? '#FFFFFF' : isCur ? 'var(--brand-purple)' : '#6E7681',
                  boxShadow: isDone
                    ? '0 0 14px rgba(183,164,255,.5)'
                    : isCur
                    ? '0 0 0 2px var(--brand-purple), 0 0 12px rgba(183,164,255,.3)'
                    : 'inset 0 0 0 1.5px rgba(255,255,255,.12)',
                }}
              >
                {/* Breathing ring on current active step */}
                {isCur && (
                  <span
                    className="absolute inset-[-4px] rounded-full animate-ping pointer-events-none opacity-40"
                    style={{ border: '2px solid var(--brand-purple)' }}
                  />
                )}

                {isDone ? (
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m5 12.5 4.5 4.5L19 7.5" />
                  </svg>
                ) : (
                  <span>{idx + 1}</span>
                )}
              </div>

              {/* Step label */}
              <span
                className="text-[10px] sm:text-[11px] font-semibold text-center leading-tight sm:whitespace-nowrap transition-colors select-none"
                style={{
                  color: isCur ? '#F4F0E8' : isDone ? '#A5B4FC' : '#6E7681',
                  fontWeight: isCur ? 700 : 500,
                }}
              >
                {label}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
