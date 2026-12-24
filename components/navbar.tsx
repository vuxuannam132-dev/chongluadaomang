'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useEffect, useRef } from 'react'
import {
  Home, TriangleAlert, ShieldQuestion, Users, Bug,
  Menu, X, Shield, Radio, ChevronLeft, ChevronRight,
} from 'lucide-react'
import { ThemeToggle } from './theme-toggle'

const NAV_LINKS = [
  { href: '/', label: 'Trang chủ', icon: Home },
  { href: '/threat-map', label: 'Cảnh báo rủi ro', icon: TriangleAlert },
  { href: '/advisories', label: 'Kiểm chứng nào!', icon: ShieldQuestion },
  { href: '/family-shield', label: 'Lá chắn gia đình', icon: Users },
  { href: '/#scanner', label: 'Quét Tệp & Virus', icon: Bug, badge: 'Mới' },
]

export function Navbar() {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarExpanded, setSidebarExpanded] = useState(true)
  const [pillY, setPillY] = useState(0)
  const navRef = useRef<HTMLElement>(null)
  const itemRefs = useRef<Record<string, HTMLAnchorElement>>({})

  // Update sliding pill position when active route changes
  useEffect(() => {
    const activeEl = itemRefs.current[pathname]
    if (activeEl && navRef.current) {
      const navTop = navRef.current.getBoundingClientRect().top
      const elTop = activeEl.getBoundingClientRect().top
      setPillY(elTop - navTop)
    }
  }, [pathname])

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href.split('#')[0])

  return (
    <>
      {/* ===== TOP HEADER BAR (Compact, responsive, zero-overflow) ===== */}
      <header
        className="sticky top-0 z-50 w-full overflow-hidden"
        style={{
          background: 'var(--ux-glass)',
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
          borderBottom: '1px solid var(--ux-glass-line)',
        }}
      >
        <div className="w-full max-w-7xl mx-auto px-3 sm:px-5 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">

          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group" aria-label="Phòng tránh lừa đảo — Trang chủ">
            <div
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center shadow-md group-hover:scale-105 transition-transform border border-[#BEF264]/60"
              style={{ background: 'linear-gradient(135deg, #1F8A65, #064E3B)' }}
            >
              <Shield className="h-5 w-5 text-[#BEF264]" strokeWidth={2.3} />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-sm sm:text-base tracking-tight leading-none whitespace-nowrap" style={{ color: 'var(--text-primary)' }}>
                Phòng tránh lừa đảo
              </span>
              <span className="text-[9px] sm:text-[10px] font-extrabold tracking-widest uppercase mt-0.5 whitespace-nowrap text-[#1F8A65] dark:text-[#BEF264]">
                #PHONGCHONGLUADAO
              </span>
            </div>
          </Link>

          {/* Desktop nav pills — compact on smaller laptops (1024-1280px) */}
          <nav className="hidden xl:flex items-center gap-1" aria-label="Điều hướng chính">
            {NAV_LINKS.slice(0, 4).map((link) => {
              const Icon = link.icon
              const active = isActive(link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="relative inline-flex items-center gap-1.5 px-3 py-1.5 text-xs xl:text-sm font-bold rounded-full transition-all whitespace-nowrap"
                  style={{
                    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                    background: active ? 'var(--bg-surface-muted)' : 'transparent',
                    boxShadow: active ? `inset 0 0 0 1.5px var(--brand-emerald)` : 'none',
                  }}
                >
                  <Icon className="h-3.5 w-3.5 xl:h-4 xl:w-4 shrink-0" style={{ color: active ? 'var(--brand-emerald)' : 'currentColor' }} strokeWidth={active ? 2.2 : 1.75} />
                  <span>{link.label}</span>
                  {active && (
                    <span
                      className="absolute bottom-0 left-1/2 h-0.5 w-5 rounded-full"
                      style={{ background: 'var(--brand-lime)', transform: 'translateX(-50%)' }}
                    />
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Right side actions — streamlined & non-overflowing */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Celestial Theme Toggle */}
            <ThemeToggle />

            {/* Live sync pulse indicator */}
            <div
              className="hidden md:flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold font-mono shrink-0"
              style={{ background: 'var(--ux-surface-2)', border: '1px solid var(--ux-line)' }}
              title="Tự động đồng bộ nguồn cấp OpenPhish & URLhaus mỗi 30 giây"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span style={{ color: 'var(--ux-ink-3)' }}>30s</span>
            </div>

            {/* CTA Scan button — pill UI & guaranteed in-view */}
            <Link
              href="/#scanner"
              className="btn-consumer-primary hidden sm:inline-flex items-center gap-1.5 h-8 sm:h-9 px-3.5 sm:px-4 text-xs sm:text-sm font-bold rounded-full whitespace-nowrap shrink-0"
            >
              <Radio className="h-3.5 w-3.5 shrink-0 text-[#BEF264]" />
              <span>Kiểm tra ngay</span>
            </Link>

            {/* Mobile hamburger */}
            <button
              className="xl:hidden h-8 w-8 sm:h-9 sm:w-9 rounded-xl flex items-center justify-center transition-colors shrink-0"
              style={{ color: 'var(--ux-ink-2)', background: mobileOpen ? 'var(--ux-surface-2)' : 'transparent' }}
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" strokeWidth={1.75} /> : <Menu className="h-5 w-5" strokeWidth={1.75} />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div
            className="xl:hidden px-4 py-3 border-t space-y-1 animate-in fade-in slide-in-from-top-2 duration-200"
            style={{ background: 'var(--ux-surface)', borderColor: 'var(--ux-line)' }}
          >
            {NAV_LINKS.map((link) => {
              const Icon = link.icon
              const active = isActive(link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors"
                  style={{
                    color: active ? 'var(--ux-ink)' : 'var(--ux-ink-2)',
                    background: active ? 'var(--ux-surface-2)' : 'transparent',
                  }}
                >
                  <Icon className="h-4 w-4 shrink-0" style={{ color: active ? 'var(--ux-accent)' : 'var(--ux-ink-3)' }} strokeWidth={2} />
                  <span>{link.label}</span>
                  {link.badge && (
                    <span className="ml-auto text-[10px] font-black px-2 py-0.5 rounded-full text-white" style={{ background: 'var(--ux-accent)' }}>
                      {link.badge}
                    </span>
                  )}
                </Link>
              )
            })}
          </div>
        )}
      </header>

      {/* ===== SIDEBAR LUCIAN #417 ===== */}
      <button
        className="hidden xl:flex fixed left-0 top-1/2 z-40 items-center justify-center w-6 h-10 rounded-r-xl transition-all"
        style={{
          transform: `translateY(-50%) translateX(${sidebarOpen ? (sidebarExpanded ? 232 : 72) : 0}px)`,
          background: 'var(--ux-surface)',
          border: '1px solid var(--ux-line-2)',
          color: 'var(--ux-ink-3)',
          boxShadow: '0 2px 8px var(--ux-shadow)',
          transition: 'transform .5s cubic-bezier(.3,1.3,.45,1)',
        }}
        onClick={() => {
          if (!sidebarOpen) {
            setSidebarOpen(true)
          } else if (sidebarExpanded) {
            setSidebarExpanded(false)
          } else {
            setSidebarOpen(false)
          }
        }}
        aria-label={sidebarOpen ? 'Thu gọn Sidebar' : 'Mở Sidebar'}
      >
        {sidebarOpen && sidebarExpanded ? (
          <ChevronLeft className="h-4 w-4" strokeWidth={2} />
        ) : (
          <ChevronRight className="h-4 w-4" strokeWidth={2} />
        )}
      </button>

      {/* Sidebar panel */}
      {sidebarOpen && (
        <>
          <div
            className="xl:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />

          <aside
            className="fixed left-0 top-16 z-40 h-[calc(100vh-4rem)] flex flex-col py-3 overflow-hidden transition-all"
            style={{
              width: sidebarExpanded ? 232 : 68,
              background: 'var(--ux-surface)',
              borderRight: '1px solid var(--ux-line)',
              boxShadow: '0 20px 40px -24px var(--ux-shadow-strong)',
              transition: 'width .55s cubic-bezier(.3,1.3,.45,1)',
            }}
            aria-label="Sidebar điều hướng"
          >
            <div className="flex items-center gap-2.5 px-3 pb-3 mb-2" style={{ borderBottom: '1px solid var(--ux-line)' }}>
              <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(135deg, #1F8A65, #064E3B)' }}>
                <Shield className="h-4 w-4 text-[#BEF264]" strokeWidth={2.2} />
              </div>
              {sidebarExpanded && (
                <span className="font-black text-sm tracking-tight truncate" style={{ color: 'var(--ux-ink)' }}>
                  Phòng tránh lừa đảo
                </span>
              )}
            </div>

            <nav className="relative flex-1 px-2" ref={navRef} aria-label="Sidebar">
              <div
                className="sidebar-pill"
                style={{ '--pill-y': `${pillY}px` } as React.CSSProperties}
                aria-hidden="true"
              />

              {NAV_LINKS.map((link) => {
                const Icon = link.icon
                const active = isActive(link.href)
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    ref={(el) => { if (el) itemRefs.current[link.href] = el }}
                    onClick={() => setMobileOpen(false)}
                    className="relative flex items-center gap-3 h-10 px-2.5 rounded-xl mb-0.5 transition-colors"
                    style={{
                      color: active ? 'var(--ux-ink)' : 'var(--ux-ink-3)',
                    }}
                    title={!sidebarExpanded ? link.label : undefined}
                    aria-current={active ? 'page' : undefined}
                  >
                    <Icon
                      className="h-5 w-5 shrink-0"
                      style={{ color: active ? 'var(--ux-accent)' : 'var(--ux-ink-3)' }}
                      strokeWidth={active ? 2 : 1.75}
                    />
                    {sidebarExpanded && (
                      <span className="text-sm font-semibold truncate flex-1">{link.label}</span>
                    )}
                    {sidebarExpanded && link.badge && (
                      <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full text-white shrink-0 animate-[popIn_.5s_cubic-bezier(.3,1.8,.5,1)]" style={{ background: 'var(--ux-accent)' }}>
                        {link.badge}
                      </span>
                    )}
                    {!sidebarExpanded && link.badge && (
                      <span className="absolute top-1 left-6 w-3.5 h-3.5 text-[9px] font-black rounded-full text-white flex items-center justify-center animate-[popIn_.5s_cubic-bezier(.3,1.8,.5,1)]" style={{ background: 'var(--ux-accent)' }}>!</span>
                    )}
                  </Link>
                )
              })}
            </nav>
          </aside>
        </>
      )}
    </>
  )
}
