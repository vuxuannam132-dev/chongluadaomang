'use client'

import type { BuddyMood } from './home/shield-buddy'
import { useEffect, useState, useRef, useCallback } from 'react'
import {
  AlertTriangle, CheckCircle2, XCircle,
  Volume2, Share2, ChevronDown, ChevronUp, Camera,
  Globe, CreditCard, MessageSquare, Image as ImageIcon,
  RotateCcw, ShieldCheck, Clipboard,
  Copy, Server, Cpu, AlertOctagon, PhoneCall, ShieldAlert,
  FileText, Check, Bug, Trash2, Lock, Terminal
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ScoringBreakdown } from './scoring-breakdown'
import { MacbookScannerModal } from './macbook-scanner-modal'
import { WebSandboxStream } from './web-sandbox-stream'
import { LucianMagneticButton } from './lucian-magnetic-button'
import { LucianDropzone } from './lucian-dropzone'
import { ScoringCriterion, DomainDissection } from '@/lib/domain-analyzer'
import type { FileForensicsReport } from '@/lib/file-scanner'

type Verdict = 'SAFE' | 'SUSPICIOUS' | 'DANGEROUS'
type ScanState = 'idle' | 'scanning' | 'done' | 'error'
type InputTab = 'web' | 'bank' | 'message' | 'image' | 'file'

const CLIENT_MAX_FULL_UPLOAD_BYTES = 25 * 1024 * 1024 // 25 MB direct binary upload
const CLIENT_MAX_SMART_SCAN_BYTES = 2 * 1024 * 1024 * 1024 // 2 GB smart chunk + hash scan
const SMART_CHUNK_SLICE_BYTES = 128 * 1024 // 128 KB head + 128 KB tail

interface ScanResult {
  verdict: Verdict
  riskScore: number
  simpleSummary: {
    headline: string
    twoLineSummary: string
    actionItems: string[]
  }
  technicalDetails: {
    inputType: string
    domainAge?: number
    sslValid?: boolean
    ipCountry?: string
    asn?: string
    redirectChain: string[]
    whoisData: Record<string, string>
    sha256?: string
  }
  contextMismatch: {
    detected: boolean
    claimedIdentity?: string
    bankAccountHolder?: string
    mismatchExplanation?: string
    newsEvidence: string[]
  }
  scamCategory: string
  cached: boolean
  latencyMs: number
  inputType: string
  engine?: string
  criteria?: ScoringCriterion[]
  dissection?: DomainDissection
  fileForensics?: FileForensicsReport
}

const TAB_CONFIG: Record<
  InputTab,
  {
    label: string
    badge: string
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>
    placeholder: string
  }
> = {
  web: {
    label: 'Website',
    badge: 'Phổ biến',
    icon: Globe,
    placeholder:
      'Dán đường dẫn website hoặc tên miền cần kiểm tra (VD: https://ten-mien.com)...',
  },
  bank: {
    label: 'Số tài khoản',
    badge: 'Quan trọng',
    icon: CreditCard,
    placeholder:
      'Nhập số tài khoản ngân hàng cần kiểm tra trước khi chuyển tiền...',
  },
  message: {
    label: 'Tin nhắn',
    badge: 'AI Tâm lý',
    icon: MessageSquare,
    placeholder:
      'Dán nội dung tin nhắn Zalo/SMS dọa khóa sim, dọa cắt điện EVN, phạt nguội hoặc lời thoại tự xưng cơ quan...',
  },
  image: {
    label: 'Ảnh chụp',
    badge: 'AI Vision',
    icon: ImageIcon,
    placeholder:
      'Tải lên ảnh chụp tin nhắn lừa đảo, hóa đơn chuyển tiền, giấy triệu tập giả để AI Vision đọc chữ & giám định...',
  },
  file: {
    label: 'Tệp / Virus',
    badge: 'Mới',
    icon: Bug,
    placeholder:
      'Tải lên tệp cài đặt (.exe, .apk, .zip, .pdf, .docx, .bat, .ps1...) để quét Virus, Botnet, tệp lệnh lạ & cảnh báo Crack...',
  },
}

