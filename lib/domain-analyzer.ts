// Chấm điểm URL theo nhiều nhóm bằng chứng. Từ khóa đơn lẻ không đủ để kết luận.

import {
  CLONED_OFFICIAL_PLATFORMS,
  ILLEGAL_GAMBLING_BRANDS,
  IMPERSONATED_AUTHORITIES_AND_BRANDS,
} from './brand-taxonomy'

export interface ScoringCriterion {
  id: string
  category: 'REPUTATION' | 'VERIFICATION' | 'TECHNICAL' | 'GAMBLING'
  categoryLabel: string
  name: string
  detail: string
  points: number
  status: 'SAFE' | 'WARNING' | 'DANGER'
}

export interface DomainDissection {
  rawInput: string
  cleanDomain: string
  subdomain: string
  mainDomain: string
  tld: string
  hasPunycode: boolean
  hasHomograph: boolean
  hasLeetspeak: boolean
  extractedKeywords: string[]
  impersonatedBrand: string | null
  isGambling: boolean
  gamblingType?: string
  criteria: ScoringCriterion[]
  computedScore: number
  verdict: 'SAFE' | 'SUSPICIOUS' | 'DANGEROUS'
  pageWarnsAboutScams: boolean
}

export interface PageSignals {
  fetched: boolean
  gamblingTerms: number
  bettingActions: number
  warningHits: number
  phishingTerms: number
  passwordField: boolean
  otpField: boolean
  externalFormHost: string | null
  apkLink: boolean
  /** Trang chỉ có khung, nội dung dựng bằng JavaScript. */
  jsShell: boolean
  /** Số cụm từ cá cược đặc trưng và thao tác nạp/rút tìm thấy trong mã JavaScript. */
  codeGamblingTerms: number
  codeBettingActions: number
  titleGambling: boolean
  outboundHosts: string[]
}

export interface ListingHit { source: string; category: 'gambling' | 'scam' }

export interface AiFinding {
  kind: 'GAMBLING' | 'CREDENTIAL_THEFT' | 'MONEY_REQUEST' | 'FAKE_IDENTITY' | 'INVESTMENT_LURE' | 'MALWARE_DOWNLOAD' | 'URGENCY'
  quote: string
  reason: string
}

export const NO_PAGE_SIGNALS: PageSignals = {
  fetched: false, gamblingTerms: 0, bettingActions: 0, warningHits: 0, phishingTerms: 0,
  passwordField: false, otpField: false, externalFormHost: null, apkLink: false,
  jsShell: false, codeGamblingTerms: 0, codeBettingActions: 0, titleGambling: false, outboundHosts: [],
}

export interface AssessContext {
  page?: PageSignals
  /** Nguồn danh sách đen đã xác minh (không tính kết quả do người dùng quét). */
  feedSource?: string | null
  domainAgeDays?: number | null
  redirectedHost?: string | null
  listing?: ListingHit | null
  /** Số liên kết ra ngoài trỏ tới tên miền cờ bạc/lừa đảo đã có trong danh sách. */
  listedOutbound?: number
  aiFindings?: AiFinding[]
}

type Strength = 'STRONG' | 'MEDIUM' | 'WEAK'

const PENALTY: Record<Strength, number> = { STRONG: 80, MEDIUM: 40, WEAK: 15 }
const SCORE_BANDS = { listedMax: 5, dangerousMax: 20, unreadableMax: 40, suspiciousMax: 50, safeMin: 70, unprovenMax: 85 }
const NEW_DOMAIN_DAYS = 30
const YOUNG_DOMAIN_DAYS = 180
const WARNING_CONTEXT_HITS = 3
const BETTING_MIN_ACTIONS = 2
const BETTING_MIN_TERMS = 2
const CODE_MIN_TERMS = 3
const CODE_MIN_ACTIONS = 2
const ESTABLISHED_DAYS = 365
const LUCKY_NUMBERS = /(88|66|99|68|168|789|777|365|fun|win|club|vip|play|bet)/
const AI_RULES: Record<AiFinding['kind'], { strength: Strength; name: string }> = {
  GAMBLING: { strength: 'STRONG', name: 'AI: trang mời cá cược' },
  CREDENTIAL_THEFT: { strength: 'STRONG', name: 'AI: lấy thông tin đăng nhập' },
  MONEY_REQUEST: { strength: 'MEDIUM', name: 'AI: đòi chuyển tiền' },
  FAKE_IDENTITY: { strength: 'MEDIUM', name: 'AI: tự xưng tổ chức khác' },
  INVESTMENT_LURE: { strength: 'MEDIUM', name: 'AI: dụ kiếm tiền dễ' },
  MALWARE_DOWNLOAD: { strength: 'MEDIUM', name: 'AI: ép cài phần mềm lạ' },
  URGENCY: { strength: 'WEAK', name: 'AI: hối thúc, đe dọa' },
}

