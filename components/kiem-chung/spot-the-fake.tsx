'use client'

import React, { useState } from 'react'
import { CheckCircle2, Eye, Lock, RotateCcw, ShieldAlert, ShieldCheck, Unlock } from 'lucide-react'
import { FAKE_SITE_CLUES, REAL_SITE_FACTS, type SiteClue } from '@/lib/kiem-chung/content'
import { addUnique } from '@/lib/kiem-chung/logic'
import { playSound } from '@/lib/kiem-chung/sound'
import { SectionHeading, Reveal } from './shared'

const MISS_MESSAGE = 'Chỗ này trông bình thường. Kẻ gian sao chép giao diện rất giống, hãy soi địa chỉ, lời lẽ và thứ họ đòi bạn.'

export function SpotTheFake() {
  const [found, setFound] = useState<string[]>([])
  const [message, setMessage] = useState('Bấm (hoặc Tab rồi Enter) vào chỗ bạn thấy đáng ngờ.')
  const total = FAKE_SITE_CLUES.length

  const pick = (clue: SiteClue) => {
    const next = addUnique(found, clue.id)
    setFound(next)
    setMessage(`${clue.name}: ${clue.explain}`)
    playSound(next.length === total && found.length < total ? 'win' : 'good')
  }

  const miss = () => {
    setMessage(MISS_MESSAGE)
    playSound('tap')
  }

  const hint = () => {
    const clue = FAKE_SITE_CLUES.find((c) => !found.includes(c.id))
    if (clue) setMessage(`Gợi ý: còn dấu hiệu “${clue.name}” chưa được tìm thấy.`)
  }

  const reset = () => {
    setFound([])
    setMessage('Đã làm mới. Soi lại từ đầu nhé!')
  }

  const spot = (id: SiteClue['id'], className: string, children: React.ReactNode) => {
    const clue = FAKE_SITE_CLUES.find((c) => c.id === id)!
    const done = found.includes(id)
    return (
      <button
        type="button"
        onClick={() => pick(clue)}
        className={`kc-focus relative text-left cursor-pointer rounded-xl ${className} ${done ? 'ring-4 ring-[#EF4444]' : ''}`}
      >
        {children}
        {done && (
          <span className="absolute -top-2.5 -right-2 kc-pop rounded-full bg-[#B91C1C] px-2 py-0.5 text-[10px] font-black text-white">
            ✕ {clue.name}
          </span>
        )}
      </button>
    )
  }

  const decoy = (className: string, children: React.ReactNode) => (
    <button type="button" onClick={miss} className={`kc-focus text-left cursor-pointer rounded-xl ${className}`}>
      {children}
    </button>
  )

  return (
    <section className="bg-section-emerald px-4 sm:px-6 py-20 sm:py-24 border-t border-white/20">
      <div className="max-w-6xl mx-auto space-y-10">
        <SectionHeading icon={Eye} tag="Thí nghiệm thật giả" title="Soi trang giả," highlight="tìm 5 lỗi" onEmerald>
          Đây là một trang “Dịch vụ công” giả mạo. Bạn có nhìn ra cả 5 dấu hiệu không?
        </SectionHeading>

        <Reveal className="grid gap-6 lg:grid-cols-[1.6fr_1fr] items-start">
          <div className="rounded-3xl overflow-hidden border-4 border-[#064E3B] bg-white text-[#0F172A] shadow-2xl">
            <div className="flex flex-wrap items-center gap-2 bg-[#E2E8F0] p-3 font-mono text-xs">
              {spot('lock', 'flex items-center gap-1 bg-white px-2.5 py-2 font-bold text-[#991B1B]', (
                <><Unlock className="w-3.5 h-3.5" aria-hidden="true" /> Không an toàn · http://</>
              ))}
              {spot('url', 'flex-1 min-w-[200px] bg-white px-3 py-2 font-bold break-all', 'dichvucong-chinhphu-vn.org')}
            </div>
            <div className="p-4 sm:p-6 space-y-4">
              {decoy('block w-full bg-[#991B1B] px-4 py-3 text-white', (
                <><span className="block text-lg font-black">CỔNG DỊCH VỤ CÔNG</span><span className="text-xs">Trang chủ · Thủ tục · Phản ánh · Hỗ trợ</span></>
              ))}
              {spot('urgent', 'block w-full bg-[#FEF3C7] border border-[#B45309] px-4 py-3 text-sm font-bold text-[#78350F]',
                '⏰ Hồ sơ định danh của bạn sẽ BỊ KHÓA sau 04:59. Vi phạm sẽ bị xử lý hình sự!')}
              <div className="grid gap-4 sm:grid-cols-2">
                {decoy('block border border-[#CBD5E1] p-4 text-sm', (
                  <><span className="block font-black">Tin tức</span>Hướng dẫn nộp hồ sơ trực tuyến và tra cứu kết quả.</>
                ))}
                {spot('apk', 'block border border-[#CBD5E1] p-4 text-sm', (
                  <><span className="block font-black">Bắt buộc cập nhật</span>⬇ Tải ngay <span className="font-mono font-bold">vneid-update.apk</span></>
                ))}
              </div>
              {spot('otp', 'block w-full border border-[#CBD5E1] p-4 text-sm space-y-2', (
                <>
                  <span className="block font-black">Xác minh tài khoản ngân hàng</span>
                  <span className="block rounded-lg border border-[#64748B] px-3 py-2 text-[#475569]">Mật khẩu Internet Banking</span>
                  <span className="block rounded-lg border border-[#64748B] px-3 py-2 text-[#475569]">Mã OTP vừa gửi về máy</span>
                </>
              ))}
              {decoy('block w-full px-2 py-1 text-center text-xs text-[#475569]', '© Cổng Dịch vụ công · Điều khoản sử dụng')}
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-3xl bg-[#064E3B] border-2 border-[#BEF264] p-5 text-white space-y-3">
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-2 font-black">
                  <ShieldAlert className="w-5 h-5 text-[#BEF264]" aria-hidden="true" />
                  Đã tìm {found.length}/{total}
                </p>
                <div className="flex gap-2">
                  <button type="button" onClick={hint} disabled={found.length === total} className="kc-focus rounded-full bg-[#BEF264] px-3 py-1 text-xs font-black text-[#064E3B] cursor-pointer disabled:opacity-60">Gợi ý</button>
                  <button type="button" onClick={reset} aria-label="Chơi lại" className="kc-focus rounded-full border border-white/50 p-1.5 cursor-pointer"><RotateCcw className="w-4 h-4" /></button>
                </div>
              </div>
              <div className="h-2.5 rounded-full bg-black/40 overflow-hidden">
                <div className="h-full bg-[#BEF264] transition-all duration-500" style={{ width: `${(found.length / total) * 100}%` }} />
              </div>
              <p className="text-sm leading-relaxed min-h-[72px]" aria-live="polite">{message}</p>
              {found.length === total && (
                <p className="kc-pop flex items-center gap-2 rounded-2xl bg-[#BEF264] p-3 text-sm font-black text-[#064E3B]">
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" /> Xuất sắc! Bạn đã bóc trần toàn bộ trang giả.
                </p>
              )}
            </div>

            <div className="kc-tone kc-tone-emerald rounded-3xl border-2 p-5 space-y-3">
              <p className="flex items-center gap-2 font-black">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" /> Trang thật trông thế nào?
              </p>
              <p className="flex items-center gap-2 rounded-xl bg-[var(--bg-surface)] px-3 py-2 font-mono text-xs font-bold text-[var(--text-primary)]">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" /> https://dichvucong.gov.vn
              </p>
              <ul className="space-y-2 text-sm">
                {REAL_SITE_FACTS.map((fact) => (
                  <li key={fact} className="flex gap-2"><span aria-hidden="true">✓</span>{fact}</li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
