// lib/web-scraper.ts
// Real-time server-side Web Content & Source Code Scraper for Forensic Deep-Scan

import { NO_PAGE_SIGNALS, type PageSignals } from './domain-analyzer'
import { safeFetch } from './safe-fetch'
import type { SiteEvidence } from './ai-site'
import { codeStrings, findClientRedirect, isScriptShell, outboundHosts, ownScripts, unescapeUnicode, visibleText } from './site-content'

export interface ScrapedWebContent {
  success: boolean
  url: string
  finalUrl: string
  statusCode: number
  title: string
  metaDescription: string
  redirectChain: string[]
  detectedKeywords: string[]
  isGamblingContent: boolean
  isPhishingContent: boolean
  gamblingSignals: string[]
  phishingSignals: string[]
  externalScripts: string[]
  formDestinations: string[]
  serverBanner?: string
  rawSnippet: string
  signals?: PageSignals
  /** Dữ liệu cho AI đọc; không gửi về trình duyệt. */
  evidence?: SiteEvidence
  error?: string
}

const GAMBLING_TERMS = [
  'casino', 'slot', 'slots', 'baccarat', 'sweet bonanza', 'aviator',
  'sportsbook', 'tài xỉu', 'tai xiu', 'chẵn lẻ', 'chan le', 'clzl',
  'xóc đĩa', 'soc dia', 'nổ hũ', 'no hu', 'bầu cua', 'bau cua',
  'cược', 'tiền cược', 'đặt cược', 'kèo bóng', 'nhà cái', 'nạp tiền cược',
  'mở tài khoản cược', 'rút tiền thắng', 'kubet', 'thabet', 'sunwin',
  'go88', 'b52', 'fb88', 'w88', 'shbet', 'new88', 'jun88', '789club',
  'game bài đổi thưởng', 'bắn cá đổi thưởng', 'live casino'
]

const PHISHING_TERMS = [
  'cập nhật sinh trắc học', 'định danh vneid', 'bộ công an thông báo',
  'phạt nguội vi phạm giao thông', 'hóa đơn tiền điện evn', 'cắt điện nếu không nộp',
  'khóa tài khoản ngân hàng', 'xác thực otp', 'nhập mật khẩu ibanking',
  'nhận quà tri ân khách hàng', 'bấm vào đây để nhận tiền', 'khoản vay ưu đãi giải ngân ngay'
]

/** Chỉ các cụm đặc trưng mới dùng để soi mã JavaScript ("slot", "no hu" quá dễ trùng tên biến). */
const CODE_GAMBLING_TERMS = [
  'nổ hũ', 'tài xỉu', 'xóc đĩa', 'nhà cái', 'đặt cược', 'tiền cược', 'game bài', 'bắn cá', 'casino', 'baccarat',
  'đá gà', 'lô đề', 'thể thao ảo', 'kèo nhà cái', 'đổi thưởng',
  // Nhiều nhà cái dùng bộ mã dựng sẵn tiếng Anh/Trung, chữ Việt tải sau.
  'betting record', 'placed a bet', 'bet amount', 'place bet', 'game bets', 'restricted from betting', 'custom chips',
  'your chips', 'betrecord', 'lotteryrecord', 'draw history', 'roulette', 'jackpot', 'sabong', 'live casino', 'sic bo',
  '下注', '投注', '彩票',
]
const CODE_BETTING_ACTIONS = [
  'nạp tiền', 'rút tiền', 'nạp đầu', 'đặt cược', 'deposit', 'withdraw', 'recharge', 'insufficient balance', '充值', '提现',
]
const BETTING_ACTIONS = ['nạp tiền', 'rút tiền', 'đặt cược', 'hoàn trả', 'đăng ký ngay', 'khuyến mãi nạp', 'tỷ lệ cược', 'nạp đầu', 'hoàn trả cược', 'đăng nhập để chơi', 'khuyến mãi']
const WARNING_TERMS = ['cảnh báo', 'phòng tránh', 'phòng chống', 'lừa đảo', 'triệt phá', 'công an', 'vi phạm pháp luật', 'cảnh giác']
const MAX_HTML_CHARS = 600_000
const MAX_SCRIPT_CHARS = 1_000_000
const SCRAPE_TIMEOUT_MS = 8000

