// Nguồn danh sách chặn, dùng chung cho extension và máy chủ DNS.
// Tải thẳng từ tác giả nên luôn mới và không phải phát lại dữ liệu của họ.
export const SOURCES = [
  {
    id: 'vn-gambling', category: 'gambling', name: 'hostsVN: cờ bạc tiếng Việt', license: 'MIT',
    url: 'https://raw.githubusercontent.com/bigdargon/hostsVN/master/extensions/gambling/hosts-VN',
  },
  {
    id: 'gambling', category: 'gambling', name: 'HaGeZi Gambling mini', license: 'GPL-3.0',
    url: 'https://cdn.jsdelivr.net/gh/hagezi/dns-blocklists@latest/wildcard/gambling.mini-onlydomains.txt',
  },
  {
    id: 'scam', category: 'scam', name: 'HaGeZi Fake (cửa hàng, trang lừa đảo)', license: 'GPL-3.0',
    url: 'https://cdn.jsdelivr.net/gh/hagezi/dns-blocklists@latest/wildcard/fake-onlydomains.txt',
  },
]

/** Không bao giờ chặn, kể cả khi danh sách nguồn ghi nhầm. */
export const NEVER_BLOCK = [
  'gov.vn', 'google.com', 'googleapis.com', 'gstatic.com', 'apple.com', 'icloud.com', 'microsoft.com',
  'windowsupdate.com', 'cloudflare.com', 'cloudflare-dns.com', 'facebook.com', 'zalo.me', 'github.com',
  'githubusercontent.com', 'jsdelivr.net', 'vercel.app', 'workers.dev',
]

const DOMAIN = /^[a-z0-9_-]+(\.[a-z0-9_-]+)+$/
const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/

/** Đọc được cả định dạng hosts ("0.0.0.0 ten-mien") lẫn mỗi dòng một tên miền. */
export function parseDomainList(text) {
  const domains = []
  for (const line of text.split('\n')) {
    const fields = line.split('#')[0].trim().toLowerCase().split(/\s+/)
    const domain = fields.length > 1 && IPV4.test(fields[0]) ? fields[1] : fields[0]
    if (!domain || IPV4.test(domain) || !DOMAIN.test(domain)) continue
    if (NEVER_BLOCK.includes(domain) || domain.endsWith('.gov.vn')) continue
    domains.push(domain)
  }
  return domains
}
