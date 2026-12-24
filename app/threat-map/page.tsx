import { ThreatMapClient } from '@/components/threat-map-client'
import { TriangleAlert } from 'lucide-react'
import { CodeLogProp, RedMaliciousLinkProp } from '@/components/cyber-floating-props'

export const metadata = {
  title: 'Cảnh báo rủi ro | Phòng tránh lừa đảo',
  description: 'Số liệu cập nhật liên tục về tên miền lừa đảo, giả mạo và cờ bạc trái phép đang được ghi nhận.',
}

export default function ThreatMapPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Emerald Hero Banner for Threat Map */}
      <section className="relative py-12 sm:py-16 px-4 sm:px-6 bg-section-emerald overflow-hidden border-b border-white/20">
        <CodeLogProp className="hidden 2xl:flex absolute top-8 left-10" delay="0.3s" />
        <RedMaliciousLinkProp className="hidden 2xl:flex absolute bottom-8 right-10" delay="1.4s" />

        <div className="relative z-10 max-w-6xl mx-auto space-y-3 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#BEF264] border-2 border-[#064E3B] text-xs font-mono font-black text-[#064E3B] uppercase shadow-[0_3px_0_#064E3B]">
            <TriangleAlert className="h-4 w-4" />
            <span>TỰ CẬP NHẬT MỖI 30 GIÂY</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white uppercase tracking-tight drop-shadow-[0_5px_0_#064E3B]">
            Cảnh Báo <span className="text-[#BEF264]">Rủi Ro</span>
          </h1>
          <p className="text-white/95 text-sm sm:text-base max-w-3xl leading-relaxed font-medium">
            Tên miền lừa đảo, giả mạo và cờ bạc trái phép đang được ghi nhận. Đừng truy cập trực tiếp: bấm “Xem chi tiết” để xem qua sandbox.
          </p>
        </div>
      </section>

      {/* Main Content on Technical Grid */}
      <section className="flex-1 py-10 px-4 sm:px-6 bg-section-tech">
        <div className="max-w-7xl mx-auto">
          <ThreatMapClient />
        </div>
      </section>
    </div>
  )
}
