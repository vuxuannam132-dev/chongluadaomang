'use client'

import React, { useState } from 'react'
import { ClipboardPaste, ScanSearch, ShieldCheck } from 'lucide-react'
import { OmniScanner } from '@/components/omni-scanner'
import { ShieldBuddy, type BuddyMood } from './shield-buddy'

const STEPS = [
  { icon: ClipboardPaste, title: 'Dán hoặc tải lên', detail: 'Link, số tài khoản, tin nhắn, ảnh chụp hay tệp lạ.' },
  { icon: ScanSearch, title: 'Bấm kiểm tra', detail: 'Đối chiếu danh sách đen, địa chỉ và hành vi của trang.' },
  { icon: ShieldCheck, title: 'Làm theo lời khuyên', detail: 'Xanh: tạm ổn. Vàng: kiểm lại. Đỏ: dừng ngay.' },
]

/** Đầu trang chủ: dùng được ngay, không phải cuộn hay bấm thêm. */
export function HomeHero() {
  const [mood, setMood] = useState<BuddyMood>('idle')

  return (
    <section className="relative px-3 sm:px-6 pt-6 sm:pt-10 pb-12 bg-section-emerald">
      <div className="max-w-4xl mx-auto space-y-5 sm:space-y-7">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="space-y-3">
            <p className="inline-block rounded-full bg-[#BEF264] border-2 border-[#064E3B] px-3 py-1 font-mono text-xs font-black tracking-widest text-[#064E3B]">
              #PHONGCHONGLUADAO
            </p>
            <h1 className="text-[2.6rem] leading-[1.05] sm:text-6xl font-black uppercase tracking-tight text-white drop-shadow-[0_5px_0_#064E3B]">
              Kiểm chứng <span className="text-[#BEF264]">trước khi tin</span>
            </h1>
            <p className="max-w-xl text-base sm:text-lg font-semibold text-white">
              Thấy link, tin nhắn hay số tài khoản đáng ngờ? Dán vào đây, miễn phí và không cần đăng ký.
            </p>
          </div>
          <ShieldBuddy mood={mood} className="md:flex-col-reverse md:items-end shrink-0" />
        </div>

        <OmniScanner onMoodChange={setMood} />

        <ol className="grid gap-3 sm:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, detail }, i) => (
            <li key={title} className="flex gap-3 rounded-3xl bg-[#064E3B] border border-white/25 p-4 text-white">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#BEF264] font-black text-[#064E3B]">{i + 1}</span>
              <div>
                <p className="flex items-center gap-1.5 font-black"><Icon className="h-4 w-4 text-[#BEF264]" aria-hidden="true" />{title}</p>
                <p className="text-sm leading-snug text-emerald-50">{detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
