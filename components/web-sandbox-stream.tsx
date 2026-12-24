'use client'

import { useState } from 'react'
import { Shield, RefreshCw, Lock, AlertTriangle, Eye, ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface WebSandboxStreamProps {
  url: string
  screenshotUrl?: string | null
  isDangerous?: boolean
}

export function WebSandboxStream({ url, screenshotUrl, isDangerous }: WebSandboxStreamProps) {
  const [key, setKey] = useState(0)
  const [mode, setMode] = useState<'sandbox' | 'screenshot'>(screenshotUrl ? 'screenshot' : 'sandbox')

  // Normalize URL
  const targetUrl = url.startsWith('http') ? url : `https://${url}`

  return (
    <div className="rounded-2xl border border-border bg-card shadow-lg overflow-hidden space-y-0">
      {/* Browser Chrome Header */}
      <div className="p-3 bg-muted/70 border-b border-border flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          {/* macOS style browser dots */}
          <div className="flex items-center gap-1.5 mr-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          </div>

          <span
            className={cn(
              'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border',
              isDangerous
                ? 'bg-red-100 dark:bg-red-950/80 text-red-700 dark:text-red-300 border-red-300 dark:border-red-800'
                : 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
            )}
          >
            <Shield className="h-3 w-3" />
            {isDangerous ? 'LIVE SANDBOX CÁCH LY (NGUY HIỂM)' : 'LIVE SANDBOX CÁCH LY'}
          </span>
        </div>

        {/* URL Address Bar */}
        <div className="flex-1 max-w-md mx-auto flex items-center gap-2 px-3 py-1.5 rounded-xl bg-background border border-border text-xs font-mono text-muted-foreground truncate shadow-inner">
          <Lock className="h-3 w-3 text-emerald-600 shrink-0" />
          <span className="text-foreground truncate">{targetUrl}</span>
        </div>

        {/* Mode Switcher & Reload */}
        <div className="flex items-center gap-1.5">
          {screenshotUrl && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMode(mode === 'sandbox' ? 'screenshot' : 'sandbox')}
              className="h-8 px-2.5 text-xs font-semibold gap-1"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>{mode === 'sandbox' ? 'Xem Ảnh Chụp' : 'Xem Live Stream'}</span>
            </Button>
          )}

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setKey(prev => prev + 1)}
            className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
            title="Tải lại stream"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Security Disclaimer Banner */}
      <div className="p-2.5 bg-red-50 dark:bg-red-950/40 border-b border-red-200 dark:border-red-900/60 flex items-center justify-between text-xs px-4">
        <div className="flex items-center gap-2 text-red-800 dark:text-red-300">
          <ShieldAlert className="h-4 w-4 shrink-0 text-red-600" />
          <span className="text-[11px] sm:text-xs">
            <strong>Bản xem tĩnh cách ly:</strong> mã của trang không được chạy. Trang dựng bằng JavaScript có thể hiện trắng.
          </span>
        </div>
      </div>

      {/* Screen Frame Content */}
      <div className="relative w-full aspect-[16/10] min-h-[340px] max-h-[500px] bg-slate-950 flex items-center justify-center overflow-hidden">
        {mode === 'sandbox' ? (
          <div className="w-full h-full relative">
            <iframe
              key={key}
              src={`/api/sandbox/proxy?url=${encodeURIComponent(targetUrl)}`}
              sandbox=""
              referrerPolicy="no-referrer"
              title="Khung cách ly duyệt web an toàn"
              className="w-full h-full border-none bg-white opacity-95"
              onError={() => setMode('screenshot')}
            />

            {/* In case iframe is blocked by X-Frame-Options */}
            <div className="absolute bottom-3 right-3 z-10">
              <span className="text-[10px] font-mono px-2 py-1 rounded bg-black/80 text-slate-300 backdrop-blur-sm border border-slate-700">
                Sandbox Stream Active
              </span>
            </div>
          </div>
        ) : (
          <div className="relative w-full h-full flex items-center justify-center p-2 bg-black">
            {screenshotUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={screenshotUrl}
                alt="Ảnh chụp bằng chứng trang đích"
                className="max-h-full max-w-full object-contain rounded-lg shadow-lg"
              />
            ) : (
              <div className="text-center p-6 text-slate-400 space-y-2">
                <AlertTriangle className="h-8 w-8 text-amber-500 mx-auto" />
                <p className="text-xs">Trang web chặn nhúng trực tiếp qua chính sách X-Frame-Options.</p>
                <p className="text-[11px] text-slate-500">Hệ thống đã thu thập thông tin DNS và mã nguồn máy chủ trong hồ sơ kỹ thuật.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sandbox Footer */}
      <div className="p-3 bg-muted/40 border-t border-border flex items-center justify-between text-xs text-muted-foreground px-4">
        <span className="font-mono text-[11px]">CỔNG CÁCH LY: CHROMIUM-SANDBOX-ISOLATION-01</span>
        <span className="text-[11px]">Bản xem tĩnh: mã, biểu mẫu và liên kết đã bị tắt.</span>
      </div>
    </div>
  )
}
