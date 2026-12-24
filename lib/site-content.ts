/** Đọc sâu hơn HTML: chữ nằm trong mã JavaScript, chuyển hướng phía trình duyệt, liên kết ra ngoài. */
const MAX_SCRIPTS = 6
const MAX_CODE_CHARS = 4_000_000
const MAX_STRINGS_CHARS = 60_000
const SHELL_TEXT_CHARS = 200

export const visibleText = (html: string) =>
  html
    .replace(/<(script|style|noscript)\b[\s\S]*?<\/\1\s*>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/** Trang chỉ có khung, nội dung do JavaScript dựng sau. */
export const isScriptShell = (html: string) => /<script\b/i.test(html) && visibleText(html).length < SHELL_TEXT_CHARS

export const unescapeUnicode = (code: string) =>
  code.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))

/**
 * Chỉ giữ chuỗi có dấu cách hoặc chữ tiếng Việt: đó là lời hiển thị, không phải tên biến.
 * Chuỗi chứa từ khóa ưu tiên được xếp đầu để không bị cắt mất khi mã quá dài.
 */
export function codeStrings(code: string, priority: string[] = []): string {
  const found = unescapeUnicode(code.slice(0, MAX_CODE_CHARS)).matchAll(/(["'`])((?:\\.|(?!\1)[^\\\n]){3,120})\1/g)
  const strings = new Set<string>()
  for (const [, , value] of found) {
    if (/[^\x00-\x7F]|^[A-Za-z]+( [A-Za-z]+)+$/.test(value)) strings.add(value)
  }
  const rank = (value: string) => (priority.some((term) => value.toLowerCase().includes(term)) ? 0 : 1)
  return [...strings].sort((a, b) => rank(a) - rank(b)).join(' | ').slice(0, MAX_STRINGS_CHARS)
}

export function findClientRedirect(html: string, pageUrl: string): string | null {
  const match =
    html.match(/<meta[^>]+http-equiv=["']refresh["'][^>]+url=([^"'>\s]+)/i) ??
    (visibleText(html).length < SHELL_TEXT_CHARS
      ? html.match(/(?:window\.|document\.)?location(?:\.href)?\s*(?:=|\.replace\(|\.assign\()\s*["'](https?:\/\/[^"']+)["']/i)
      : null)
  if (!match) return null
  try {
    const target = new URL(match[1], pageUrl).toString()
    return target === pageUrl ? null : target
  } catch {
    return null
  }
}

const sameSite = (a: string, b: string) => a.split('.').slice(-2).join('.') === b.split('.').slice(-2).join('.')

function urlsIn(html: string, pattern: RegExp, pageUrl: string): URL[] {
  return [...html.matchAll(pattern)].flatMap((m) => {
    try {
      return [new URL(m[1], pageUrl)]
    } catch {
      return []
    }
  })
}

export function ownScripts(html: string, pageUrl: string): string[] {
  const host = new URL(pageUrl).hostname
  return urlsIn(html, /<script[^>]+src=["']([^"']+)["']/gi, pageUrl)
    .filter((u) => sameSite(u.hostname, host))
    .map((u) => u.toString())
    .slice(-MAX_SCRIPTS)
}

export function outboundHosts(html: string, pageUrl: string): string[] {
  const host = new URL(pageUrl).hostname
  const hosts = urlsIn(html, /<a\b[^>]+href=["'](https?:\/\/[^"']+)["']/gi, pageUrl)
    .map((u) => u.hostname.replace(/^www\./, ''))
    .filter((h) => !sameSite(h, host))
  return [...new Set(hosts)].slice(0, 60)
}
