'use client'

import React, { useState } from 'react'
import { Check, Copy, Download, Globe, Laptop, Smartphone, TabletSmartphone, Wifi } from 'lucide-react'
import { SOURCES } from '@/extension/lists.js'

type DeviceId = 'iphone' | 'android' | 'windows' | 'chrome' | 'router'

interface Step { title: string; detail: string; copy?: string; download?: { href: string; label: string } }

const PUBLIC_DOT = 'family.cloudflare-dns.com'
const EXTENSION_ZIP = '/downloads/la-chan-extension.zip'

function buildGuides(doh: string | null): Record<DeviceId, { note: string; steps: Step[] }> {
  const needsServer = !doh
  const serverNote = 'Máy chủ DNS riêng chưa được bật trên trang này, nên tạm thời chưa tải được tệp cài đặt.'
  return {
    iphone: {
      note: needsServer ? serverNote : 'Cần iOS 14 trở lên. Hồ sơ chưa ký số nên iPhone sẽ ghi "Chưa được ký".',
      steps: [
        { title: 'Mở trang này bằng Safari rồi tải hồ sơ', detail: 'Bấm "Cho phép" khi iPhone hỏi.', download: doh ? { href: '/api/shield/iphone', label: 'Tải hồ sơ .mobileconfig' } : undefined },
        { title: 'Vào Cài đặt → Đã tải về hồ sơ', detail: 'Hoặc Cài đặt → Cài đặt chung → VPN & Quản lý thiết bị.' },
        { title: 'Bấm Cài đặt và nhập mật mã máy', detail: 'Muốn gỡ: vào lại mục đó và chọn "Xóa hồ sơ".' },
      ],
    },
    android: {
      note: 'Android không dùng được máy chủ DNS riêng của trang. DNS công cộng dưới đây chặn mã độc và web người lớn, KHÔNG đảm bảo chặn hết cờ bạc. Muốn chặn theo danh sách, dùng ứng dụng AdGuard và thêm các nguồn ở cuối trang.',
      steps: [
        { title: 'Mở Cài đặt → Mạng và Internet → DNS riêng tư', detail: 'Tên mục có thể khác chút tùy hãng máy.' },
        { title: 'Chọn "Tên máy chủ của nhà cung cấp" và dán', detail: 'Cloudflare for Families.', copy: PUBLIC_DOT },
        { title: 'Bấm Lưu', detail: 'Muốn gỡ: chọn lại "Tự động".' },
      ],
    },
    windows: {
      note: needsServer ? serverNote : 'Nên thử cách "Chrome / Edge" trước. Cách này đổi DNS cả máy; nếu mất mạng hãy chạy tệp gỡ.',
      steps: [
        { title: 'Tải cả tệp bật và tệp gỡ', detail: 'Giữ tệp gỡ để dùng khi cần.', download: doh ? { href: '/api/shield/windows', label: 'Tệp bật (.ps1)' } : undefined },
        { title: 'Tải tệp gỡ', detail: 'Trả DNS về tự động.', download: doh ? { href: '/api/shield/windows-remove', label: 'Tệp gỡ (.ps1)' } : undefined },
        { title: 'Mở PowerShell (Admin) tại thư mục Tải về và chạy', detail: 'Lệnh chỉ cho phép chạy tệp trong cửa sổ đang mở.', copy: 'Set-ExecutionPolicy -Scope Process Bypass; .\\bat-dns-chan-lua-dao.ps1' },
      ],
    },
    chrome: {
      note: 'Dễ nhất cho máy tính. Extension chặn ngay trên máy, không gửi lịch sử duyệt web đi đâu.',
      steps: [
        { title: 'Tải tiện ích và giải nén', detail: 'Giữ thư mục vừa giải nén, đừng xóa.', download: { href: EXTENSION_ZIP, label: 'Tải extension (.zip)' } },
        { title: 'Mở trang quản lý tiện ích, bật "Chế độ nhà phát triển"', detail: 'Edge dùng edge://extensions.', copy: 'chrome://extensions' },
        { title: 'Bấm "Tải tiện ích đã giải nén" và chọn thư mục', detail: 'Đợi khoảng một phút để danh sách tải xong.' },
        ...(doh ? [{ title: 'Tùy chọn: thêm DNS bảo mật của trang', detail: 'Cài đặt → Quyền riêng tư và bảo mật → Bảo mật → Dùng DNS bảo mật → Tùy chỉnh.', copy: doh }] : []),
      ],
    },
    router: {
      note: 'Bảo vệ mọi thiết bị trong nhà, kể cả TV. Dùng DNS công cộng nên chủ yếu chặn mã độc và web người lớn.',
      steps: [
        { title: 'Đăng nhập trang quản trị modem', detail: 'Địa chỉ và mật khẩu thường in dưới đáy modem.', copy: '192.168.1.1' },
        { title: 'Tìm mục DNS (trong LAN hoặc DHCP)', detail: 'Điền DNS chính.', copy: '1.1.1.3' },
        { title: 'Điền DNS phụ, lưu và khởi động lại modem', detail: 'Muốn gỡ: chọn lại DNS tự động.', copy: '1.0.0.3' },
      ],
    },
  }
}

