/** Tải trang lạ từ máy chủ mà không để nó dẫn vào mạng nội bộ (SSRF). */
import { lookup } from 'node:dns/promises'
import { BlockList, isIP } from 'node:net'

const MAX_REDIRECTS = 5

const blocked = new BlockList()
const V4_RANGES: Array<[string, number]> = [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12],
  ['192.0.0.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['224.0.0.0', 4], ['240.0.0.0', 4],
]
const V6_RANGES: Array<[string, number]> = [['::1', 128], ['::', 128], ['fc00::', 7], ['fe80::', 10], ['ff00::', 8], ['64:ff9b::', 96]]
for (const [ip, bits] of V4_RANGES) blocked.addSubnet(ip, bits, 'ipv4')
for (const [ip, bits] of V6_RANGES) blocked.addSubnet(ip, bits, 'ipv6')

export function isPrivateAddress(address: string): boolean {
  const version = isIP(address)
  if (!version) return true
  // BlockList tự đối chiếu địa chỉ IPv4 bọc trong IPv6 (::ffff:a.b.c.d) với các dải IPv4.
  return blocked.check(address, version === 4 ? 'ipv4' : 'ipv6')
}

export async function assertPublicUrl(rawUrl: string): Promise<URL> {
  const url = new URL(rawUrl)
  if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error('Chỉ hỗ trợ địa chỉ http/https')
  const host = url.hostname.replace(/^\[|\]$/g, '')
  const addresses = isIP(host) ? [host] : (await lookup(host, { all: true })).map((a) => a.address)
  if (!addresses.length || addresses.some(isPrivateAddress)) throw new Error('Địa chỉ nằm trong dải IP cấm')
  return url
}

/** Kiểm tra lại đích ở từng bước chuyển hướng. */
export async function safeFetch(startUrl: string, init: RequestInit = {}) {
  let url = startUrl
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    await assertPublicUrl(url)
    const res = await fetch(url, { ...init, redirect: 'manual' })
    const location = res.headers.get('location')
    if (res.status < 300 || res.status >= 400 || !location) return { res, finalUrl: url }
    url = new URL(location, url).toString()
  }
  throw new Error('Trang chuyển hướng quá nhiều lần')
}
