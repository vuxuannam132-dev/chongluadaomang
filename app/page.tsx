import Link from 'next/link'
import { ArrowRight, Eye, TriangleAlert, Users } from 'lucide-react'
import { HomeHero } from '@/components/home/home-hero'
import { HomeStats } from '@/components/home/home-stats'

const DESTINATIONS = [
  {
    href: '/advisories', icon: Eye, title: 'Kiểm chứng nào!',
    detail: 'Phân loại tin nhắn, soi trang giả bằng kính lúp và nhập vai tình huống.',
    action: 'Chơi thử', card: 'sm:col-span-2 bg-[#BEF264] border-[#064E3B] text-[#064E3B]',
  },
  {
    href: '/family-shield', icon: Users, title: 'Lá chắn gia đình',
    detail: 'Chặn tên miền lừa đảo và cờ bạc trên điện thoại, máy tính của người thân.',
    action: 'Cài đặt', card: 'bg-[#064E3B] border-[#BEF264] text-white',
  },
  {
    href: '/threat-map', icon: TriangleAlert, title: 'Cảnh báo rủi ro',
    detail: 'Xem tên miền lừa đảo, cờ bạc và giả mạo được ghi nhận gần đây.',
    action: 'Xem cảnh báo', card: 'sm:col-span-3 bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)]',
  },
]

export default function HomePage() {
  return (
    <div className="flex flex-col bg-[var(--bg-page)] text-[var(--text-primary)]">
      <HomeHero />

      <section className="bg-section-tech px-3 sm:px-6 py-10 sm:py-16">
        <div className="max-w-4xl mx-auto space-y-6">
          <HomeStats />
          <ul className="grid gap-4 sm:grid-cols-3">
            {DESTINATIONS.map(({ href, icon: Icon, title, detail, action, card }) => (
              <li key={href} className={card.includes('col-span-3') ? 'sm:col-span-3' : card.includes('col-span-2') ? 'sm:col-span-2' : ''}>
                <Link href={href} className={`group flex h-full flex-col gap-3 rounded-[2rem] border-2 p-6 transition-transform hover:-translate-y-1 ${card}`}>
                  <Icon className="h-8 w-8" aria-hidden="true" />
                  <span className="text-2xl font-black">{title}</span>
                  <span className="text-sm font-semibold leading-relaxed">{detail}</span>
                  <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-black">
                    {action}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
