import React from 'react'
import { Download, Landmark, Lock, Search, Star, Unlock } from 'lucide-react'
import type { SiteClue } from '@/lib/kiem-chung/content'

const SERVICES = ['Cấp đổi CCCD', 'Đăng ký tạm trú', 'Nộp phạt giao thông', 'Đóng tiền điện', 'Khai thuế', 'Bảo hiểm xã hội']

/**
 * Trang giả mô phỏng. Vẽ hai lần: bản thường và bản "soi" trong kính lúp.
 * Hai bản phải cùng kích thước, bản soi chỉ đổi màu và viền.
 */
export function FakeSite({ revealed = false }: { revealed?: boolean }) {
  const clue = (id: SiteClue['id']) => ({ 'data-clue': id, className: revealed ? 'kc-exposed' : '' })
  const zone = (id: SiteClue['id'], className: string) => ({ 'data-clue': id, className: `${className} ${revealed ? 'kc-exposed' : ''}` })

  return (
    <div className="bg-white text-[#0F172A] text-sm">
      <div className="flex items-center gap-2 border-b border-[#CBD5E1] bg-[#E2E8F0] px-3 py-2">
        <span className="hidden sm:flex gap-1.5" aria-hidden="true">
          <i className="h-3 w-3 rounded-full bg-[#F87171]" /><i className="h-3 w-3 rounded-full bg-[#FBBF24]" /><i className="h-3 w-3 rounded-full bg-[#34D399]" />
        </span>
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full bg-white px-3 py-1.5 font-mono text-xs">
          <span {...zone('lock', 'flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 font-bold text-[#475569]')}>
            <Unlock className="h-3.5 w-3.5" aria-hidden="true" /> http://
          </span>
          <span {...clue('url')}>dichvucong-chinhphu-vn.org</span>
        </div>
        <Star className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
      </div>

      <div className="bg-[#9F1D20] px-4 py-3 text-white">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#FDE68A] text-[#9F1D20]"><Landmark className="h-6 w-6" aria-hidden="true" /></span>
          <div className="min-w-0">
            <p className="text-base sm:text-lg font-black leading-tight">CỔNG DỊCH VỤ CÔNG</p>
            <p className="text-[11px] text-[#FDE68A]">Kết nối, cung cấp thông tin và dịch vụ công mọi lúc, mọi nơi</p>
          </div>
        </div>
      </div>
      <div className="flex gap-4 overflow-hidden whitespace-nowrap bg-[#7F1519] px-4 py-2 text-xs font-bold text-white">
        <span>Trang chủ</span><span>Thủ tục hành chính</span><span>Thanh toán trực tuyến</span><span>Phản ánh kiến nghị</span><span>Hỗ trợ</span>
      </div>

      <p {...zone('urgent', 'border-y border-[#F59E0B] bg-[#FEF3C7] px-4 py-2.5 font-bold text-[#78350F]')}>
        ⏰ Hồ sơ định danh của bạn sẽ BỊ KHÓA sau 04:59. Không xác minh sẽ bị xử lý hình sự!
      </p>

      <div className="grid gap-4 p-4 sm:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          <p className="flex items-center justify-between gap-2 rounded-full border border-[#CBD5E1] px-4 py-2 text-[#475569]">
            Nhập từ khóa tìm kiếm thủ tục <Search className="h-4 w-4" aria-hidden="true" />
          </p>
          <div className="grid grid-cols-3 gap-2">
            {SERVICES.map((name) => (
              <span key={name} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2 text-center text-[11px] font-bold leading-snug">
                <Landmark className="mx-auto mb-1 h-4 w-4 text-[#9F1D20]" aria-hidden="true" />{name}
              </span>
            ))}
          </div>
          <div {...zone('apk', 'flex items-center gap-3 rounded-xl border border-[#93C5FD] bg-[#EFF6FF] p-3')}>
            <Download className="h-6 w-6 shrink-0 text-[#1D4ED8]" aria-hidden="true" />
            <p><b>Bắt buộc cài ứng dụng định danh mới</b><br /><span className="font-mono text-xs">Tải vneid-update.apk (12 MB)</span></p>
          </div>
        </div>
        <div {...zone('otp', 'space-y-2 rounded-xl border border-[#CBD5E1] p-3 shadow-md')}>
          <p className="font-black">Xác minh để giữ hồ sơ</p>
          <p className="rounded-lg border border-[#94A3B8] px-3 py-2 text-[#475569]">Số CCCD</p>
          <p className="rounded-lg border border-[#94A3B8] px-3 py-2 text-[#475569]">Mật khẩu Internet Banking</p>
          <p className="rounded-lg border border-[#94A3B8] px-3 py-2 text-[#475569]">Mã OTP vừa gửi về máy</p>
          <p className="rounded-lg bg-[#9F1D20] py-2 text-center font-black text-white">XÁC MINH NGAY</p>
        </div>
      </div>

      <p className="flex items-center justify-center gap-1.5 bg-[#F1F5F9] px-4 py-2.5 text-center text-[11px] text-[#475569]">
        <Lock className="h-3 w-3" aria-hidden="true" /> © Cổng Dịch vụ công · Điều khoản sử dụng
      </p>
    </div>
  )
}