const RISKY_TLDS = ['top', 'xyz', 'buzz', 'cc', 'vip', 'shop', 'cfd', 'rest', 'online', 'site', 'work', 'click', 'live', 'icu', 'cam', 'bid']
const TRUSTED_TLDS = ['com', 'vn', 'com.vn', 'net']
const MULTI_PART_SUFFIXES = ['com.vn', 'gov.vn', 'edu.vn', 'org.vn', 'net.vn', 'co.uk', 'com.au']
export const FREE_HOSTING_SUFFIXES = ['vercel.app', 'netlify.app', 'github.io', 'pages.dev', 'web.app', 'firebaseapp.com', 'workers.dev', 'onrender.com']
const EXTRA_OFFICIAL = [
  'gov.vn', 'chinhphu.vn', 'vietcombank.com.vn', 'techcombank.com', 'bidv.com.vn', 'mbbank.com.vn', 'momo.vn', 'zalo.me',
  'f88.vn', 'vnexpress.net', 'tuoitre.vn', 'dantri.com.vn', 'google.com', 'google.com.vn', 'facebook.com', 'microsoft.com', 'apple.com',
]
const BAIT_WORDS = ['xacminh', 'xacthuc', 'capnhat', 'dangnhap', 'login', 'verify', 'secure', 'otp', 'khoataikhoan', 'nhanqua', 'trungthuong', 'hoantien', 'support', 'update']
const EXTRA_GAMBLING = ['chanle', 'socdia', 'baucua']
const LEET: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's' }

const hostMatches = (host: string, domain: string) => host === domain || host.endsWith(`.${domain}`)