const stripMarkup = (html: string) =>
  html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ' ')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')

const baseDomain = (host: string) => host.split('.').slice(-2).join('.')

function findExternalFormHost(html: string, pageUrl: string): string | null {
  for (const match of html.matchAll(/<form[^>]+action=["'](https?:\/\/[^"']+)["']/gi)) {
    try {
      const target = new URL(match[1]).hostname
      if (baseDomain(target) !== baseDomain(new URL(pageUrl).hostname)) return target
    } catch {
      // Địa chỉ biểu mẫu hỏng: bỏ qua.
    }
  }
  return null
}

/** Rút ra hành vi của trang từ mã HTML (không kết luận, chỉ đếm bằng chứng). */
export function extractPageSignals(html: string, pageUrl: string, scriptCode = ''): PageSignals {
  const source = html.slice(0, MAX_HTML_CHARS)
  const text = `${source.match(/<meta[^>]*content=["']([^"']*)["']/i)?.[1] ?? ''} ${stripMarkup(source)}`.toLowerCase()
  const count = (terms: string[], haystack = text) => terms.filter((t) => haystack.includes(t)).length
  const inline = [...source.matchAll(/<script\b(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).join('\n')
  // Soi toàn bộ mã, không chỉ phần chuỗi đã rút gọn.
  const code = unescapeUnicode(`${inline}\n${scriptCode}`).toLowerCase()
  const title = (source.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? '').toLowerCase()
  return {
    fetched: true,
    gamblingTerms: count(GAMBLING_TERMS),
    bettingActions: count(BETTING_ACTIONS),
    warningHits: count(WARNING_TERMS),
    phishingTerms: count(PHISHING_TERMS),
    passwordField: /<input[^>]+type=["']password["']/i.test(source),
    otpField: /<input[^>]+(name|id|placeholder|autocomplete)=["'][^"']*(otp|one-time-code)/i.test(source),
    externalFormHost: findExternalFormHost(source, pageUrl),
    apkLink: /href=["'][^"']+\.apk(\?[^"']*)?["']/i.test(source),
    jsShell: isScriptShell(source),
    codeGamblingTerms: count(CODE_GAMBLING_TERMS, code),
    codeBettingActions: count(CODE_BETTING_ACTIONS, code),
    titleGambling: count(CODE_GAMBLING_TERMS, title) > 0 && count(WARNING_TERMS, title) === 0,
    outboundHosts: outboundHosts(source, pageUrl),
  }
}

export async function scrapeAndAnalyzeWebContent(targetUrl: string): Promise<ScrapedWebContent> {
  const normalizedUrl = targetUrl.startsWith('http') ? targetUrl : `https://${targetUrl}`
  const redirectChain: string[] = [normalizedUrl]
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), SCRAPE_TIMEOUT_MS)

  try {
    const request = {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7',
        'Cache-Control': 'no-cache',
      },
      signal: controller.signal,
    }
    let { res, finalUrl } = await safeFetch(normalizedUrl, request)
    let html = (await res.text()).slice(0, MAX_HTML_CHARS)

    // Đi theo chuyển hướng viết trong trang (meta refresh, location=) thêm một bước.
    const clientTarget = findClientRedirect(html, finalUrl)
    if (clientTarget) {
      redirectChain.push(finalUrl)
      ;({ res, finalUrl } = await safeFetch(clientTarget, request))
      html = (await res.text()).slice(0, MAX_HTML_CHARS)
    }

    const scripts = await Promise.allSettled(
      ownScripts(html, finalUrl).map(async (src) => (await (await safeFetch(src, request)).res.text()).slice(0, MAX_SCRIPT_CHARS))
    )
    const scriptCode = scripts.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : [])).join('\n')
    clearTimeout(timeout)

    if (finalUrl !== normalizedUrl) {
      redirectChain.push(finalUrl)
    }

    const serverBanner = res.headers.get('server') || undefined

    // 1. Extract Title
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i)
    const title = titleMatch ? titleMatch[1].trim() : ''

    // 2. Extract Meta Description
    const metaDescMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i) ||
                          html.match(/<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["']/i) ||
                          html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']*)["']/i)
    const metaDescription = metaDescMatch ? metaDescMatch[1].trim() : ''

    // 3. Extract External Scripts
    const scriptRegex = /<script[^>]+src=["']([^"']+)["']/gi
    const externalScripts: string[] = []
    let scriptMatch: RegExpExecArray | null
    while ((scriptMatch = scriptRegex.exec(html)) !== null) {
      externalScripts.push(scriptMatch[1])
      if (externalScripts.length >= 8) break
    }

    // 4. Extract Form Destinations
    const formRegex = /<form[^>]+action=["']([^"']+)["']/gi
    const formDestinations: string[] = []
    let formMatch: RegExpExecArray | null
    while ((formMatch = formRegex.exec(html)) !== null) {
      formDestinations.push(formMatch[1])
      if (formDestinations.length >= 5) break
    }

    // 5. Clean text for keyword scanning
    const cleanText = (title + ' ' + metaDescription + ' ' + html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ' ')
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')).toLowerCase()

    // 6. Detect Gambling Signals
    const detectedKeywords: string[] = []
    const gamblingSignals: string[] = []
    for (const term of GAMBLING_TERMS) {
      if (cleanText.includes(term)) {
        detectedKeywords.push(term)
        gamblingSignals.push(`Phát hiện từ khóa cờ bạc: "${term}"`)
      }
    }

    // 7. Detect Phishing Signals
    const phishingSignals: string[] = []
    for (const term of PHISHING_TERMS) {
      if (cleanText.includes(term)) {
        detectedKeywords.push(term)
        phishingSignals.push(`Phát hiện bẫy mạo danh: "${term}"`)
      }
    }

    const rawSnippet = cleanText.slice(0, 800)

    return {
      success: true,
      url: targetUrl,
      finalUrl,
      statusCode: res.status,
      title,
      metaDescription,
      redirectChain,
      detectedKeywords: Array.from(new Set(detectedKeywords)),
      isGamblingContent: gamblingSignals.length > 0,
      isPhishingContent: phishingSignals.length > 0,
      gamblingSignals,
      phishingSignals,
      externalScripts,
      formDestinations,
      serverBanner,
      rawSnippet,
      // Trang trả lỗi thì không coi là đã đọc được nội dung.
      signals: res.ok ? extractPageSignals(html, finalUrl, scriptCode) : NO_PAGE_SIGNALS,
      evidence: {
        url: finalUrl,
        title,
        description: metaDescription,
        text: visibleText(html),
        code: codeStrings(`${html}\n${scriptCode}`, CODE_GAMBLING_TERMS),
        outbound: outboundHosts(html, finalUrl),
        inputs: [...html.matchAll(/<input[^>]+(?:placeholder|name)=["']([^"']+)["']/gi)].map((m) => m[1]).slice(0, 15),
      },
    }
  } catch (err) {
    clearTimeout(timeout)
    return {
      success: false,
      url: targetUrl,
      finalUrl: normalizedUrl,
      statusCode: 0,
      title: '',
      metaDescription: '',
      redirectChain,
      detectedKeywords: [],
      isGamblingContent: false,
      isPhishingContent: false,
      gamblingSignals: [],
      phishingSignals: [],
      externalScripts: [],
      formDestinations: [],
      rawSnippet: '',
      error: err instanceof Error ? err.message : 'Không thể kết nối đến máy chủ trang đích',
    }
  }
}
