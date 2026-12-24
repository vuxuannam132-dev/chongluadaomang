'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Eye, Home, TriangleAlert, ScanSearch, Users } from 'lucide-react'

const TABS = [
  { href: '/', label: 'Trang chủ', icon: Home },
  { href: '/advisories', label: 'Kiểm chứng', icon: Eye },
  { href: '/#scanner', label: 'Quét', icon: ScanSearch, primary: true },
  { href: '/threat-map', label: 'Cảnh báo', icon: TriangleAlert },
  { href: '/family-shield', label: 'Gia đình', icon: Users },
]

/** Thanh điều hướng đáy cho điện thoại. */
export function MobileTabBar() {
  const pathname = usePathname()
  return (
    <nav aria-label="Điều hướng nhanh" className="md:hidden fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] pb-[env(safe-area-inset-bottom)]">
      <ul className="grid grid-cols-5">
        {TABS.map(({ href, label, icon: Icon, primary }) => {
          const active = !primary && (href === '/' ? pathname === '/' : pathname.startsWith(href))
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-bold ${active ? 'text-[#166B4E] dark:text-[#BEF264]' : 'text-[var(--text-secondary)]'}`}
              >
                <span className={primary ? '-mt-6 grid h-12 w-12 place-items-center rounded-full bg-[#064E3B] text-[#BEF264] border-4 border-[var(--bg-surface)] shadow-lg' : ''}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
