import Link from 'next/link'
import { ShieldCheck, Lock, HeartHandshake, EyeOff, Radio } from 'lucide-react'

function ZaloIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      <path d="M24 4C13 4 4 13 4 24s9 20 20 20 20-9 20-20S35 4 24 4zm8.5 28.5c-1.2.8-3.5 1.5-6 .5-1-.4-2.2-1-3.5-2-3-2.2-5.5-5.5-6.5-8.5-.5-1.5-.5-3 .2-4.2.5-.8 1.2-1.3 2-1.5.5-.1 1 0 1.3.5l1.8 3.5c.2.5.1 1-.2 1.3l-.8.8c-.2.2-.2.5 0 .8 1 1.5 2.5 3 4 3.8.3.2.6.1.8-.1l.8-.9c.3-.4.8-.5 1.3-.3l3.5 1.5c.5.2.7.7.6 1.2-.2 1-.8 2.3-1.3 2.6z"/>
    </svg>
  )
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
    </svg>
  )
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
    </svg>
  )
}

export function Footer() {
  return (
    <footer className="mt-auto border-t" style={{ background: 'var(--ux-surface)', borderColor: 'var(--ux-line)' }}>
      {/* Consumer Trust Strip */}
      <div className="py-4 border-b bg-section-tech" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <Lock className="h-4 w-4 shrink-0 text-[var(--brand-emerald)]" strokeWidth={2} />
            <span style={{ color: 'var(--text-secondary)' }}><strong className="text-[var(--text-primary)]">Bảo mật riêng tư:</strong> Tự động hủy tệp quét 100%, không lưu mật khẩu.</span>
          </div>
          <div className="flex items-center gap-2.5">
            <EyeOff className="h-4 w-4 text-emerald-500 shrink-0" strokeWidth={2} />
            <span style={{ color: 'var(--text-secondary)' }}><strong className="text-[var(--text-primary)]">Phòng thủ chủ động:</strong> Nhận diện sớm cờ bạc, clone web &amp; mã độc 24/7.</span>
          </div>
          <div className="flex items-center gap-2.5">
            <HeartHandshake className="h-4 w-4 text-rose-500 shrink-0" strokeWidth={2} />
            <span style={{ color: 'var(--text-secondary)' }}><strong className="text-[var(--text-primary)]">Miễn phí cộng đồng:</strong> Dự án độc lập vì một không gian mạng Việt Nam an toàn.</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-3">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-md border border-[#BEF264]/60"
              style={{ background: 'linear-gradient(135deg, #1F8A65, #064E3B)' }}
            >
              <ShieldCheck className="h-5 w-5 text-[#BEF264]" strokeWidth={2.5} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-black tracking-tight uppercase" style={{ color: 'var(--text-primary)' }}>
                  Phòng tránh lừa đảo
                </p>
                <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-[#BEF264] text-[#064E3B] border border-[#064E3B]/40">
                  #PHONGCHONGLUADAO
                </span>
              </div>
              <p className="text-xs mt-1 max-w-md leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Hệ thống công nghệ cao độc lập giúp nhận diện, bóc tách và phòng tránh các bẫy lừa đảo của tội phạm sử dụng công nghệ cao tại Việt Nam.
              </p>
            </div>
          </div>

          {/* Quick Nav Links */}
          <div className="flex flex-wrap items-center gap-4 text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
            <Link href="/" className="hover:text-[var(--brand-emerald)] transition-colors">Kiểm Tra Nhanh</Link>
            <Link href="/threat-map" className="hover:text-[var(--brand-emerald)] transition-colors">Cảnh Báo Rủi Ro</Link>
            <Link href="/advisories" className="hover:text-[var(--brand-emerald)] transition-colors">Kiểm chứng nào!</Link>
            <Link href="/family-shield" className="hover:text-[var(--brand-emerald)] transition-colors">Lá chắn gia đình</Link>
          </div>

          {/* Social Links */}
          <div className="flex items-center gap-3">
            <Link
              href="https://zalo.me/0708393751"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-xl transition-colors hover:bg-muted"
              style={{ color: 'var(--ux-ink-3)' }}
              aria-label="Liên hệ Zalo: 0708 393 751"
              title="Zalo Hotline: 0708 393 751 (Vũ Xuân Nam)"
            >
              <ZaloIcon />
            </Link>
            <Link
              href="https://www.facebook.com/profile.php?id=61577809661742"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-xl transition-colors hover:bg-muted"
              style={{ color: 'var(--ux-ink-3)' }}
              aria-label="Facebook Fanpage"
              title="Facebook Fanpage"
            >
              <FacebookIcon />
            </Link>
            <Link
              href="https://www.instagram.com/xuannam_v/"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-xl transition-colors hover:bg-muted"
              style={{ color: 'var(--ux-ink-3)' }}
              aria-label="Instagram"
              title="Instagram @xuannam_v"
            >
              <InstagramIcon />
            </Link>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-3 text-xs" style={{ borderColor: 'var(--ux-line)', color: 'var(--ux-ink-3)' }}>
          <p>Bản quyền © 2026 bởi <strong>Vũ Xuân Nam</strong>. Hotline Zalo: <strong>0708 393 751</strong>.</p>
          <div className="flex items-center gap-2 font-mono text-[11px]">
            <Radio className="h-3.5 w-3.5 text-emerald-500 animate-pulse" />
            <span>Đồng bộ thời gian thực OpenPhish · URLhaus · NCSC</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