export function parseHost(rawInput: string): string {
  const trimmed = rawInput.trim()
  try {
    return new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`).hostname.toLowerCase().replace(/^www\./, '')
  } catch {
    return trimmed.toLowerCase().replace(/^(https?:\/\/)?(www\.)?/, '').replace(/[/?#].*$/, '')
  }
}

function splitHost(host: string) {
  const free = FREE_HOSTING_SUFFIXES.find((s) => host.endsWith(`.${s}`))
  const parts = host.split('.')
  const lastTwo = parts.slice(-2).join('.')
  const suffix = free ?? (MULTI_PART_SUFFIXES.includes(lastTwo) ? lastTwo : parts.length > 1 ? parts[parts.length - 1] : '')
  const names = (suffix ? host.slice(0, -(suffix.length + 1)) : host).split('.').filter(Boolean)
  return { suffix, names, isFreeHosting: Boolean(free) }
}

function matchesGambling(token: string, keyword: string): boolean {
  if (keyword.length >= 5) return token.includes(keyword)
  return new RegExp(`^\\d*${keyword}(vip|bet|win|club)?\\d*$`).test(token)
}

function findGamblingBrand(tokens: string[]): string | null {
  const brand = ILLEGAL_GAMBLING_BRANDS.find((g) => tokens.some((t) => matchesGambling(t, g.keyword)))
  return brand?.displayName ?? EXTRA_GAMBLING.find((k) => tokens.some((t) => t.includes(k))) ?? null
}

function findSpoofedBrand(tokens: string[], rootName: string, suffix: string) {
  const entries = [...IMPERSONATED_AUTHORITIES_AND_BRANDS, ...CLONED_OFFICIAL_PLATFORMS]
  for (const entry of entries) {
    const kw = entry.keyword
    for (const token of tokens) {
      const plain = token.replace(/[01345]/g, (d) => LEET[d])
      const hit = kw.length >= 5 ? plain.includes(kw) : plain === kw
      if (!hit) continue
      // Tên gốc trùng khớp thương hiệu ở đuôi phổ biến: coi là tên miền của chính họ.
      if (token === kw && rootName === kw && TRUSTED_TLDS.includes(suffix)) continue
      return { name: entry.displayName, short: kw.length <= 3, leet: plain !== token }
    }
  }
  return null
}

const officialDomains = [
  ...EXTRA_OFFICIAL,
  ...[...IMPERSONATED_AUTHORITIES_AND_BRANDS, ...CLONED_OFFICIAL_PLATFORMS].flatMap((e) => e.officialDomains ?? []),
]

export function isOfficialHost(host: string): boolean {
  return officialDomains.some((d) => !FREE_HOSTING_SUFFIXES.includes(d) && hostMatches(host, d))
}

export function dissectDomain(rawInput: string, context: AssessContext = {}): DomainDissection {
  const host = parseHost(rawInput)
  const { suffix, names, isFreeHosting } = splitHost(host)
  const rootName = names[names.length - 1] ?? host
  const tokens = names.flatMap((n) => [...n.split('-'), n.replace(/-/g, '')]).filter(Boolean)
  const page = context.page
  const official = isOfficialHost(host)

  const criteria: ScoringCriterion[] = []
  const found: Strength[] = []
  const add = (id: string, category: ScoringCriterion['category'], strength: Strength, name: string, detail: string) => {
    found.push(strength)
    criteria.push({
      id, category, name, detail,
      categoryLabel: CATEGORY_LABELS[category],
      points: -PENALTY[strength],
      status: strength === 'WEAK' ? 'WARNING' : 'DANGER',
    })
  }
  const good = (id: string, category: ScoringCriterion['category'], name: string, detail: string) =>
    criteria.push({ id, category, name, detail, categoryLabel: CATEGORY_LABELS[category], points: 10, status: 'SAFE' })

  if (context.feedSource) {
    add('verified_feed', 'VERIFICATION', 'STRONG', `Có trong danh sách đen ${context.feedSource}`, 'Nguồn tình báo đã ghi nhận tên miền này đang gây hại.')
  }

  const hasPunycode = host.startsWith('xn--') || host.includes('.xn--')
  const hasHomograph = /[\u0400-\u04FF]/.test(rawInput)
  if (hasPunycode || hasHomograph) {
    add('homograph', 'TECHNICAL', 'STRONG', 'Dùng ký tự giả dạng chữ Latin', 'Tên miền dùng Punycode hoặc chữ nước ngoài để đánh lừa thị giác.')
  }

  const listing = official ? null : context.listing
  if (listing) {
    add('blocklist', listing.category === 'gambling' ? 'GAMBLING' : 'VERIFICATION', 'STRONG',
      `Có trong danh sách chặn ${listing.category === 'gambling' ? 'cờ bạc' : 'lừa đảo'}`,
      `Nguồn ${listing.source} đã ghi nhận tên miền này.`)
  }

  const gamblingBrand = official ? null : findGamblingBrand(tokens)
  if (gamblingBrand) {
    add('gambling_domain', 'GAMBLING', 'STRONG', 'Tên miền mang thương hiệu cờ bạc', `Tên miền trùng thương hiệu cờ bạc trái phép (${gamblingBrand}).`)
  }

  const spoof = official || gamblingBrand ? null : findSpoofedBrand(tokens, rootName, suffix)
  const bait = BAIT_WORDS.find((w) => host.replace(/-/g, '').includes(w))
  const riskyTld = RISKY_TLDS.includes(suffix)
  const asksSecrets = Boolean(page?.otpField || page?.passwordField)
  const spoofIsAggravated = Boolean(spoof && (bait || riskyTld || spoof.leet || asksSecrets))
  if (spoof && (!spoof.short || spoofIsAggravated)) {
    add('brand_spoof', 'REPUTATION', spoofIsAggravated ? 'STRONG' : 'MEDIUM', `Tên miền gợi đến ${spoof.name} nhưng không phải của họ`,
      spoofIsAggravated ? 'Địa chỉ mượn tên thương hiệu và đi kèm dấu hiệu gài bẫy (từ mồi, đuôi rẻ, ký tự thay thế hoặc ô mật khẩu).' : 'Cần kiểm tra lại địa chỉ chính thức trước khi đăng nhập.')
  }

  let operatesBetting = false
  const established = (context.domainAgeDays ?? 0) >= ESTABLISHED_DAYS
  if (page?.fetched && !official) {
    const warns = page.warningHits >= WARNING_CONTEXT_HITS
    const inText = page.bettingActions >= BETTING_MIN_ACTIONS && page.gamblingTerms >= BETTING_MIN_TERMS
    const inCode = page.codeGamblingTerms >= CODE_MIN_TERMS && page.codeBettingActions >= CODE_MIN_ACTIONS
    const inTitle = page.titleGambling && (page.bettingActions + page.codeBettingActions) > 0
    operatesBetting = !warns && (inText || inCode || inTitle)
    if (operatesBetting) {
      add('betting_operation', 'GAMBLING', 'STRONG', 'Trang đang vận hành cá cược',
        inCode && !inText ? 'Mã của trang chứa giao diện nạp, rút, đặt cược dựng bằng JavaScript.' : 'Trang mời nạp, rút, đặt cược chứ không chỉ nhắc đến cờ bạc.')
    } else if (!warns) {
      const terms = page.gamblingTerms + page.codeGamblingTerms
      const actions = page.bettingActions + page.codeBettingActions
      const unproven = !established
      if (actions > 0 && (terms >= BETTING_MIN_TERMS || (terms > 0 && unproven))) {
        add('gambling_hint', 'GAMBLING', 'MEDIUM', 'Có dấu hiệu liên quan cá cược', 'Trang vừa dùng từ ngữ cờ bạc vừa có thao tác nạp, rút.')
      }
    }
    if (page.externalFormHost && asksSecrets) {
      add('external_form', 'TECHNICAL', 'MEDIUM', 'Gửi thông tin đăng nhập sang máy chủ khác', `Biểu mẫu gửi dữ liệu tới ${page.externalFormHost}.`)
    }
    if (page.otpField) {
      add('otp_field', 'TECHNICAL', 'MEDIUM', 'Đòi nhập mã OTP', 'Trang không chính thống yêu cầu mã OTP là dấu hiệu chiếm đoạt tài khoản.')
    }
    if (page.apkLink) {
      add('apk_link', 'TECHNICAL', 'MEDIUM', 'Mời tải tệp .apk ngoài kho ứng dụng', 'Tệp cài ngoài có thể chứa mã độc chiếm quyền điện thoại.')
    }
    if (page.phishingTerms > 0 && !warns) {
      add('phishing_copy', 'REPUTATION', asksSecrets ? 'MEDIUM' : 'WEAK', 'Lời lẽ hối thúc, mạo danh', 'Nội dung giống mẫu tin nhắn đe dọa hoặc dụ nhận quà.')
    }
  }

  if (!official) {
    const listed = context.listedOutbound ?? 0
    if (listed > 0) {
      add('listed_links', 'REPUTATION', listed >= 3 ? 'STRONG' : 'MEDIUM', 'Dẫn sang trang đã bị chặn', `Có ${listed} liên kết trỏ tới tên miền cờ bạc hoặc lừa đảo.`)
    }
    for (const finding of context.aiFindings ?? []) {
      const rule = AI_RULES[finding.kind]
      add(`ai_${finding.kind.toLowerCase()}`, finding.kind === 'GAMBLING' ? 'GAMBLING' : 'REPUTATION', rule.strength,
        rule.name, `${finding.reason} Trích từ trang: “${finding.quote}”`)
      if (finding.kind === 'GAMBLING') operatesBetting = true
    }
    if (LUCKY_NUMBERS.test(rootName) && !established) {
      add('lure_name', 'REPUTATION', 'WEAK', 'Tên miền kiểu nhà cái', 'Tên chứa số "lộc phát" hoặc chữ hay dùng cho trang cá cược, game đổi thưởng.')
    }
  }

  const age = context.domainAgeDays
  if (typeof age === 'number' && !official) {
    if (age < NEW_DOMAIN_DAYS) add('new_domain', 'TECHNICAL', 'MEDIUM', 'Tên miền mới lập', `Mới đăng ký khoảng ${age} ngày.`)
    else if (age < YOUNG_DOMAIN_DAYS) add('young_domain', 'TECHNICAL', 'WEAK', 'Tên miền còn trẻ', `Đăng ký khoảng ${age} ngày.`)
    else good('aged_domain', 'TECHNICAL', 'Tên miền đã hoạt động lâu', `Đăng ký khoảng ${Math.floor(age / 365)} năm ${age % 365} ngày.`)
  }
  if (riskyTld) add('risky_tld', 'TECHNICAL', 'WEAK', `Đuôi .${suffix} giá rẻ`, 'Đuôi tên miền này hay bị dùng cho trang lừa đảo.')
  if (/^http:\/\//i.test(rawInput.trim())) add('no_https', 'TECHNICAL', 'WEAK', 'Không mã hóa (http)', 'Dữ liệu nhập vào có thể bị đọc trộm.')
  if (context.redirectedHost && context.redirectedHost !== host && !official) {
    add('redirect', 'TECHNICAL', 'WEAK', 'Tự chuyển sang tên miền khác', `Đích đến: ${context.redirectedHost}.`)
  }

  if (official) good('official_domain', 'REPUTATION', 'Tên miền chính thống', 'Thuộc cơ quan hoặc dịch vụ uy tín trong danh mục đã biết.')
  if (page?.fetched && !found.length) good('page_clean', 'VERIFICATION', 'Đã đọc nội dung trang, không thấy hành vi gài bẫy', 'Không có luồng cá cược, ô đòi OTP hay tệp cài lạ.')

  const strong = found.includes('STRONG')
  const mediums = found.filter((s) => s === 'MEDIUM').length
  const weaks = found.filter((s) => s === 'WEAK').length
  // Danh sách đen thắng danh mục chính thống; các suy đoán khác thì không.
  // Trang dựng bằng JavaScript mà chưa đủ lâu đời thì cũng coi như chưa đọc được.
  const unverifiable = Boolean(page && !official && (!page.fetched || (page.jsShell && !established)))

  let verdict: DomainDissection['verdict'] = 'SAFE'
  if (strong || mediums >= 2) verdict = 'DANGEROUS'
  else if (mediums === 1 || weaks >= 2 || unverifiable) verdict = 'SUSPICIOUS'

  const rawScore = Math.max(0, 100 - found.reduce((sum, s) => sum + PENALTY[s], 0))
  const proven = official || established
  const ceiling =
    listing || context.feedSource ? SCORE_BANDS.listedMax
    : verdict === 'DANGEROUS' ? SCORE_BANDS.dangerousMax
    : verdict === 'SUSPICIOUS' ? (unverifiable ? SCORE_BANDS.unreadableMax : SCORE_BANDS.suspiciousMax)
    : proven ? 100 : SCORE_BANDS.unprovenMax
  const computedScore = verdict === 'SAFE' ? Math.min(ceiling, Math.max(rawScore, SCORE_BANDS.safeMin)) : Math.min(rawScore, ceiling)

  const isGambling = Boolean(gamblingBrand) || operatesBetting || listing?.category === 'gambling'

  return {
    rawInput,
    cleanDomain: host,
    subdomain: isFreeHosting ? '' : names.slice(0, -1).join('.'),
    mainDomain: rootName,
    tld: suffix,
    hasPunycode,
    hasHomograph,
    hasLeetspeak: Boolean(spoof?.leet),
    extractedKeywords: bait ? [bait] : [],
    impersonatedBrand: spoof && (!spoof.short || spoofIsAggravated) ? spoof.name : null,
    isGambling,
    gamblingType: isGambling ? gamblingBrand ?? 'Cá cược trực tuyến' : undefined,
    criteria,
    computedScore,
    verdict,
    pageWarnsAboutScams: Boolean(page && page.warningHits >= WARNING_CONTEXT_HITS),
  }
}

const CATEGORY_LABELS: Record<ScoringCriterion['category'], string> = {
  REPUTATION: 'DANH TIẾNG & THƯƠNG HIỆU',
  VERIFICATION: 'ĐỐI CHIẾU & THAM KHẢO',
  TECHNICAL: 'BẢO MẬT & HẠ TẦNG KỸ THUẬT',
  GAMBLING: 'CỜ BẠC & RỦI RO TÀI CHÍNH',
}
