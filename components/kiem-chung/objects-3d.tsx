'use client'

import React, { useState } from 'react'
import { playSound } from '@/lib/kiem-chung/sound'

type Faces = { front: string; side: string; top: string }

/** Khối hộp 3D sáu mặt, tâm đặt tại giữa phần tử. */
function Box({
  w, h, d, faces, children, style,
}: {
  w: number
  h: number
  d: number
  faces: Faces
  children?: React.ReactNode
  style?: React.CSSProperties
}) {
  const face = (width: number, height: number, transform: string, background: string, content?: React.ReactNode) => (
    <div
      className="kc-face"
      style={{ width, height, left: (w - width) / 2, top: (h - height) / 2, transform, background, borderRadius: 4 }}
    >
      {content}
    </div>
  )
  return (
    <div className="kc-box" style={{ width: w, height: h, ...style }}>
      {face(w, h, `translateZ(${d / 2}px)`, faces.front, children)}
      {face(w, h, `rotateY(180deg) translateZ(${d / 2}px)`, faces.side)}
      {face(d, h, `rotateY(90deg) translateZ(${w / 2}px)`, faces.side)}
      {face(d, h, `rotateY(-90deg) translateZ(${w / 2}px)`, faces.side)}
      {face(w, d, `rotateX(90deg) translateZ(${h / 2}px)`, faces.top)}
      {face(w, d, `rotateX(-90deg) translateZ(${h / 2}px)`, faces.side)}
    </div>
  )
}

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
          <Box w={84} h={66} d={28} style={{ left: 6, top: 54 }} faces={{ front: 'linear-gradient(135deg,#34D399,#047857)', side: '#065F46', top: '#6EE7B7' }}>
            <svg width="84" height="66" viewBox="0 0 84 66">
              <rect x="1" y="1" width="82" height="64" rx="4" fill="none" stroke="#BEF264" strokeWidth="2" />
              <circle cx="42" cy="28" r="9" fill="#064E3B" />
              <path d="M38 32h8l3 19H35z" fill="#064E3B" />
              <circle cx="42" cy="28" r="4" fill={open ? '#FCA5A5' : '#BEF264'} />
            </svg>
          </Box>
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
          <Box w={160} h={104} d={8} style={{ left: 8, top: 0 }} faces={{ front: '#1E293B', side: '#475569', top: '#94A3B8' }}>
            <div className="m-1.5 h-[92px] rounded bg-[#06120E] p-2 font-mono text-[10px] leading-relaxed text-left">
              <div className="text-[#BEF264] font-bold">&gt;_ scan --deep</div>
              <div className="text-emerald-300">✓ SSL: verified</div>
              <div className="text-red-300">✗ link: nguy hiểm</div>
              <div className="text-amber-300">Firewall: ACTIVE ▌</div>
            </div>
          </Box>
          <Box w={176} h={8} d={96} style={{ left: 0, top: 104, transform: 'translateZ(46px)' }} faces={{ front: '#94A3B8', side: '#64748B', top: 'repeating-linear-gradient(90deg,#CBD5E1 0 9px,#64748B 9px 11px)' }} />
        </div>
      </Scene>
    </div>
  )
}

export function LogStack3D({ className }: { className?: string }) {
  return (
    <div className={`pointer-events-none select-none ${className ?? ''}`} aria-hidden="true">
      <Scene delay="-3s">
        <div className="kc-3d" style={{ width: 188, height: 92 }}>
          <Box w={188} h={92} d={16} faces={{ front: '#09131C', side: '#4D7C0F', top: '#BEF264' }}>
            <div className="p-2.5 font-mono text-[10px] leading-relaxed text-left">
              <div className="flex justify-between text-[#BEF264] font-black"><span>LOG://INSPECT</span><span>200 OK</span></div>
              <div className="text-sky-300">01 hash: &quot;9f8a..c2e&quot;</div>
              <div className="text-rose-300 font-bold">02 risk: HIGH_PHISH</div>
              <div className="text-emerald-300">03 action: QUARANTINED</div>
            </div>
          </Box>
        </div>
      </Scene>
    </div>
  )
}

export function BadLink3D({ className }: { className?: string }) {
  return (
    <div className={`pointer-events-none select-none ${className ?? ''}`} aria-hidden="true">
      <Scene delay="-0.8s">
        <div className="kc-3d" style={{ width: 176, height: 52 }}>
          <Box w={176} h={52} d={18} faces={{ front: '#B91C1C', side: '#7F1D1D', top: '#FCA5A5' }}>
            <div className="px-3 py-1.5 text-white text-left font-mono">
              <div className="text-[10px] font-black">⚠ CẢNH BÁO LINK ĐỘC</div>
              <div className="text-sm font-black"><span className="line-through">http://</span>luadao.org</div>
            </div>
          </Box>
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
