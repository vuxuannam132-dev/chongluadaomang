'use client'

import { PhoneCall } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { DeviceGuide } from './shield/device-guide'

export function FamilyShieldClient({ doh }: { doh: string | null }) {
  const [activeTab, setActiveTab] = useState<'setup' | 'guide'>('setup')

  return (
    <div className="space-y-8">
      {/* Animated Neo-Glass Pill Tabs (Fixed contrast Light & Dark!) */}
      <div className="flex flex-wrap gap-2 p-2 rounded-full border border-emerald-900/15 dark:border-emerald-500/30 bg-[var(--bg-surface)] shadow-md w-fit mx-auto sm:mx-0">
        {[
          { key: 'setup', label: '🛡️ Cài lá chắn chặn web độc' },
          { key: 'guide', label: '📖 Cẩm Nang Cho Gia Đình' },
        ].map((tab) => {
          const isActive = activeTab === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={cn(
                'px-5 py-2.5 rounded-full text-xs sm:text-sm font-black transition-all duration-200 cursor-pointer',
                isActive
                  ? 'bg-[#1D825F] text-white dark:bg-[#BEF264] dark:text-[#064E3B] shadow-md hover:-translate-y-0.5'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]'
              )}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {activeTab === 'setup' && (
        <div className="tab-content-enter space-y-6">
          <DeviceGuide doh={doh} />
        </div>
      )}

      {/* Guide Tab */}
      {activeTab === 'guide' && (
        <div className="tab-content-enter space-y-5">
          {[
            {
              title: '5 Nguyên Tắc An Toàn Cho Người Lớn Tuổi',
              desc: 'Ghi nhớ nhanh để không bị sập bẫy lừa đảo công nghệ cao',
              color: '#1F8A65',
              badge: 'QUAN TRỌNG',
              steps: [
                'Tuyệt đối KHÔNG làm theo yêu cầu chuyển tiền gấp từ người lạ qua điện thoại hoặc tin nhắn Zalo, Facebook.',
                'Luôn kiểm tra liên kết hoặc số tài khoản lạ tại Phòng tránh lừa đảo trước khi chuyển khoản hay bấm mở.',
                'Tuyệt đối KHÔNG cài đặt ứng dụng có đuôi (.apk) gửi qua đường link lạ ngoài kho Google Play hoặc App Store.',
                'Chủ động ngắt máy ngay và gọi điện trực tiếp tới số hotline tổng đài ngân hàng niêm yết trên thẻ ATM khi có người xưng công an/ngân hàng.',
                'Chia sẻ ngay nội dung tin nhắn hoặc tài khoản lạ cho con cháu hoặc người thân trong nhà để đối chiếu xác minh.',
              ],
            },
            {
              title: 'Các Dấu Hiệu Lừa Đảo Phổ Biến Cần Tránh Xa',
              desc: 'Hành vi đặc trưng của các đối tượng tội phạm công nghệ cao',
              color: '#F59E0B',
              badge: 'CẢNH GIÁC',
              steps: [
                'Tự xưng là Cán bộ Công an, Viện kiểm sát hoặc Cán bộ Thuế vụ gọi video đe dọa lệnh bắt giam.',
                'Thông báo trúng thưởng lớn hoặc hoàn tiền từ sàn Shopee, Tiki nhưng yêu cầu nộp tiền cọc trước.',
                'Tên miền website gần giống ngân hàng lớn nhưng có đuôi lạ như .top, .xyz, .cc, .buzz.',
                'Hối thúc thao tác khẩn cấp kèm lời đe dọa nếu không làm ngay thì tài khoản ngân hàng sẽ bị khóa vĩnh viễn.',
                'Yêu cầu đọc mã xác thực OTP hoặc quét khuôn mặt trên ứng dụng không rõ nguồn gốc.',
              ],
            },
            {
              title: 'Quy Trình Xử Lý Khẩn Cấp Trong 15 Phút Đầu (SOS)',
              desc: 'Hành động ngay lập tức nếu lỡ chuyển tiền hoặc nghi ngờ bị lộ thông tin',
              color: '#EF4444',
              badge: 'KHẨN CẤP',
              steps: [
                'Gọi ngay tới tổng đài khẩn cấp của ngân hàng để yêu cầu khóa tức thì tài khoản và dịch vụ ngân hàng điện tử.',
                'Tắt ngay kết nối Wi-Fi và mạng di động 4G/5G trên điện thoại nếu đã lỡ bấm cài đặt tệp tin lạ (.apk).',
                'Chụp lại toàn bộ màn hình tin nhắn, số tài khoản nhận tiền và biên lai chuyển khoản làm bằng chứng pháp lý.',
                'Đến trình báo khẩn cấp tại Cơ quan Công an khu vực gần nhất hoặc liên hệ Cục An ninh mạng (A05) để kịp thời phong tỏa luồng tiền.',
                'Gửi báo cáo số tài khoản và website lên hệ thống để cập nhật vào danh sách đen bảo vệ cộng đồng.',
              ],
            },
          ].map((section) => (
            <div key={section.title} className="card-consumer-hover p-6 rounded-3xl border border-emerald-900/15 dark:border-emerald-500/30 bg-[var(--bg-surface)] shadow-lg space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className="font-black text-base sm:text-lg text-[var(--text-primary)]">{section.title}</h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">{section.desc}</p>
                </div>
                <span
                  className="text-[11px] font-black px-3 py-1 rounded-full uppercase"
                  style={{ backgroundColor: `${section.color}20`, color: section.color }}
                >
                  {section.badge}
                </span>
              </div>
              <div className="space-y-2.5 pt-1">
                {section.steps.map((step, i) => (
                  <div key={i} className="flex items-start gap-3 text-xs sm:text-sm p-3.5 rounded-2xl bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)]">
                    <span
                      className="shrink-0 w-6 h-6 rounded-full text-xs font-black flex items-center justify-center text-white shadow-xs"
                      style={{ backgroundColor: section.color }}
                    >
                      {i + 1}
                    </span>
                    <span className="text-[var(--text-primary)] leading-relaxed font-medium">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Contact Support Hotline */}
      <div className="p-6 rounded-3xl border border-emerald-900/15 dark:border-emerald-500/30 bg-[var(--bg-surface)] shadow-lg space-y-3">
        <div className="flex items-center gap-2">
          <PhoneCall className="h-5 w-5 text-[var(--brand-emerald)]" strokeWidth={2.2} />
          <h3 className="font-black text-base text-[var(--text-primary)]">Đường Dây Nóng Hỗ Trợ Kỹ Thuật &amp; Cảnh Báo</h3>
        </div>
        <div className="space-y-2 text-xs sm:text-sm text-[var(--text-secondary)]">
          <p>
            Hotline Zalo:{' '}
            <a href="https://zalo.me/0708393751" target="_blank" rel="noopener noreferrer" className="text-[var(--brand-emerald)] dark:text-[#BEF264] hover:underline font-black text-base">
              0708 393 751
            </a>{' '}
            <span>(Kỹ sư Vũ Xuân Nam)</span>
          </p>
          <p>
            Fanpage Tiếp nhận Báo cáo:{' '}
            <a href="https://www.facebook.com/profile.php?id=61577809661742" target="_blank" rel="noopener noreferrer" className="text-[var(--brand-emerald)] dark:text-[#BEF264] hover:underline font-bold">
              Phòng Tránh Lừa Đảo Official
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
