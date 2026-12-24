'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ShieldCheck } from 'lucide-react'

const STORAGE_KEY = 'sandbox-notice-hidden'

export function isNoticeHidden(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

export function SandboxNotice({ onAccept, onClose }: { onAccept: () => void; onClose: () => void }) {
  const [hide, setHide] = useState(false)
  const accept = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    accept.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const confirm = () => {
    if (hide) {
      try {
        window.localStorage.setItem(STORAGE_KEY, '1')
      } catch {
        // Trình duyệt chặn lưu trữ: lần sau hiện lại.
      }
    }
    onAccept()
  }

  return createPortal(
    <div className="fixed inset-0 z-[120] grid place-items-center bg-black/60 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="sandbox-notice-title" onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-card p-6 shadow-2xl">
        <ShieldCheck className="h-10 w-10 text-emerald-600" />
        <h3 id="sandbox-notice-title" className="text-lg font-extrabold text-foreground">Chế độ xem trực tiếp an toàn</h3>
        <p className="text-sm leading-relaxed text-foreground">
          Chúng tôi cho bạn thấy nội dung thực sự của trang web qua sandbox của chúng tôi, máy bạn hoàn toàn không ảnh hưởng.
        </p>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Mã của trang không được chạy. Hình ảnh vẫn tải từ máy chủ của trang đó.
        </p>
        <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
          <input type="checkbox" checked={hide} onChange={(e) => setHide(e.target.checked)} className="h-4 w-4 accent-emerald-700" />
          Không nhắc lại nữa
        </label>
        <button ref={accept} type="button" onClick={confirm} className="w-full rounded-xl bg-[#166B4E] py-2.5 text-sm font-bold text-white hover:bg-[#064E3B] cursor-pointer">
          Đã hiểu
        </button>
      </div>
    </div>,
    document.body
  )
}
