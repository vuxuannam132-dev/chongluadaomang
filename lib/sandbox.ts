/** Biến trang lạ thành bản xem tĩnh: không mã chạy, không biểu mẫu, không liên kết. */

/** `sandbox` không kèm quyền nào: trang bị coi là khác nguồn gốc kể cả khi mở thẳng. */
export const SANDBOX_CSP =
  "sandbox; default-src 'none'; img-src https: data:; style-src https: 'unsafe-inline'; font-src https: data:; " +
  "form-action 'none'; base-uri https: http:; frame-ancestors 'self'"

const ACTIVE_BLOCKS = /<(script|iframe|frame|object|embed|noscript|template)\b[\s\S]*?(<\/\1\s*>|$)/gi
const ACTIVE_TAGS = /<\/?(script|iframe|frame|frameset|object|embed|applet|base|portal)\b[^>]*>/gi
const META_REFRESH = /<meta\b[^>]*http-equiv\s*=\s*["']?\s*refresh[^>]*>/gi
const HANDLERS = /[\s/]on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi
const LINK_TARGETS = /[\s/](href|action|formaction|ping)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi

const escapeAttr = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

export function toStaticSnapshot(html: string, finalUrl: string): string {
  const body = html
    .replace(ACTIVE_BLOCKS, '')
    .replace(ACTIVE_TAGS, '')
    .replace(META_REFRESH, '')
    .replace(/<(a|area|form|button|input)\b[^>]*>/gi, (tag) => tag.replace(LINK_TARGETS, ''))
    .replace(/<[a-z][^>]*>/gi, (tag) => tag.replace(HANDLERS, ''))
  const head = `<meta charset="utf-8"><meta name="referrer" content="no-referrer"><base href="${escapeAttr(finalUrl)}">`
  return /<head[^>]*>/i.test(body) ? body.replace(/<head[^>]*>/i, (tag) => tag + head) : head + body
}