const DEVICES: Array<{ id: DeviceId; label: string; icon: React.ElementType }> = [
  { id: 'iphone', label: 'iPhone', icon: Smartphone },
  { id: 'android', label: 'Android', icon: TabletSmartphone },
  { id: 'windows', label: 'Windows 11', icon: Laptop },
  { id: 'chrome', label: 'Chrome / Edge', icon: Globe },
  { id: 'router', label: 'Modem Wi-Fi', icon: Wifi },
]

function CopyValue({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)
  const copy = () =>
    navigator.clipboard.writeText(value).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }).catch(() => {})

  return (
    <button type="button" onClick={copy} className="flex w-full items-center justify-between gap-3 rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-3 py-2.5 text-left font-mono text-xs font-bold text-[var(--text-primary)] cursor-pointer">
      <span className="min-w-0 break-all">{value}</span>
      {copied ? <Check className="h-4 w-4 shrink-0" aria-label="Đã sao chép" /> : <Copy className="h-4 w-4 shrink-0" aria-label="Sao chép" />}
    </button>
  )
}

export function DeviceGuide({ doh }: { doh: string | null }) {
  const [device, setDevice] = useState<DeviceId>('iphone')
  const guide = buildGuides(doh)[device]

  return (
    <div className="space-y-5">
      <div role="group" aria-label="Chọn thiết bị" className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {DEVICES.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={device === id}
            onClick={() => setDevice(id)}
            className={`flex flex-col items-center gap-2 rounded-3xl border-2 p-4 text-sm font-black cursor-pointer transition-transform hover:-translate-y-0.5 ${device === id ? 'border-[#064E3B] bg-[#BEF264] text-[#064E3B]' : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'}`}
          >
            <Icon className="h-7 w-7" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      <p className="rounded-2xl border pastel-card-amber p-4 text-sm font-semibold">{guide.note}</p>

      <ol className="space-y-4">
        {guide.steps.map((step, i) => (
          <li key={step.title} className="flex gap-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#064E3B] font-black text-[#BEF264]">{i + 1}</span>
            <div className="min-w-0 flex-1 space-y-2 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <p className="font-black text-[var(--text-primary)]">{step.title}</p>
              <p className="text-sm text-[var(--text-secondary)]">{step.detail}</p>
              {step.copy && <CopyValue value={step.copy} />}
              {step.download && (
                <a href={step.download.href} download className="btn-consumer-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-black">
                  <Download className="h-4 w-4" aria-hidden="true" /> {step.download.label}
                </a>
              )}
            </div>
          </li>
        ))}
      </ol>

      <div className="space-y-3 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <h3 className="font-black text-[var(--text-primary)]">Nguồn danh sách chặn (dùng cho AdGuard, Pi-hole)</h3>
        {SOURCES.map((source) => (
          <div key={source.id} className="space-y-1">
            <p className="text-sm font-bold text-[var(--text-secondary)]">{source.name} · giấy phép {source.license}</p>
            <CopyValue value={source.url} />
          </div>
        ))}
      </div>
    </div>
  )
}
