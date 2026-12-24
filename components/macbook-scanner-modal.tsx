'use client'

import { createPortal } from 'react-dom'
import { useEffect, useState, useRef } from 'react'
import { Terminal, Shield, Loader2, X } from 'lucide-react'
import { LucianStepper } from './lucian-stepper'

interface MacbookScannerModalProps {
  isOpen: boolean
  inputTarget: string
  progress: number
  scanModeType?: 'web' | 'bank' | 'message' | 'image' | 'file'
  onClose?: () => void
}

interface LogEntry {
  time: string
  prefix: string
  tagColor: string
  detailColor: string
  message: string
}

export function MacbookScannerModal({
  isOpen,
  inputTarget,
  progress,
  scanModeType = 'web',
  onClose,
}: MacbookScannerModalProps) {
  const [logs, setLogs] = useState<LogEntry[]>([])
  const terminalEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return

    const now = new Date()
    const getTime = (offsetSec: number) => {
      const d = new Date(now.getTime() + offsetSec * 1000)
      return d.toTimeString().split(' ')[0]
    }

    const TARGET = inputTarget || 'target-resource.vn'

    const fileSequence: { delay: number; entry: LogEntry }[] = [
      {
        delay: 50,
        entry: {
          time: getTime(0),
          prefix: '[QUARANTINE_INIT]',
          tagColor: 'text-sky-400',
          detailColor: 'text-slate-200',
          message: `Cô lập tệp vào buồng cách ly 0o600 không quyền thực thi: ${TARGET}`,
        },
      },
      {
        delay: 300,
        entry: {
          time: getTime(0),
          prefix: '[ANTI_RCE_WAF]',
          tagColor: 'text-cyan-400',
          detailColor: 'text-cyan-200',
          message: `Kiểm tra Whitelist định dạng :: Chặn tuyệt đối Web-Shell (.php/.jsp/.asp) & Path Traversal`,
        },
      },
      {
        delay: 600,
        entry: {
          time: getTime(1),
          prefix: '[MAGIC_BYTES]',
          tagColor: 'text-emerald-400',
          detailColor: 'text-emerald-200',
          message: `Đọc cấu trúc nhị phân Header (MZ / PK / %PDF / ELF) :: Kiểm tra ngụy trang hai đuôi tệp`,
        },
      },
      {
        delay: 900,
        entry: {
          time: getTime(1),
          prefix: '[CRYPTO_HASH]',
          tagColor: 'text-teal-400',
          detailColor: 'text-teal-200',
          message: `Băm mật mã học SHA-256 & MD5 :: Tính toán độ hỗn loạn Shannon Entropy phát hiện Packer`,
        },
      },
      {
        delay: 1250,
        entry: {
          time: getTime(1),
          prefix: '[VIRUS_ENGINE]',
          tagColor: 'text-yellow-400',
          detailColor: 'text-amber-200',
          message: `Quét chữ ký Virus, Trojan, Keylogger, Process Injection & quyền Accessibility APK`,
        },
      },
      {
        delay: 1600,
        entry: {
          time: getTime(2),
          prefix: '[BOTNET_RADAR]',
          tagColor: 'text-rose-400',
          detailColor: 'text-rose-200',
          message: `Truy tìm dấu vết Botnet C2 :: Mirai, AsyncRAT, NjRAT, RedLine, Lumma, Discord/Telegram Stealer`,
        },
      },
      {
        delay: 1950,
        entry: {
          time: getTime(2),
          prefix: '[SCRIPT_AUDITOR]',
          tagColor: 'text-amber-400',
          detailColor: 'text-orange-200',
          message: `Phân tích tệp lệnh lạ :: PowerShell -enc, LOLBins certutil/mshta, Macro VBA & Ransomware wiper`,
        },
      },
      {
        delay: 2300,
        entry: {
          time: getTime(2),
          prefix: '[CRACK_DETECTOR]',
          tagColor: 'text-purple-400',
          detailColor: 'text-fuchsia-200',
          message: `Rà soát dấu hiệu Game Crack / Phần mềm lậu :: Keygen, KMSpico, Steam Emu, Patch can thiệp`,
        },
      },
      {
        delay: 2700,
        entry: {
          time: getTime(3),
          prefix: '[MALWARE_BAZAAR]',
          tagColor: 'text-red-400',
          detailColor: 'text-red-200',
          message: `Đối chiếu mã băm SHA-256 với cơ sở dữ liệu mã độc toàn cầu Abuse.ch MalwareBazaar`,
        },
      },
      {
        delay: 3150,
        entry: {
          time: getTime(3),
          prefix: '[AI_MALWARE_LAB]',
          tagColor: 'text-indigo-400',
          detailColor: 'text-indigo-200',
          message: `Chuyển báo cáo tĩnh cho OpenAI GPT-4o-mini :: Thẩm định rủi ro lộ dữ liệu & khuyến nghị`,
        },
      },
      {
        delay: 3550,
        entry: {
          time: getTime(4),
          prefix: '[AUTO_SHREDDER]',
          tagColor: 'text-emerald-400',
          detailColor: 'text-green-200',
          message: `Kích hoạt hủy tệp tạm tức thì (fs.unlink) :: Đảm bảo 0 byte tồn đọng trên ổ cứng Server`,
        },
      },
      {
        delay: 3900,
        entry: {
          time: getTime(4),
          prefix: '[REPORT_GEN]',
          tagColor: 'text-emerald-300',
          detailColor: 'text-emerald-100',
          message: `Hoàn tất giám định an toàn tệp tin :: Đang xuất báo cáo chi tiết cho người dùng!`,
        },
      },
    ]

    const defaultSequence: { delay: number; entry: LogEntry }[] = [
      {
        delay: 50,
        entry: {
          time: getTime(0),
          prefix: '[SYS_INIT]',
          tagColor: 'text-sky-400',
          detailColor: 'text-slate-200',
          message: `Khởi tạo phiên trinh sát đa tầng cho đối tượng: ${TARGET}`,
        },
      },
      {
        delay: 280,
        entry: {
          time: getTime(0),
          prefix: '[SOCKET_CONNECT]',
          tagColor: 'text-cyan-400',
          detailColor: 'text-cyan-200',
          message: `Bắt tay TLS Socket Port 443 :: Thiết lập luồng kiểm tra cách ly bảo mật`,
        },
      },
      {
        delay: 550,
        entry: {
          time: getTime(1),
          prefix: scanModeType === 'image' ? '[VISION_DECODE]' : '[DNS_DEEP_RESOLV]',
          tagColor: 'text-emerald-400',
          detailColor: 'text-emerald-200',
          message:
            scanModeType === 'image'
              ? `Giải mã luồng điểm ảnh độ phân giải cao :: Chuẩn hóa kênh màu cho mô hình AI Vision OCR`
              : `Phân giải DNS Root Quốc Tế :: Truy vấn A, AAAA, MX, NS records, TTL 300s`,
        },
      },
      {
        delay: 850,
        entry: {
          time: getTime(1),
          prefix: scanModeType === 'image' ? '[OCR_TEXT_SCAN]' : '[URL_PARSER]',
          tagColor: 'text-teal-400',
          detailColor: 'text-teal-200',
          message:
            scanModeType === 'image'
              ? `Đọc toàn bộ văn bản tiếng Việt trong ảnh chụp tin nhắn, hóa đơn & con dấu...`
              : `Giải phẫu cấu trúc Tên Miền :: Kiểm tra Punycode, Clone web & 340+ định danh thương hiệu`,
        },
      },
      {
        delay: 1150,
        entry: {
          time: getTime(1),
          prefix: '[DOM_SCRAPER]',
          tagColor: 'text-yellow-400',
          detailColor: 'text-amber-200',
          message: `Quét nội dung & cấu trúc ngữ cảnh :: Phát hiện bẫy đe dọa cắt điện, phạt nguội, chuyển khoản`,
        },
      },
      {
        delay: 1500,
        entry: {
          time: getTime(2),
          prefix: '[OPENPHISH_SYNC]',
          tagColor: 'text-amber-400',
          detailColor: 'text-orange-200',
          message: `Đối chiếu trực tiếp nguồn cấp OpenPhish (30s sync), URLhaus & danh sách nhà cái cờ bạc lậu`,
        },
      },
      {
        delay: 1900,
        entry: {
          time: getTime(2),
          prefix: '[REDIRECT_TRACE]',
          tagColor: 'text-rose-400',
          detailColor: 'text-rose-200',
          message: `Truy vết chuỗi chuyển hướng & tọa độ máy chủ phát tán (IP / ASN Offshore)`,
        },
      },
      {
        delay: 2300,
        entry: {
          time: getTime(2),
          prefix: '[OPENAI_ENGINE]',
          tagColor: 'text-purple-400',
          detailColor: 'text-fuchsia-200',
          message: `Kết nối OpenAI GPT-4o-mini :: Phân tích sâu ngữ nghĩa lừa đảo, cờ bạc & mạo danh`,
        },
      },
      {
        delay: 2750,
        entry: {
          time: getTime(3),
          prefix: '[BCA_DATABASE]',
          tagColor: 'text-red-400',
          detailColor: 'text-red-200',
          message: `Đối soát dữ liệu cảnh báo Bộ Công An, NCSC & Ngân hàng :: Quét 50.000+ hồ sơ đen`,
        },
      },
      {
        delay: 3200,
        entry: {
          time: getTime(3),
          prefix: '[SCORING_ENGINE]',
          tagColor: 'text-amber-300',
          detailColor: 'text-yellow-200',
          message: `Tính toán Điểm Tín Nhiệm minh bạch theo bảng tiêu chí thực tế (+/-)...`,
        },
      },
      {
        delay: 3750,
        entry: {
          time: getTime(4),
          prefix: '[REPORT_GEN]',
          tagColor: 'text-emerald-400',
          detailColor: 'text-emerald-100',
          message: `Tổng hợp hồ sơ an ninh hoàn tất :: Sẵn sàng hiển thị báo cáo Digital Shield!`,
        },
      },
    ]

    const sequence = scanModeType === 'file' ? fileSequence : defaultSequence
    const timeouts: NodeJS.Timeout[] = []

    timeouts.push(
      setTimeout(() => {
        setLogs([])
      }, 0)
    )

    sequence.forEach((step) => {
      timeouts.push(
        setTimeout(() => {
          setLogs((prev) => [...prev, step.entry])
        }, step.delay)
      )
    })

    return () => {
      timeouts.forEach(clearTimeout)
    }
  }, [isOpen, inputTarget, scanModeType])

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs])

  if (!isOpen) return null

  // Đưa popup ra <body>: nằm trong khối đầu trang thì z-index bị khối phía sau vẽ đè.
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-[#0B0F17] text-slate-100 rounded-2xl macbook-window border border-slate-700/80 shadow-2xl overflow-hidden flex flex-col">
        {/* macOS Titlebar */}
        <div className="macbook-titlebar flex items-center justify-between px-4 py-3 bg-gradient-to-r from-[#171E2C] to-[#0F1420] border-b border-slate-800 select-none">
          <div className="flex items-center gap-2">
            <div className="macbook-dot macbook-dot-red" />
            <div className="macbook-dot macbook-dot-yellow" />
            <div className="macbook-dot macbook-dot-green" />
            <span className="ml-2 font-mono text-xs text-slate-300 flex items-center gap-1.5 font-bold">
              <Terminal className="h-3.5 w-3.5 text-red-400" />
              <span>ai@phong-tranh-lua-dao: ~ ({scanModeType === 'file' ? 'malware-quarantine-core' : 'deep-inspection-core'})</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] px-2.5 py-0.5 rounded-full bg-red-950 text-red-400 border border-red-800/80 font-bold animate-pulse">
              ● 9-LAYER AI TELEMETRY
            </span>
            {onClose && (
              <button onClick={onClose} className="text-slate-400 hover:text-white p-1" title="Đóng">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Lucian #444 Multi-Step Stepper */}
        <LucianStepper
          currentStep={progress < 25 ? 0 : progress < 55 ? 1 : progress < 85 ? 2 : 3}
          steps={
            scanModeType === 'file'
              ? ['Cách ly tệp', 'Bóc tách nhị phân', 'Quét Virus/Botnet', 'Báo cáo mã độc']
              : scanModeType === 'image'
              ? ['Tiếp nhận ảnh', 'AI Vision OCR', 'Bóc tách kịch bản', 'Xuất kết quả']
              : ['Tiếp nhận URL', 'Bóc tách tên miền', 'Đối soát AI & Data', 'Xuất báo cáo']
          }
        />

        {/* Terminal Screen Body */}
        <div className="p-4 sm:p-5 font-mono text-xs sm:text-[12.5px] leading-relaxed space-y-2.5 h-80 sm:h-96 overflow-y-auto scrollbar-none bg-[#070A10]/95">
          <div className="text-slate-400 pb-2 border-b border-slate-800/80 flex items-center justify-between text-[11px]">
            <span className="text-red-400 font-bold">PHÒNG TRÁNH LỪA ĐẢO — TRUNG TÂM GIÁM SÁT v4.5</span>
            <span className="text-slate-500">OPENAI + STATIC FORENSICS</span>
          </div>

          {logs.map((log, idx) => (
            <div key={idx} className="flex items-start gap-2 animate-in fade-in slide-in-from-bottom-1 duration-150">
              <span className="text-slate-500 shrink-0 text-[10.5px] select-none font-mono">[{log.time}]</span>
              <span className={`font-bold shrink-0 font-mono text-[11px] ${log.tagColor}`}>{log.prefix}</span>
              <span className={`break-all ${log.detailColor}`}>{log.message}</span>
            </div>
          ))}

          <div ref={terminalEndRef} />

          <div className="pt-2 flex items-center text-slate-400 text-xs">
            <span className="text-red-400 font-bold mr-1.5">&gt;</span>
            <span className="text-slate-300">
              {scanModeType === 'file'
                ? 'Đang phân tích mã nhị phân trong buồng cách ly an toàn'
                : 'Đang đối soát luồng dữ liệu AI & OpenPhish'}
            </span>
            <span className="terminal-cursor" />
          </div>
        </div>

        {/* Dynamic Progress Footer Bar */}
        <div className="p-4 bg-[#101522] border-t border-slate-800/80 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="flex items-center gap-2 text-slate-200">
              <Loader2 className="h-3.5 w-3.5 text-red-400 animate-spin" />
              <span>Tiến trình phân tích AI &amp; Đối soát đa nguồn</span>
            </span>
            <span className="font-mono text-red-400 font-black text-sm tabular-nums">{progress}%</span>
          </div>

          <div className="h-2.5 w-full bg-slate-800/80 rounded-full overflow-hidden p-0.5 border border-slate-700/50">
            <div
              className="h-full bg-gradient-to-r from-red-600 via-rose-500 to-amber-400 transition-all duration-300 rounded-full shadow-md shadow-red-500/30"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
            <span className="flex items-center gap-1.5 text-slate-300">
              <Shield className="h-3.5 w-3.5 text-emerald-400" />
              Môi trường cô lập 100% · Tự động hủy tệp sau khi quét
            </span>
            <span className="font-mono text-slate-500">VN-CYBER-CORE</span>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}
