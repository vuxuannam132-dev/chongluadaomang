'use client'

import React, { useState } from 'react'
import { playSound } from '@/lib/kiem-chung/sound'

const SLAB_STEP = 1.6

/** Tạo độ dày cho hình SVG bằng cách xếp nhiều lớp dọc trục Z. */
function Extrude({ layers, step, render }: { layers: number; step: number; render: (top: boolean) => React.ReactNode }) {
  return (
    <>
      {Array.from({ length: layers }, (_, i) => (
        <div key={i} className="kc-layer" style={{ transform: `translateZ(${(i - layers / 2) * step}px)` }}>
          {render(i === layers - 1)}
        </div>
      ))}
    </>
  )
}

/** Khối bo tròn có độ dày: xếp các lát cùng bo góc dọc trục Z. */
function Slab({
  w, h, d, r, face, edge, children, style,
}: {
  w: number
  h: number
  d: number
  r: number
  face: string
  edge: string
  children?: React.ReactNode
  style?: React.CSSProperties
}) {
  const layers = Math.max(2, Math.ceil(d / SLAB_STEP))
  return (
    <div className="kc-box" style={{ width: w, height: h, ...style }}>
      <Extrude
        layers={layers}
        step={SLAB_STEP}
        render={(top) => (
          <div className="h-full w-full overflow-hidden" style={{ borderRadius: r, background: top ? face : edge }}>
            {top && children}
          </div>
        )}
      />
    </div>
  )
}

function Scene({ children, className = '', delay = '0s' }: { children: React.ReactNode; className?: string; delay?: string }) {
  return (
    <div className={`[perspective:700px] ${className}`}>
      <div className="kc-bob" style={{ animationDelay: delay }}>
        <div className="kc-tilt">{children}</div>
      </div>
    </div>
  )
}

export function Padlock3D({ className }: { className?: string }) {
  const [open, setOpen] = useState(false)
  const toggle = () => {
    setOpen((v) => !v)
    playSound('unlock')
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={open}
      aria-label={open ? 'Đóng ổ khóa bảo mật' : 'Mở thử ổ khóa bảo mật'}
      className={`kc-focus rounded-3xl cursor-pointer ${className ?? ''}`}
    >
      <Scene>
        <div className="kc-3d" style={{ width: 96, height: 122 }}>
          <div className="kc-shackle kc-layer" data-open={open} style={{ height: 70 }}>
            <Extrude
              layers={6}
              step={2}
              render={(top) => (
                <svg width="96" height="70" viewBox="0 0 96 70" fill="none">
                  <path d="M26 68V32a22 22 0 0 1 44 0v36" stroke={top ? '#E2E8F0' : '#64748B'} strokeWidth="11" strokeLinecap="round" />
                </svg>
              )}
            />
          </div>
          <Slab w={84} h={68} d={24} r={26} style={{ left: 6, top: 54 }} face="linear-gradient(135deg,#34D399,#047857)" edge="#065F46">
            <svg width="84" height="68" viewBox="0 0 84 68">
              <rect x="1" y="1" width="82" height="66" rx="25" fill="none" stroke="#BEF264" strokeWidth="2" />
              <circle cx="42" cy="28" r="9" fill="#064E3B" />
              <path d="M38 32h8l3 19H35z" fill="#064E3B" />
              <circle cx="42" cy="28" r="4" fill={open ? '#FCA5A5' : '#BEF264'} />
            </svg>
          </Slab>
        </div>
      </Scene>
    </button>
  )
}

