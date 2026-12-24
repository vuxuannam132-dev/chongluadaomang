import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dissectDomain, mergeVerdict, NO_PAGE_SIGNALS, type PageSignals } from '../lib/domain-analyzer'
import { extractPageSignals } from '../lib/web-scraper'
import { findRdapBase } from '../lib/domain-age'
import { applyAiOpinion, buildUrlResult } from '../lib/scan-url'

const page = (over: Partial<PageSignals> = {}): PageSignals => ({ ...NO_PAGE_SIGNALS, fetched: true, ...over })

const WARNING_HTML = `<title>Phòng tránh lừa đảo</title><p>Cảnh báo lừa đảo: các trang cờ bạc clzl, kubet, sunwin, go88
  dụ nạp tiền rồi không cho rút tiền, đặt cược là mất. Công an đã triệt phá, đây là vi phạm pháp luật. Phòng tránh ngay.</p>`
const BETTING_HTML = `<title>Nhà cái uy tín</title><h1>Casino trực tuyến, nổ hũ, tài xỉu</h1>
  <a>Đăng ký ngay</a><a>Nạp tiền</a><a>Rút tiền</a><p>Đặt cược nhận hoàn trả 1.5%</p><input type="password" name="pw">`

test('a site that only warns about gambling brands is not flagged', () => {
  const signals = extractPageSignals(WARNING_HTML, 'https://chongluadaomang.vercel.app/')
  const r = dissectDomain('https://chongluadaomang.vercel.app/', { page: signals })
  assert.equal(r.verdict, 'SAFE')
  assert.equal(r.isGambling, false)
})

test('a page that operates betting is flagged even with a neutral domain', () => {
  const signals = extractPageSignals(BETTING_HTML, 'https://abc-play.com/')
  const r = dissectDomain('https://abc-play.com/', { page: signals })
  assert.equal(r.verdict, 'DANGEROUS')
  assert.equal(r.isGambling, true)
})

test('distinctive gambling brand in the host is enough', () => {
  for (const url of ['https://clzl.app', 'https://kubet88.net', 'http://sunwin.vip', 'https://f88zd12.com']) {
    assert.equal(dissectDomain(url).verdict, 'DANGEROUS', url)
  }
})

test('ordinary and official domains are not flagged by short names', () => {
  for (const url of ['https://vercel.com', 'https://tiktok.com', 'https://f88.vn', 'https://google.com',
    'https://vnexpress.net', 'https://dichvucong.gov.vn', 'https://vuxuannam132-dev.github.io', 'https://abc.vn']) {
    assert.notEqual(dissectDomain(url, { page: page() }).verdict, 'DANGEROUS', url)
  }
})

test('look-alike of an official domain is not treated as official', () => {
  const r = dissectDomain('https://fakegoogle.com', { page: page({ passwordField: true }) })
  assert.notEqual(r.verdict, 'SAFE')
  assert.notEqual(dissectDomain('https://evilgov.vn', { page: page() }).criteria.some((c) => c.id === 'official_domain'), true)
})

test('brand plus bait word or risky ending is dangerous', () => {
  assert.equal(dissectDomain('http://vietcombank-xacminh.com').verdict, 'DANGEROUS')
  assert.equal(dissectDomain('http://v1etcombank.top').verdict, 'DANGEROUS')
})

test('brand name alone is only suspicious', () => {
  assert.equal(dissectDomain('https://shopee-fanclub.com', { page: page() }).verdict, 'SUSPICIOUS')
})

test('verified feed match is always dangerous', () => {
  assert.equal(dissectDomain('https://example.com', { feedSource: 'OpenPhish', page: page() }).verdict, 'DANGEROUS')
})

test('new domain asking for OTP on a third-party form is dangerous', () => {
  const r = dissectDomain('https://xyz-shop.com', { domainAgeDays: 6, page: page({ otpField: true, externalFormHost: 'other.ru' }) })
  assert.equal(r.verdict, 'DANGEROUS')
})

test('unreachable page without other evidence is suspicious, not dangerous', () => {
  const r = dissectDomain('https://some-random-shop.com', { page: NO_PAGE_SIGNALS })
  assert.equal(r.verdict, 'SUSPICIOUS')
})

test('AI alone cannot make a clean site dangerous', () => {
  const clean = dissectDomain('https://my-blog.com', { page: page() })
  assert.equal(mergeVerdict(clean, 'DANGEROUS'), 'SUSPICIOUS')
  assert.equal(mergeVerdict(clean, 'SAFE'), 'SAFE')
  const warned = dissectDomain('https://my-blog.com', { page: page({ warningHits: 5 }) })
  assert.equal(mergeVerdict(warned, 'DANGEROUS'), 'SAFE')
})

test('AI confirms a medium signal', () => {
  const r = dissectDomain('https://shopee-fanclub.com', { page: page() })
  assert.equal(mergeVerdict(r, 'DANGEROUS'), 'DANGEROUS')
  assert.equal(mergeVerdict(r, 'SAFE'), 'SUSPICIOUS')
})

const aiOpinion = (verdict: 'SAFE' | 'DANGEROUS') => ({
  verdict, riskScore: verdict === 'SAFE' ? 5 : 99,
  simpleSummary: { headline: 'AI', twoLineSummary: 'AI', actionItems: [] },
  technicalDetails: { inputType: 'URL' as const, redirectChain: [], whoisData: {}, domainAge: 999 },
  contextMismatch: { detected: false, newsEvidence: [] },
  scamCategory: 'PHISHING' as const,
})

test('result keeps measured facts and caps risk to the verdict', () => {
  const d = dissectDomain('https://my-blog.com', { page: page() })
  const base = buildUrlResult(d, { redirectChain: [], whoisData: {}, domainAge: 40 })
  assert.ok(base.riskScore <= 25)
  const merged = applyAiOpinion(base, d, aiOpinion('DANGEROUS'))
  assert.equal(merged.verdict, 'SUSPICIOUS')
  assert.ok(merged.riskScore >= 35 && merged.riskScore <= 74)
  assert.equal(merged.technicalDetails.domainAge, 40)
  assert.notEqual(merged.simpleSummary.headline, 'AI')
})

test('AI cannot clear hard evidence', () => {
  const d = dissectDomain('https://clzl.app')
  const merged = applyAiOpinion(buildUrlResult(d, { redirectChain: [], whoisData: {} }), d, aiOpinion('SAFE'))
  assert.equal(merged.verdict, 'DANGEROUS')
  assert.equal(merged.scamCategory, 'GAMBLING_FRAUD')
  assert.ok(merged.riskScore >= 75)
})

test('RDAP registry is picked from the IANA list', () => {
  const list = { services: [[['com'], ['https://rdap.example/com']]] as Array<[string[], string[]]> }
  assert.equal(findRdapBase(list, 'abc.com'), 'https://rdap.example/com/')
  assert.equal(findRdapBase(list, 'abc.vn'), null)
})