async function computeBrowserSha256Hex(blob: Blob): Promise<string> {
  const buf = await blob.arrayBuffer()
  const hashBuf = await crypto.subtle.digest('SHA-256', buf)
  return Array.from(new Uint8Array(hashBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

/** Mẫu bấm thử. Tên miền .example không có thật nên không lọt vào kho đe dọa. */
const SAMPLES: Partial<Record<InputTab, Array<{ label: string; value: string }>>> = {
  web: [
    { label: 'Cổng dịch vụ công', value: 'https://dichvucong.gov.vn' },
    { label: 'Link ngân hàng giả', value: 'http://vietcombank-xacminh.example' },
  ],
  message: [
    { label: 'Dọa cắt điện', value: 'Quý khách còn nợ tiền điện, sẽ cắt điện sau 2 giờ. Thanh toán tại http://evn-thanhtoan.example' },
    { label: 'Giả công an', value: 'Công an thông báo anh chị liên quan vụ rửa tiền, giữ bí mật và chuyển tiền để xác minh.' },
  ],
}

export function OmniScanner({ onMoodChange }: { onMoodChange?: (mood: BuddyMood) => void }) {
  const [activeTab, setActiveTab] = useState<InputTab>('web')
  const [input, setInput] = useState('')
  const [imageBase64, setImageBase64] = useState<string | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [selectedScanFile, setSelectedScanFile] = useState<File | null>(null)
  const [state, setState] = useState<ScanState>('idle')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<ScanResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [showDetails, setShowDetails] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [copiedIoc, setCopiedIoc] = useState(false)

  const imageFileRef = useRef<HTMLInputElement>(null)
  const malwareFileRef = useRef<HTMLInputElement>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  const handleImageFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = (e) => {
      const dataUrl = (e.target?.result as string) || ''
      setImageBase64(dataUrl)
      setImagePreview(URL.createObjectURL(file))
      setSelectedScanFile(null)
      setActiveTab('image')
    }
    reader.readAsDataURL(file)
  }, [])

  const handleMalwareFileSelect = useCallback((file: File) => {
    if (file.size > CLIENT_MAX_SMART_SCAN_BYTES) {
      setError('Tệp vượt quá giới hạn tối đa 2 GB. Vui lòng chọn tệp nhỏ hơn.')
      setState('error')
      return
    }
    setError(null)
    setSelectedScanFile(file)
    setImageBase64(null)
    setImagePreview(null)
    setActiveTab('file')
  }, [])

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText()
      if (text) setInput(text)
    } catch {
      // Clipboard permission denied
    }
  }

  const startProgressAnimation = () => {
    setState('scanning')
    setProgress(12)
    setResult(null)
    setError(null)
    setShowDetails(false)

    if (intervalRef.current) clearInterval(intervalRef.current)
    intervalRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 82) return prev
        return prev + Math.floor(Math.random() * 6) + 4
      })
    }, 280)
  }

  const finishProgressWithResult = (data: ScanResult) => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    const jumpVal = Math.floor(Math.random() * 7) + 86
    setProgress(jumpVal)

    setTimeout(() => {
      setProgress(100)
      setTimeout(() => {
        setResult(data)
        setState('done')
      }, 300)
    }, 320)
  }

  const executeFileMalwareScan = async (fileToScan: File) => {
    startProgressAnimation()
    const minWaitPromise = new Promise((resolve) => setTimeout(resolve, 4200))

    try {
      const formData = new FormData()
      if (fileToScan.size <= CLIENT_MAX_FULL_UPLOAD_BYTES) {
        formData.set('mode', 'full')
        formData.set('file', fileToScan)
      } else {
        // Smart Large-File Scan (25 MB -> 2 GB): Slice 128KB head + 128KB tail + compute hash safely in browser
        formData.set('mode', 'smart_chunk')
        formData.set('fileName', fileToScan.name)
        formData.set('fileSize', String(fileToScan.size))
        const headSlice = fileToScan.slice(0, SMART_CHUNK_SLICE_BYTES)
        const tailSlice = fileToScan.slice(Math.max(0, fileToScan.size - SMART_CHUNK_SLICE_BYTES), fileToScan.size)
        if (fileToScan.size <= 150 * 1024 * 1024) {
          const fullSha = await computeBrowserSha256Hex(fileToScan)
          formData.set('clientSha256', fullSha)
        } else {
          const sampleSha = await computeBrowserSha256Hex(new Blob([headSlice, tailSlice]))
          formData.set('clientSha256', sampleSha)
        }
        formData.set('headChunk', new File([headSlice], 'head.bin'))
        formData.set('tailChunk', new File([tailSlice], 'tail.bin'))
      }

      const fetchPromise = fetch('/api/scan/file', {
        method: 'POST',
        body: formData,
      }).then(async (res) => {
        const data = (await res.json()) as ScanResult & { error?: string }
        if (!res.ok) throw new Error(data.error || 'Không thể quét tệp tin này')
        return data
      })

      const [data] = await Promise.all([fetchPromise, minWaitPromise])
      finishProgressWithResult(data)
    } catch (e) {
      if (intervalRef.current) clearInterval(intervalRef.current)
      setError(e instanceof Error ? e.message : 'Lỗi kết nối máy chủ quét mã độc')
      setState('error')
    }
  }

  const scan = async (overrideInput?: string, overrideTab?: InputTab) => {
    const currentTab = overrideTab || activeTab

    if (currentTab === 'file' && selectedScanFile && overrideInput === undefined) {
      await executeFileMalwareScan(selectedScanFile)
      return
    }

    const targetInput = overrideInput !== undefined ? overrideInput : input
    const isImageScan = currentTab === 'image' && Boolean(imageBase64)

    if (!isImageScan && !targetInput.trim()) return

    startProgressAnimation()

    try {
      const body: Record<string, string> = {}
      if (isImageScan && imageBase64) {
        body.imageBase64 = imageBase64
      } else if (targetInput.trim()) {
        body.input = targetInput.trim()
      }

      const minWaitPromise = new Promise((resolve) => setTimeout(resolve, 4200))
      const fetchPromise = fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).then(async (res) => {
        const data = (await res.json()) as ScanResult & { error?: string }
        if (!res.ok) throw new Error(data.error || 'Lỗi không xác định')
        return data
      })

      const [data] = await Promise.all([fetchPromise, minWaitPromise])
      finishProgressWithResult(data)
    } catch (e) {
      if (intervalRef.current) clearInterval(intervalRef.current)
      setError(e instanceof Error ? e.message : 'Lỗi kết nối máy chủ')
      setState('error')
    }
  }

  const speakResult = () => {
    if (!result || !window.speechSynthesis) return
    window.speechSynthesis.cancel()
    if (isSpeaking) {
      setIsSpeaking(false)
      return
    }
    const text = `Kết quả kiểm tra từ Phòng tránh lừa đảo: ${result.simpleSummary.headline}. ${result.simpleSummary.twoLineSummary}. Việc bạn cần làm ngay: ${result.simpleSummary.actionItems.join('. ')}`
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = 'vi-VN'
    utter.rate = 0.95
    utter.onend = () => setIsSpeaking(false)
    setIsSpeaking(true)
    window.speechSynthesis.speak(utter)
  }

  const shareResult = () => {
    if (!result) return
    const text = `🛡️ PHÒNG TRÁNH LỪA ĐẢO — CẢNH BÁO AN TOÀN:\n${result.simpleSummary.headline}\n\n${result.simpleSummary.twoLineSummary}\n\n⚠️ Khuyến cáo hành động:\n${result.simpleSummary.actionItems.map((a, i) => `${i + 1}. ${a}`).join('\n')}\n\n🔗 Kiểm tra an toàn miễn phí tại: ${window.location.origin}`
    navigator.clipboard
      .writeText(text)
      .then(() => alert('Đã sao chép cảnh báo! Bạn hãy dán gửi vào Zalo/Facebook để nhắc nhở người thân nhé.'))
      .catch(() => {})
  }

  const copyIocData = () => {
    if (!result) return
    const iocReport = {
      timestamp: new Date().toISOString(),
      verdict: result.verdict,
      riskScore: result.riskScore,
      scamCategory: result.scamCategory,
      engine: result.engine,
      technicalDetails: result.technicalDetails,
      fileForensics: result.fileForensics,
      contextMismatch: result.contextMismatch,
      criteria: result.criteria,
    }
    navigator.clipboard
      .writeText(JSON.stringify(iocReport, null, 2))
      .then(() => {
        setCopiedIoc(true)
        setTimeout(() => setCopiedIoc(false), 2000)
      })
      .catch(() => {})
  }

  const resetScanner = () => {
    setInput('')
    setImageBase64(null)
    setImagePreview(null)
    setSelectedScanFile(null)
    setResult(null)
    setError(null)
    setState('idle')
    setProgress(0)
  }

  useEffect(() => {
    const byVerdict = { SAFE: 'safe', SUSPICIOUS: 'suspicious', DANGEROUS: 'danger' } as const
    onMoodChange?.(state === 'scanning' ? 'thinking' : state === 'done' && result ? byVerdict[result.verdict] : 'idle')
  }, [state, result, onMoodChange])

  const trustScore = result ? Math.max(0, 100 - result.riskScore) : 100
  const isSafe = result?.verdict === 'SAFE'
  const isSuspicious = result?.verdict === 'SUSPICIOUS'
  const isDangerous = result?.verdict === 'DANGEROUS'

  const canSubmit =
    state !== 'scanning' &&
    ((activeTab === 'file' && Boolean(selectedScanFile)) ||
      (activeTab === 'image' && Boolean(imageBase64)) ||
      (activeTab !== 'file' && activeTab !== 'image' && Boolean(input.trim())))

  const modalTargetName =
    activeTab === 'file'
      ? selectedScanFile?.name || 'quarantine-sample.bin'
      : activeTab === 'image'
      ? 'screenshot-evidence-ocr.png'
      : input || 'target-resource.vn'

  return (
    <div id="scanner" className="w-full space-y-6">
      {/* SCANNER MAIN CARD */}
      <div className="bg-card border border-border rounded-3xl shadow-xl shadow-slate-900/5 p-4 sm:p-7 relative overflow-hidden transition-all">
        <div className="absolute top-0 right-0 w-80 h-80 bg-red-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />

        {/* 5 TABS SELECTOR — Grid 5 columns on md+, responsive on mobile, NEVER clipped */}
        <div className="scrollbar-none flex overflow-x-auto md:grid md:grid-cols-5 gap-1.5 p-1.5 bg-muted/80 rounded-2xl mb-5 w-full">
          {(['web', 'bank', 'message', 'image', 'file'] as InputTab[]).map((tab) => {
            const config = TAB_CONFIG[tab]
            const active = activeTab === tab
            const Icon = config.icon
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setActiveTab(tab)
                  setError(null)
                }}
                className={cn(
                  'flex items-center justify-center gap-1 sm:gap-1.5 px-2 py-2 sm:py-2.5 rounded-xl text-xs sm:text-xs md:text-[13px] font-semibold transition-all shrink-0 md:w-full min-h-11 text-center relative overflow-hidden',
                  active
                    ? 'bg-card text-foreground shadow-sm shadow-black/10 font-bold border border-border/80'
                    : 'text-muted-foreground hover:text-foreground hover:bg-card/50'
                )}
                title={config.label}
              >
                <Icon
                  className={cn('h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0', active ? 'text-[var(--brand-emerald)]' : 'text-muted-foreground')}
                  strokeWidth={active ? 2.2 : 1.75}
                />
                <span className="whitespace-nowrap md:truncate">{config.label}</span>
                {config.badge && (
                  <span
                    className={cn(
                      'hidden 2xl:inline-block text-[9px] px-1.5 py-0.2 rounded-full font-medium shrink-0',
                      active
                        ? 'bg-emerald-50 text-[var(--brand-emerald)] dark:bg-[#062C22] dark:text-[#34D399]'
                        : 'bg-muted-foreground/10 text-muted-foreground'
                    )}
                  >
                    {config.badge}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* INPUT AREA BY ACTIVE TAB */}
        <div key={activeTab} className="space-y-4 tab-content-enter">
          {activeTab === 'file' ? (
            <div className="space-y-3">
              <LucianDropzone
                currentFile={selectedScanFile}
                onFileSelect={handleMalwareFileSelect}
                onClear={() => setSelectedScanFile(null)}
                label="Kéo thả tệp cần quét Virus, Botnet, Tệp lệnh lạ & Phần mềm Crack"
                sublabel="Hỗ trợ: .exe, .msi, .dll, .apk, .zip, .rar, .7z, .pdf, .docx, .xlsx, .bat, .ps1... Tự hủy tệp 100% sau khi quét"
              />
              {/* Server Optimal Size & Auto-Delete Assurance Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-left pt-1">
                <div className="p-2.5 rounded-xl flex items-start gap-2" style={{ background: 'var(--ux-surface)', border: '1px solid var(--ux-line)' }}>
                  <Server className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: 'var(--brand-red)' }} />
                  <span>
                    <strong>Tối ưu Server:</strong> Tải trực tiếp <strong>≤ 25 MB</strong>; tự động chuyển Quét Hash/Header cho tệp nặng tới <strong>2 GB</strong>.
                  </span>
                </div>
                <div className="p-2.5 rounded-xl flex items-start gap-2" style={{ background: 'var(--ux-surface)', border: '1px solid var(--ux-line)' }}>
                  <Lock className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-500" />
                  <span>
                    <strong>Chống RCE:</strong> Phân tích tĩnh trong buồng cách ly <code className="font-mono">0o600</code>, không bao giờ chạy lệnh trên Server.
                  </span>
                </div>
                <div className="p-2.5 rounded-xl flex items-start gap-2" style={{ background: 'var(--ux-surface)', border: '1px solid var(--ux-line)' }}>
                  <Trash2 className="h-3.5 w-3.5 shrink-0 mt-0.5 text-emerald-500" />
                  <span>
                    <strong>Tự hủy 100%:</strong> Xóa vĩnh viễn tệp ngay lập tức sau khi quét xong, tránh đầy &amp; nghẽn máy chủ.
                  </span>
                </div>
              </div>
            </div>
          ) : activeTab === 'image' ? (
            <div>
              {imagePreview ? (
                <div className="relative inline-block max-w-full mx-auto p-4 rounded-2xl text-center" style={{ background: 'var(--ux-surface-2)', border: '1px solid var(--ux-line)' }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imagePreview} alt="Xem trước ảnh chụp" className="max-h-56 rounded-xl mx-auto shadow-sm" />
                  <button
                    type="button"
                    onClick={() => {
                      setImagePreview(null)
                      setImageBase64(null)
                    }}
                    className="absolute top-2 right-2 p-1.5 rounded-full text-white shadow-md transition-transform hover:scale-110"
                    style={{ background: 'var(--brand-red)' }}
                    title="Xóa ảnh"
                  >
                    <XCircle className="h-5 w-5" />
                  </button>
                </div>
              ) : (
                <LucianDropzone
                  currentFile={null}
                  onFileSelect={handleImageFile}
                  accept="image/*"
                  label="Kéo thả ảnh chụp tin nhắn lừa đảo hoặc hóa đơn vào đây"
                  sublabel="OpenAI GPT-4o-mini Vision sẽ đọc từng dòng chữ OCR để phát hiện lừa đảo"
                />
              )}
            </div>
          ) : (
            <div className="relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={TAB_CONFIG[activeTab].placeholder}
                rows={3}
                className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 pt-12 sm:pt-4 sm:pr-24 text-sm sm:text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-emerald)]/30 focus:border-[var(--brand-emerald)] transition-all resize-none leading-relaxed shadow-inner"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    void scan()
                  }
                }}
              />
              <div className="absolute top-3 right-3 flex items-center gap-1.5">
                {!input && (
                  <button
                    type="button"
                    onClick={handlePasteClipboard}
                    className="inline-flex items-center gap-1 text-xs text-[var(--brand-emerald)] hover:opacity-85 bg-emerald-50 dark:bg-[#062C22] dark:text-[#34D399] rounded-full px-2.5 py-1 font-bold transition-colors border border-emerald-200 dark:border-emerald-800"
                    title="Dán từ bộ nhớ tạm"
                  >
                    <Clipboard className="h-3 w-3" />
                    <span>Dán</span>
                  </button>
                )}
                {input && (
                  <button
                    type="button"
                    onClick={() => setInput('')}
                    className="text-xs text-muted-foreground hover:text-foreground bg-muted rounded-full px-2 py-0.5"
                  >
                    Xóa
                  </button>
                )}
              </div>
            </div>
          )}

          {SAMPLES[activeTab] && !input && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[var(--text-secondary)]">Bấm thử:</span>
              {SAMPLES[activeTab].map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => {
                    setInput(sample.value)
                    void scan(sample.value)
                  }}
                  className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-emerald)] cursor-pointer"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          )}

          {/* Hidden File Inputs */}
          <input
            ref={imageFileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) handleImageFile(f)
              e.target.value = ''
            }}
          />
          <input
            ref={malwareFileRef}
            type="file"
            accept=".exe,.msi,.dll,.sys,.apk,.ipa,.zip,.rar,.7z,.gz,.tar,.iso,.dmg,.pdf,.doc,.docx,.docm,.xls,.xlsx,.xlsm,.ppt,.pptx,.txt,.log,.csv,.json,.xml,.js,.vbs,.bat,.cmd,.ps1,.jar,.scr,.lnk"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) handleMalwareFileSelect(f)
              e.target.value = ''
            }}
          />

          {/* ACTIONS ROW */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-3 pt-1">
            {/* SCAN & QUICK UPLOAD BUTTONS */}
            <div className="flex items-center gap-2 self-end sm:self-auto">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => imageFileRef.current?.click()}
                className="h-11 px-3 rounded-xl border-border text-foreground hover:bg-muted text-xs font-semibold gap-1.5"
              >
                <Camera className="h-4 w-4 text-muted-foreground" />
                <span>Ảnh OCR</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => malwareFileRef.current?.click()}
                className="h-11 px-3 rounded-xl border-border text-foreground hover:bg-muted text-xs font-semibold gap-1.5"
              >
                <Bug className="h-4 w-4 text-[#DC2626]" />
                <span>Quét tệp</span>
              </Button>

              <LucianMagneticButton
                disabled={!canSubmit}
                loading={state === 'scanning'}
                onClick={() => void scan()}
                label={activeTab === 'file' ? 'Bắt Đầu Quét Virus' : 'Kiểm Tra Ngay'}
                loadingLabel={`Đang kiểm tra ${progress}%`}
              />
            </div>
          </div>
        </div>

        {/* ERROR MESSAGE */}
        {state === 'error' && error && (
          <div className="mt-4 p-4 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-400 text-xs sm:text-sm font-medium flex items-center gap-3">
            <XCircle className="h-5 w-5 shrink-0 text-red-600" />
            <div className="flex-1">
              <p className="font-bold">Từ chối hoặc không thể hoàn tất kiểm tra</p>
              <p>{error}</p>
            </div>
            <Button size="sm" variant="outline" onClick={resetScanner} className="text-xs h-8">
              Đặt lại
            </Button>
          </div>
        )}
      </div>

      {/* MACBOOK TERMINAL SCANNING MODAL */}
      <MacbookScannerModal
        isOpen={state === 'scanning'}
        inputTarget={modalTargetName}
        progress={progress}
        scanModeType={activeTab}
        onClose={() => setState('idle')}
      />

      {/* SCAN RESULTS DISPLAY */}
      {state === 'done' && result && (
        <div
          className={cn(
            'rounded-3xl border-2 p-5 sm:p-7 bg-card shadow-xl transition-all space-y-6 tab-content-enter',
            isSafe
              ? 'border-emerald-500/40 shadow-emerald-500/5'
              : isSuspicious
              ? 'border-amber-500/40 shadow-amber-500/5'
              : 'border-red-500/50 shadow-red-500/10'
          )}
        >
          {/* HEADER & TRUST SCORE ROW */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 pb-5 border-b border-border">
            <div className="flex items-start gap-4">
              <div
                className={cn(
                  'w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-inner',
                  isSafe
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
                    : isSuspicious
                    ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400'
                    : 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400'
                )}
              >
                {isSafe && <CheckCircle2 className="h-8 w-8" strokeWidth={2.2} />}
                {isSuspicious && <AlertTriangle className="h-8 w-8" strokeWidth={2.2} />}
                {isDangerous && <XCircle className="h-8 w-8" strokeWidth={2.2} />}
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={cn(
                      'text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full',
                      isSafe
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300'
                        : isSuspicious
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300'
                        : result.scamCategory === 'GAMBLING_FRAUD'
                        ? 'bg-red-100 text-red-800 dark:bg-red-900/60 dark:text-red-300'
                        : 'bg-red-100 text-red-800 dark:bg-red-900/60 dark:text-red-300'
                    )}
                  >
                    {isSafe
                      ? 'AN TOÀN — ĐÃ XÁC MINH'
                      : isSuspicious
                      ? 'CẦN CHÚ Ý — TIỀM ẨN RỦI RO'
                      : result.scamCategory === 'GAMBLING_FRAUD'
                      ? 'NGUY HIỂM — THƯƠNG HIỆU CỜ BẠC VI PHẠM PHÁP LUẬT'
                      : result.scamCategory === 'PIRATED_SOFTWARE'
                      ? 'CẢNH BÁO — PHẦN MỀM CRACK / LẬU NGUY CƠ LỘ DỮ LIỆU'
                      : result.inputType === 'FILE'
                      ? 'NGUY HIỂM — PHÁT HIỆN MÃ ĐỘC / VIRUS / BOTNET'
                      : 'NGUY HIỂM — DẤU HIỆU LỪA ĐẢO'}
                  </span>
                  <span className="text-xs text-muted-foreground font-mono">
                    Độ trễ: {result.latencyMs}ms · {result.engine === 'OPENAI_AI' ? 'OpenAI GPT-4o-mini' : 'Static Engine'}
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-extrabold text-foreground leading-snug">
                  {result.simpleSummary.headline}
                </h3>
              </div>
            </div>

            {/* TRUST SCORE GAUGE */}
            <div className="self-end sm:self-auto flex items-center gap-3 p-3.5 rounded-2xl bg-muted/60 border border-border">
              <div className="text-right">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Điểm Tín Nhiệm Thực Tế</p>
                <p className="text-xs font-medium text-foreground">
                  {isSafe ? 'Rất an toàn' : isSuspicious ? 'Rủi ro trung bình' : 'Nguy cơ cao'}
                </p>
              </div>
              <div
                className={cn(
                  'w-14 h-14 rounded-2xl flex flex-col items-center justify-center font-mono font-black shadow-sm',
                  isSafe ? 'bg-emerald-600 text-white' : isSuspicious ? 'bg-amber-500 text-white' : 'bg-red-600 text-white'
                )}
              >
                <span className="text-xl leading-none">{trustScore}</span>
                <span className="text-[10px] opacity-80">/100</span>
              </div>
            </div>
          </div>

          {/* TWO LINE SIMPLE SUMMARY */}
          <div className="p-4 rounded-2xl bg-muted/40 border border-border space-y-2">
            <p className="text-sm sm:text-base font-medium text-foreground leading-relaxed">
              {result.simpleSummary.twoLineSummary}
            </p>
          </div>

          {/* ============================================================== */}
          {/* BESPOKE FORM 1: WEBSITE / URL RESULT */}
          {/* ============================================================== */}
          {result.inputType === 'URL' && (
            <div className="space-y-6">
              {result.criteria && result.criteria.length > 0 && (
                <div className="pt-2">
                  <ScoringBreakdown criteria={result.criteria} computedScore={trustScore} />
                </div>
              )}

              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Globe className="h-4 w-4 text-[#DC2626]" />
                  Xem Thử Giao Diện Trang Web Cách Ly An Toàn (Live Sandbox Stream):
                </h4>
                <WebSandboxStream
                  url={input}
                  screenshotUrl={result.technicalDetails?.whoisData?.['Screenshot'] || null}
                  isDangerous={isDangerous}
                />
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* BESPOKE FORM 2: BANK ACCOUNT RESULT */}
          {/* ============================================================== */}
          {result.inputType === 'BANK_ACCOUNT' && (
            <div className="space-y-4 p-5 rounded-2xl bg-muted/40 border border-border">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-blue-600" />
                  <span className="font-bold text-sm text-foreground uppercase tracking-wide">Hồ Sơ Thẩm Định Số Tài Khoản</span>
                </div>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-300">
                  NAPAS 24/7 AUDIT
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-card border border-border space-y-1">
                  <span className="text-muted-foreground block text-[11px]">Số tài khoản kiểm tra:</span>
                  <span className="font-mono font-bold text-sm text-foreground">{input}</span>
                </div>
                <div className="p-3 rounded-xl bg-card border border-border space-y-1">
                  <span className="text-muted-foreground block text-[11px]">Chủ tài khoản nghi vấn:</span>
                  <span className="font-bold text-sm text-foreground">
                    {result.contextMismatch?.bankAccountHolder || 'Tài khoản cá nhân / Chưa công khai'}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-900 text-red-800 dark:text-red-300 text-xs space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold">
                  <ShieldAlert className="h-4 w-4 text-red-600" />
                  <span>CẢNH BÁO QUAN TRỌNG TỪ CỤC AN TOÀN THÔNG TIN &amp; BỘ CÔNG AN:</span>
                </div>
                <p className="leading-relaxed text-[11px]">
                  Cơ quan Công an, Viện kiểm sát, Tòa án <strong>TUYỆT ĐỐI KHÔNG BAO GIỜ</strong> yêu cầu người dân chuyển tiền vào tài khoản cá nhân để &quot;phục vụ điều tra&quot; hoặc &quot;chứng minh vô tội&quot;.
                </p>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* BESPOKE FORM 3: MESSAGE / CALL RESULT */}
          {/* ============================================================== */}
          {(result.inputType === 'MESSAGE_TEXT' || result.inputType === 'PHONE') && (
            <div className="space-y-4 p-5 rounded-2xl bg-muted/40 border border-border">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-amber-600" />
                  <span className="font-bold text-sm text-foreground uppercase tracking-wide">
                    Giải Phẫu Bẫy Thao Túng Tâm Lý Tin Nhắn / Cuộc Gọi
                  </span>
                </div>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-300">
                  AI NLP DETECTOR
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div
                  className={cn(
                    'p-3 rounded-xl border flex items-start gap-2.5',
                    isDangerous
                      ? 'bg-red-50 dark:bg-red-950/40 border-red-300 text-red-800 dark:text-red-300'
                      : 'bg-card border-border text-muted-foreground'
                  )}
                >
                  <AlertOctagon className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                  <div>
                    <span className="font-bold block">Tạo Áp Lực Thời Gian &amp; Đe Dọa</span>
                    <span className="text-[11px]">Dọa cắt điện EVN, dọa phạt nguội CSGT, dọa khởi tố trong 2 giờ.</span>
                  </div>
                </div>

                <div
                  className={cn(
                    'p-3 rounded-xl border flex items-start gap-2.5',
                    result.contextMismatch.detected
                      ? 'bg-red-50 dark:bg-red-950/40 border-red-300 text-red-800 dark:text-red-300'
                      : 'bg-card border-border text-muted-foreground'
                  )}
                >
                  <PhoneCall className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                  <div>
                    <span className="font-bold block">Mạo Danh Cơ Quan / Doanh Nghiệp Nhà Nước</span>
                    <span className="text-[11px]">
                      {result.contextMismatch.claimedIdentity || 'Tự xưng Điện Lực EVN, Viện Kiểm Sát, Công An'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* BESPOKE FORM 4: IMAGE OCR & VISION FORENSICS RESULT */}
          {/* ============================================================== */}
          {result.inputType === 'IMAGE' && (
            <div className="space-y-4 p-5 rounded-2xl bg-muted/40 border border-border">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-purple-600" />
                  <span className="font-bold text-sm text-foreground uppercase tracking-wide">
                    Giám Định Pháp Y Hình Ảnh &amp; Đọc Chữ OCR (OpenAI Vision)
                  </span>
                </div>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-300">
                  GPT-4O-MINI VISION OCR
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-3.5 bg-card rounded-xl border border-border">
                {imagePreview && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={imagePreview}
                    alt="Ảnh giám định"
                    className="max-h-36 rounded-lg object-contain shadow-sm border border-border shrink-0"
                  />
                )}
                <div className="space-y-1.5 text-xs text-muted-foreground flex-1">
                  <p className="font-bold text-foreground">Kết quả bóc tách văn bản &amp; ngữ cảnh từ hình ảnh:</p>
                  {result.technicalDetails.whoisData['Nội dung OCR trích xuất'] && (
                    <p className="p-2.5 rounded-lg bg-muted font-mono text-[11px] text-foreground">
                      &ldquo;{result.technicalDetails.whoisData['Nội dung OCR trích xuất']}&rdquo;
                    </p>
                  )}
                  <p>
                    • Đối tượng mạo danh phát hiện:{' '}
                    <strong className="text-foreground">
                      {result.contextMismatch.claimedIdentity || 'Không phát hiện mạo danh'}
                    </strong>
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* BESPOKE FORM 5: MULTI-LAYER FILE VIRUS, BOTNET & CRACK RESULT */}
          {/* ============================================================== */}
          {result.inputType === 'FILE' && result.fileForensics && (
            <div className="space-y-4">
              {/* DEDICATED PIRATED / CRACKED GAME & SOFTWARE WARNING BANNER */}
              {result.fileForensics.crackWarning.detected && (
                <div className="p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border-2 border-amber-500 text-amber-950 dark:text-amber-200 space-y-3 shadow-md">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-6 w-6 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <h4 className="text-sm sm:text-base font-black uppercase tracking-tight text-amber-900 dark:text-amber-300">
                        {result.fileForensics.crackWarning.warningHeadline}
                      </h4>
                      <p className="text-xs font-bold text-amber-800 dark:text-amber-300">
                        Công cụ lậu phát hiện: {result.fileForensics.crackWarning.matchedTools.join(' · ')}
                      </p>
                    </div>
                  </div>
                  <ul className="space-y-1.5 text-xs leading-relaxed pl-2">
                    {result.fileForensics.crackWarning.dataLeakRisks.map((risk, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="font-bold text-red-600 dark:text-red-400">•</span>
                        <span>{risk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* 4-Pillar Malware Forensics Summary */}
              <div className="p-5 rounded-2xl bg-muted/40 border border-border space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2 border-b border-border pb-3">
                  <div className="flex items-center gap-2">
                    <Bug className="h-5 w-5 text-[#DC2626]" />
                    <span className="font-bold text-sm text-foreground uppercase tracking-wide">
                      Báo Cáo Giải Phẫu Tệp Tin Đa Tầng ({result.fileForensics.fileName})
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-400/50">
                    <Trash2 className="h-3 w-3" />
                    {result.fileForensics.quarantineDeleted
                      ? `Đã tự xóa tệp khỏi Server (${result.fileForensics.quarantineRetentionMs}ms)`
                      : 'Cô lập RAM'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div
                    className={cn(
                      'p-3.5 rounded-xl border space-y-1',
                      result.fileForensics.virusIndicators.length > 0
                        ? 'bg-red-50 dark:bg-red-950/40 border-red-300 text-red-900 dark:text-red-200'
                        : 'bg-card border-border text-foreground'
                    )}
                  >
                    <p className="font-extrabold flex items-center gap-1.5">
                      <ShieldAlert className="h-4 w-4 text-red-600" />
                      <span>Virus / Trojan / Spoofing</span>
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {result.fileForensics.virusIndicators.length > 0
                        ? result.fileForensics.virusIndicators.join('; ')
                        : 'Không phát hiện chữ ký Virus hay giả mạo đuôi tệp.'}
                    </p>
                  </div>

                  <div
                    className={cn(
                      'p-3.5 rounded-xl border space-y-1',
                      result.fileForensics.botnetIndicators.length > 0
                        ? 'bg-red-50 dark:bg-red-950/40 border-red-300 text-red-900 dark:text-red-200'
                        : 'bg-card border-border text-foreground'
                    )}
                  >
                    <p className="font-extrabold flex items-center gap-1.5">
                      <Server className="h-4 w-4 text-rose-600" />
                      <span>Mạng Botnet / RAT / Stealer</span>
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {result.fileForensics.botnetIndicators.length > 0
                        ? result.fileForensics.botnetIndicators.join('; ')
                        : 'Không phát hiện kết nối C2, RAT hay Info-Stealer.'}
                    </p>
                  </div>

                  <div
                    className={cn(
                      'p-3.5 rounded-xl border space-y-1',
                      result.fileForensics.suspiciousCommands.length > 0
                        ? 'bg-red-50 dark:bg-red-950/40 border-red-300 text-red-900 dark:text-red-200'
                        : 'bg-card border-border text-foreground'
                    )}
                  >
                    <p className="font-extrabold flex items-center gap-1.5">
                      <Terminal className="h-4 w-4 text-amber-600" />
                      <span>Tệp Lệnh Lạ &amp; Macro</span>
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {result.fileForensics.suspiciousCommands.length > 0
                        ? result.fileForensics.suspiciousCommands.join('; ')
                        : 'Không phát hiện lệnh ẩn PowerShell/CMD hay Macro tự chạy.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CLEAR ACTION ITEMS */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#DC2626]" />
              Khuyến cáo hành động dành cho bạn:
            </h4>
            <div className="grid grid-cols-1 gap-2.5">
              {result.simpleSummary.actionItems.map((act, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-card border border-border flex items-start gap-3 shadow-xs hover:border-border/80 transition-colors"
                >
                  <span
                    className={cn(
                      'w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 text-white',
                      isSafe ? 'bg-emerald-600' : isSuspicious ? 'bg-amber-600' : 'bg-red-600'
                    )}
                  >
                    {idx + 1}
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-foreground leading-relaxed">{act}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border">
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={speakResult}
                className={cn(
                  'rounded-xl text-xs font-semibold gap-1.5 h-9',
                  isSpeaking && 'bg-red-50 text-[#DC2626] border-red-300 dark:bg-red-950 dark:border-red-800'
                )}
              >
                <Volume2 className={cn('h-4 w-4', isSpeaking && 'animate-pulse text-[#DC2626]')} />
                <span>{isSpeaking ? 'Đang đọc kết quả...' : 'Đọc bằng giọng nói'}</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={shareResult}
                className="rounded-xl text-xs font-semibold gap-1.5 h-9 text-muted-foreground hover:text-foreground"
              >
                <Share2 className="h-4 w-4" />
                <span>Chia sẻ cảnh báo cho người thân</span>
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowDetails(!showDetails)}
                className={cn(
                  'rounded-xl text-xs font-bold gap-1.5 h-9 transition-colors',
                  showDetails
                    ? 'bg-red-50 text-[#DC2626] border-red-300 dark:bg-red-950 dark:text-red-300'
                    : 'text-foreground hover:bg-muted'
                )}
              >
                <Server className="h-3.5 w-3.5 text-[#DC2626]" />
                <span>{showDetails ? 'Thu gọn hồ sơ kỹ thuật' : 'Xem Chi Tiết Kỹ Thuật'}</span>
                {showDetails ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              </Button>

              <Button
                type="button"
                size="sm"
                onClick={resetScanner}
                className="rounded-xl bg-muted text-foreground hover:bg-muted/80 text-xs font-semibold gap-1 h-9 px-3"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Kiểm tra mục khác</span>
              </Button>
            </div>
          </div>

          {/* DEEP FORENSICS HUB (Hidden behind Xem Chi Tiết) */}
          {showDetails && (
            <div className="p-5 rounded-2xl bg-slate-900 text-slate-100 border border-slate-800 space-y-5 forensics-terminal animate-in fade-in duration-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                  <span className="font-bold text-xs uppercase tracking-wider text-slate-200">
                    Trung Tâm Dữ Liệu Pháp Y Kỹ Thuật Số (Deep Forensics IOC)
                  </span>
                </div>

                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={copyIocData}
                  className="h-8 text-xs bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700 hover:text-white rounded-lg gap-1.5 self-start sm:self-auto"
                >
                  {copiedIoc ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedIoc ? 'Đã sao chép IOC!' : 'Sao chép IOC (JSON)'}</span>
                </Button>
              </div>

              {/* Dynamic Technical Key-Value Entries */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-2">
                  <div className="flex items-center gap-2 text-rose-400 font-bold uppercase tracking-wider text-[11px]">
                    <Server className="h-3.5 w-3.5" />
                    <span>Thông Số Giám Định &amp; Hạ Tầng</span>
                  </div>
                  <div className="space-y-1.5 text-slate-300 text-[11px]">
                    {Object.entries(result.technicalDetails.whoisData || {}).map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-3 border-b border-slate-800/50 pb-1">
                        <span className="text-slate-400 shrink-0">{k}:</span>
                        <span className="font-mono font-semibold text-slate-100 text-right break-all">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold uppercase tracking-wider text-[11px]">
                    <Cpu className="h-3.5 w-3.5" />
                    <span>Định Danh Mật Mã Học &amp; Động Cơ AI</span>
                  </div>
                  <div className="space-y-1.5 text-slate-300 text-[11px]">
                    <div className="flex justify-between gap-3">
                      <span className="text-slate-400">Phân hệ dữ liệu:</span>
                      <span className="font-mono font-bold text-amber-300">{result.inputType}</span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-slate-400">Động cơ xử lý:</span>
                      <span className="font-mono text-emerald-400">{result.engine || 'OPENAI_AI'}</span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-slate-400">Danh mục rủi ro:</span>
                      <span className="font-mono text-red-400">{result.scamCategory}</span>
                    </div>
                    {result.technicalDetails.sha256 && (
                      <div className="pt-1 space-y-1">
                        <span className="text-slate-400 block">SHA-256 Checksum:</span>
                        <code className="block p-2 rounded bg-slate-900 border border-slate-800 text-[10px] text-sky-300 break-all">
                          {result.technicalDetails.sha256}
                        </code>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {result.technicalDetails.redirectChain && result.technicalDetails.redirectChain.length > 0 && (
                <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-2 text-[11px]">
                  <span className="text-amber-400 font-bold uppercase tracking-wider block">
                    Chuỗi Chuyển Hướng (HTTP Hop-by-Hop Redirect Tracking):
                  </span>
                  <div className="space-y-1">
                    {result.technicalDetails.redirectChain.map((u, i) => (
                      <div key={i} className="flex items-center gap-2 p-1.5 rounded bg-slate-900 border border-slate-800">
                        <span className="text-slate-500 font-bold shrink-0">{i + 1}.</span>
                        <code className="text-red-400 font-mono text-[11px] truncate flex-1">{u}</code>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
