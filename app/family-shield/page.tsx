import { FamilyShieldClient } from '@/components/family-shield-client'
import { ShieldCheck } from 'lucide-react'
import { parseDohUrl } from '@/lib/shield-config'
import { Padlock3DProp, Key3DProp } from '@/components/cyber-floating-props'

export const metadata = {
  title: 'Giải Pháp An Toàn Cho Cả Nhà | Phòng tránh lừa đảo',
  description: 'Bảo vệ cả gia đình bạn — chặn tên miền lừa đảo, cờ bạc trên iPhone, Android, Windows, Chrome và modem.',
}

export default function FamilyShieldPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Emerald Hero Header Banner */}
      <section className="relative py-14 sm:py-20 px-4 sm:px-6 bg-section-emerald overflow-hidden border-b border-white/20">
        <Padlock3DProp className="hidden lg:flex absolute top-8 left-8 2xl:left-16" delay="0s" />
        <Key3DProp className="hidden lg:flex absolute bottom-8 right-8 2xl:right-16" delay="1.2s" />

        <div className="relative z-10 max-w-5xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#BEF264] border-2 border-[#064E3B] text-xs font-mono font-black text-[#064E3B] uppercase shadow-[0_3px_0_#064E3B]">
            <ShieldCheck className="h-4 w-4" />
            <span>BẢO VỆ GIA ĐÌNH TOÀN DIỆN • 24/7</span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-white uppercase tracking-tight drop-shadow-[0_5px_0_#064E3B]">
            GIẢI PHÁP AN TOÀN <span className="text-[#BEF264]">CHO CẢ NHÀ</span>
          </h1>

          <p className="text-white/95 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed font-medium">
            Cài đặt DNS sạch và các biện pháp bảo vệ 1-chạm giúp cha mẹ, con cái và người lớn tuổi không bao giờ vô tình truy cập vào các đường link lừa đảo hay cờ bạc trá hình.
          </p>
        </div>
      </section>

      {/* Main Content on Technical Grid */}
      <section className="flex-1 py-12 sm:py-16 px-4 sm:px-6 bg-section-tech">
        <div className="max-w-6xl mx-auto">
          <FamilyShieldClient doh={parseDohUrl(process.env.NEXT_PUBLIC_DOH_URL)?.href ?? null} />
        </div>
      </section>
    </div>
  )
}