export function Laptop3D({ className }: { className?: string }) {
  return (
    <div className={`pointer-events-none select-none ${className ?? ''}`} aria-hidden="true">
      <Scene delay="-1.6s">
        <div className="kc-3d" style={{ width: 176, height: 130 }}>
          <Slab w={160} h={106} d={8} r={16} style={{ left: 8, top: 0 }} face="#334155" edge="#64748B">
            <div className="m-2 h-[90px] rounded-xl bg-[#06120E] p-2.5 font-mono text-[10px] leading-relaxed text-left">
              <div className="text-[#BEF264] font-bold">&gt;_ scan --deep</div>
              <div className="text-emerald-300">✓ SSL: verified</div>
              <div className="text-red-300">✗ link: nguy hiểm</div>
              <div className="text-amber-300">Firewall: ACTIVE ▌</div>
            </div>
          </Slab>
          <Slab w={176} h={70} d={8} r={18} style={{ left: 0, top: 74, transform: 'translateZ(34px) rotateX(90deg)' }} face="repeating-linear-gradient(90deg,#CBD5E1 0 9px,#94A3B8 9px 11px)" edge="#64748B" />
        </div>
      </Scene>
    </div>
  )
}

export function LogStack3D({ className }: { className?: string }) {
  return (
    <div className={`pointer-events-none select-none ${className ?? ''}`} aria-hidden="true">
      <Scene delay="-3s">
        <div className="kc-3d" style={{ width: 188, height: 96 }}>
          <Slab w={188} h={96} d={16} r={24} face="#09131C" edge="#4D7C0F">
            <div className="px-4 py-3 font-mono text-[10px] leading-relaxed text-left">
              <div className="flex justify-between text-[#BEF264] font-black"><span>LOG://INSPECT</span><span>200 OK</span></div>
              <div className="text-sky-300">01 hash: &quot;9f8a..c2e&quot;</div>
              <div className="text-rose-300 font-bold">02 risk: HIGH_PHISH</div>
              <div className="text-emerald-300">03 action: QUARANTINED</div>
            </div>
          </Slab>
        </div>
      </Scene>
    </div>
  )
}

export function BadLink3D({ className }: { className?: string }) {
  return (
    <div className={`pointer-events-none select-none ${className ?? ''}`} aria-hidden="true">
      <Scene delay="-0.8s">
        <div className="kc-3d" style={{ width: 204, height: 58 }}>
          <Slab w={204} h={58} d={16} r={29} face="#B91C1C" edge="#7F1D1D">
            <div className="px-6 py-2 text-white text-left font-mono">
              <div className="text-[10px] font-black">⚠ CẢNH BÁO LINK ĐỘC</div>
              <div className="text-sm font-black"><span className="line-through">http://</span>luadao.org</div>
            </div>
          </Slab>
        </div>
      </Scene>
    </div>
  )
}

export function Malware3D({ className }: { className?: string }) {
  return (
    <div className={`pointer-events-none select-none ${className ?? ''}`} aria-hidden="true">
      <Scene delay="-2.2s">
        <div className="kc-crawl">
          <div className="kc-3d" style={{ width: 92, height: 92 }}>
            <Extrude
              layers={9}
              step={2.5}
              render={(top) => (
                <svg width="92" height="92" viewBox="0 0 92 92" fill="none">
                  <path d="M22 36 6 28M20 52H4M24 66 10 80M70 36l16-8M72 52h16M68 66l14 14M36 18 28 4M56 18l8-14" stroke={top ? '#FCA5A5' : '#7F1D1D'} strokeWidth="6" strokeLinecap="round" />
                  <ellipse cx="46" cy="52" rx="28" ry="32" fill={top ? '#EF4444' : '#991B1B'} />
                  <circle cx="46" cy="22" r="13" fill={top ? '#F87171' : '#7F1D1D'} />
                  {top && (
                    <>
                      <path d="M46 36v46" stroke="#450A0A" strokeWidth="3" />
                      <circle cx="40" cy="20" r="3" fill="#FEF08A" />
                      <circle cx="52" cy="20" r="3" fill="#FEF08A" />
                      <path d="m31 48 9 9m0-9-9 9M52 48l9 9m0-9-9 9" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
                    </>
                  )}
                </svg>
              )}
            />
          </div>
        </div>
      </Scene>
    </div>
  )
}
