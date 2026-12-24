/** Máy chủ DNS-over-HTTPS có lọc, chạy trên Cloudflare Workers. */
import blocklist from './blocklist.txt'
import { blockedReply, isBlocked, readQuestion } from './dns'

const UPSTREAM = 'https://cloudflare-dns.com/dns-query'
const DNS_TYPE = 'application/dns-message'
const MAX_QUERY_BYTES = 512
const BLOCKED_TTL_SECONDS = 300

async function readQuery(request: Request, url: URL): Promise<Uint8Array | null> {
  if (request.method === 'POST' && request.headers.get('content-type') === DNS_TYPE) {
    return new Uint8Array(await request.arrayBuffer())
  }
  const encoded = url.searchParams.get('dns')
  if (request.method !== 'GET' || !encoded) return null
  try {
    return Uint8Array.from(atob(encoded.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
  } catch {
    return null
  }
}

const dnsResponse = (body: BodyInit, ttl: number) =>
  new Response(body, { headers: { 'content-type': DNS_TYPE, 'cache-control': `max-age=${ttl}` } })

const worker = {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname !== '/dns-query') return new Response('Not found', { status: 404 })

    const query = await readQuery(request, url)
    const question = query && query.length <= MAX_QUERY_BYTES ? readQuestion(query) : null
    if (!query || !question) return new Response('Bad request', { status: 400 })

    if (isBlocked(blocklist, question.name)) {
      return dnsResponse(blockedReply(query, question.end) as BodyInit, BLOCKED_TTL_SECONDS)
    }
    try {
      const upstream = await fetch(UPSTREAM, {
        method: 'POST',
        headers: { 'content-type': DNS_TYPE, accept: DNS_TYPE },
        body: query as BodyInit,
      })
      return upstream.ok ? dnsResponse(upstream.body!, 60) : new Response('Upstream error', { status: 502 })
    } catch {
      return new Response('Upstream error', { status: 502 })
    }
  },
}

export default worker
