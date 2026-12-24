import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dissectDomain, NO_PAGE_SIGNALS, type PageSignals } from '../lib/domain-analyzer'
import { extractPageSignals } from '../lib/web-scraper'
import { findRdapBase } from '../lib/domain-age'
import { buildUrlResult } from '../lib/scan-url'
import { verifyFindings } from '../lib/ai-site'
import { findListing } from '../lib/reputation'
import { codeStrings, findClientRedirect, isScriptShell } from '../lib/site-content'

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

test('RDAP registry is picked from the IANA list', () => {
  const list = { services: [[['com'], ['https://rdap.example/com']]] as Array<[string[], string[]]> }
  assert.equal(findRdapBase(list, 'abc.com'), 'https://rdap.example/com/')
  assert.equal(findRdapBase(list, 'abc.vn'), null)
})

const trust = (url: string, context = {}) => dissectDomain(url, context).computedScore

test('a domain on a block list is close to zero', () => {
  const lists = [{ name: 'hostsVN', category: 'gambling' as const, domains: new Set(['abc-play.com']) }]
  const listing = findListing(lists, 'm.abc-play.com')
  assert.ok(listing)
  assert.equal(findListing(lists, 'abc.com'), null)
  const r = dissectDomain('https://m.abc-play.com', { listing, page: page() })
  assert.equal(r.verdict, 'DANGEROUS')
  assert.ok(r.computedScore <= 5)
  assert.equal(r.isGambling, true)
})

test('betting interface hidden in JavaScript is caught', () => {
  const html = '<title>Trang chủ</title><div id="root"></div><script src="/app.js"></script>'
  const code = 'const a=["N\\u1ed5 h\\u0169","tài xỉu","đặt cược","nạp tiền","rút tiền"]'
  const signals = extractPageSignals(html, 'https://xyz.com/', code)
  assert.equal(signals.jsShell, true)
  const r = dissectDomain('https://xyz.com/', { page: signals })
  assert.equal(r.verdict, 'DANGEROUS')
  assert.ok(r.computedScore <= 20)
})

test('an unreadable or script-only new page never scores above 40', () => {
  assert.ok(trust('https://some-random-shop.com', { page: NO_PAGE_SIGNALS }) <= 40)
  assert.ok(trust('https://some-random-shop.com', { page: page({ jsShell: true }) }) <= 40)
  assert.equal(dissectDomain('https://old-app.com', { page: page({ jsShell: true }), domainAgeDays: 4000 }).verdict, 'SAFE')
})

test('young lucky-number domain with a betting hint is heavily penalised', () => {
  const r = dissectDomain('https://yylive168.com', { domainAgeDays: 31, page: page({ gamblingTerms: 1, bettingActions: 1 }) })
  assert.notEqual(r.verdict, 'SAFE')
  assert.ok(r.computedScore <= 40, String(r.computedScore))
})

test('a clean but unproven site is capped, an established one is not', () => {
  assert.equal(trust('https://my-blog.com', { page: page() }), 85)
  assert.equal(trust('https://my-blog.com', { page: page(), domainAgeDays: 3000 }), 100)
})

const evidence = { url: 'https://a.com', title: '', description: '', code: '', outbound: [], inputs: [], text: 'Đăng ký   ngay, nạp lần đầu tặng 100%' }

test('AI findings need a quote that really exists on the page', () => {
  const report = {
    pageType: 'GAMBLING_OPERATOR' as const,
    findings: [
      { kind: 'GAMBLING' as const, quote: 'đăng ký ngay, nạp lần đầu', reason: 'mời nạp' },
      { kind: 'MONEY_REQUEST' as const, quote: 'chuyển khoản gấp 10 triệu', reason: 'bịa' },
    ],
  }
  const found = verifyFindings(report, evidence)
  assert.deepEqual(found.map((f) => f.kind), ['GAMBLING'])
  assert.deepEqual(verifyFindings({ ...report, pageType: 'NEWS_OR_WARNING' }, evidence), [])
  const r = dissectDomain('https://a.com', { page: page(), aiFindings: found, domainAgeDays: 5000 })
  assert.equal(r.verdict, 'DANGEROUS')
  assert.ok(buildUrlResult(r, { redirectChain: [], whoisData: {} }).riskScore >= 80)
})

test('client redirects and script shells are recognised', () => {
  assert.equal(findClientRedirect('<meta http-equiv="refresh" content="0;url=https://b.com/x">', 'https://a.com/'), 'https://b.com/x')
  assert.equal(findClientRedirect('<script>window.location.href="https://bet.io"</script>', 'https://a.com/'), 'https://bet.io/')
  assert.equal(findClientRedirect(`<p>${'chữ '.repeat(80)}</p><script>location.href="https://b.com"</script>`, 'https://a.com/'), null)
  assert.equal(isScriptShell('<div id="app"></div><script src="a.js"></script>'), true)
  assert.match(codeStrings('var x="userName";t("Đặt cược ngay")'), /^Đặt cược ngay$/)
})

test('English betting app bundle is caught even after a large block of library code', () => {
  const filler = 'e("Unterminated closing brace");'.repeat(4000)
  const code = `${filler}t={betting:"betting record",a:"Please enter your chips",b:"Draw history",c:"Deposit",d:"Withdraw"}`
  const signals = extractPageSignals('<title>YY</title><div id="app"></div><script src="/a.js"></script>', 'https://yy.com/', code)
  assert.equal(dissectDomain('https://yy.com/', { page: signals }).verdict, 'DANGEROUS')
  assert.match(codeStrings(code, ['draw history']), /^Draw history/)
})

test('a shop bundle with deposit and withdraw only is not treated as betting', () => {
  const code = 'a="Deposit";b="Withdraw";c="Recharge";d="Lucky jackpot"'
  const signals = extractPageSignals('<div id="app"></div><script src="/a.js"></script>', 'https://shop.com/', code)
  assert.equal(dissectDomain('https://shop.com/', { page: signals, domainAgeDays: 2000 }).verdict, 'SAFE')
})
