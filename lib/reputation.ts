/** Đối chiếu tên miền với danh sách chặn cộng đồng (hostsVN, HaGeZi), giữ trong bộ nhớ máy chủ. */
import { NEVER_BLOCK, SOURCES, parseDomainList } from '@/extension/lists.js'
import type { ListingHit } from './domain-analyzer'

const CACHE_MS = 12 * 60 * 60 * 1000
const RETRY_MS = 5 * 60 * 1000
const FETCH_TIMEOUT_MS = 6000

export interface LoadedList { name: string; category: 'gambling' | 'scam'; domains: Set<string> }

let cache: { lists: LoadedList[]; expires: number } | null = null
let loading: Promise<LoadedList[]> | null = null

export function findListing(lists: ReadonlyArray<LoadedList>, host: string): ListingHit | null {
  const labels = host.toLowerCase().split('.')
  for (let i = 0; i < labels.length - 1; i++) {
    const candidate = labels.slice(i).join('.')
    if (NEVER_BLOCK.includes(candidate)) return null
    const hit = lists.find((list) => list.domains.has(candidate))
    if (hit) return { source: hit.name, category: hit.category }
  }
  return null
}

async function download(): Promise<LoadedList[]> {
  const results = await Promise.allSettled(
    SOURCES.map(async (source) => {
      const res = await fetch(source.url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS), cache: 'no-store' })
      if (!res.ok) throw new Error(`${source.name}: HTTP ${res.status}`)
      return {
        name: source.name,
        category: source.category as LoadedList['category'],
        domains: new Set<string>(parseDomainList(await res.text())),
      }
    })
  )
  const lists = results.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []))
  const failed = results.length - lists.length
  if (failed) console.warn(`[Reputation] ${failed} nguồn danh sách không tải được`)
  // Thiếu nguồn thì thử lại sớm.
  cache = { lists, expires: Date.now() + (failed ? RETRY_MS : CACHE_MS) }
  return lists
}

export async function loadBlocklists(): Promise<LoadedList[]> {
  if (cache && cache.expires > Date.now()) return cache.lists
  loading ??= download().finally(() => {
    loading = null
  })
  return loading
}
