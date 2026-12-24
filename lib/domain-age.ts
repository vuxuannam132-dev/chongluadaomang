/**
 * Tuổi tên miền qua RDAP: hỏi thẳng sổ đăng ký theo danh mục của IANA.
 * Trả null khi đuôi tên miền không công bố RDAP (thường gặp với .vn) hoặc khi lỗi mạng.
 */
const IANA_BOOTSTRAP_URL = 'https://data.iana.org/rdap/dns.json'
const RDAP_TIMEOUT_MS = 2500
const BOOTSTRAP_CACHE_SECONDS = 86_400
const MS_PER_DAY = 86_400_000

interface Bootstrap {
  services: Array<[string[], string[]]>
}

let bootstrapCache: Bootstrap | null = null

export function findRdapBase(bootstrap: Bootstrap, domain: string): string | null {
  const tld = domain.split('.').pop() ?? ''
  const base = bootstrap.services.find(([tlds]) => tlds.includes(tld))?.[1].find((url) => url.startsWith('https://'))
  return base ? base.replace(/\/?$/, '/') : null
}

async function getJson<T>(url: string): Promise<T | null> {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(RDAP_TIMEOUT_MS),
    next: { revalidate: BOOTSTRAP_CACHE_SECONDS },
  } as RequestInit)
  return res.ok ? ((await res.json()) as T) : null
}

export async function lookupDomainAgeDays(host: string): Promise<number | null> {
  const domain = host.split('.').slice(-2).join('.')
  try {
    bootstrapCache ??= await getJson<Bootstrap>(IANA_BOOTSTRAP_URL)
    const base = bootstrapCache && findRdapBase(bootstrapCache, domain)
    if (!base) return null
    const data = await getJson<{ events?: Array<{ eventAction: string; eventDate: string }> }>(
      `${base}domain/${encodeURIComponent(domain)}`
    )
    const registered = data?.events?.find((e) => e.eventAction === 'registration')?.eventDate
    const time = registered ? Date.parse(registered) : NaN
    return Number.isNaN(time) ? null : Math.floor((Date.now() - time) / MS_PER_DAY)
  } catch {
    return null
  }
}
