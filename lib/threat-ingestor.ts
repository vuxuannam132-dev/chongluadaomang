// lib/threat-ingestor.ts
// Real-time Multi-Source Threat Intelligence Ingestor (30-Second Auto-Sync)
// Fetches live URLs from OpenPhish & Abuse.ch URLhaus, resolves real DNS IPv4 and batch GeoIP,
// and persists genuine extracted indicators to PostgreSQL (Neon) and in-memory cache.

import { createHash } from 'node:crypto'
import { promises as dnsPromises } from 'node:dns'
import { Prisma } from '@prisma/client'
import { mockStore, MockThreat } from './mock-store'
import { classifyThreatDomain, ThreatGroup } from './brand-taxonomy'
import prisma from './prisma'

export const THREAT_SYNC_INTERVAL_MS = 30_000
const DNS_TIMEOUT_MS = 2_500
const GEOIP_TIMEOUT_MS = 4_000
const GEOIP_BATCH_SIZE = 100
const DB_UPSERT_BATCH_SIZE = 10
const VIETNAM_COORDS = { lat: 21.0285, lng: 105.8542 }
const IPV4_REGEX = /^(?:\d{1,3}\.){3}\d{1,3}$/
const NON_ASCII_REGEX = /[^\x00-\x7F]/

export interface ResolvedHostGeo {
  ip: string
  country: string | null
  countryCode: string | null
  city: string | null
  lat: number | null
  lon: number | null
  asn: string | null
  isp: string | null
}

interface RawFeedEntry {
  indicator: string
  fullUrl: string
  tld: string
  sourceFeed: 'OPENPHISH' | 'URLHAUS'
  status: 'ACTIVE' | 'BLOCKED'
  detectedAt: string
  malwareThreat?: string
}

interface IpApiBatchItem {
  status: string
  query: string
  country?: string
  countryCode?: string
  city?: string
  lat?: number
  lon?: number
  isp?: string
  org?: string
  as?: string
}

let lastIngestedAt = 0
let lastSyncSummary = {
  openphish: 0,
  urlhaus: 0,
  userScan: 0,
}
let inFlightIngest: Promise<MockThreat[]> | null = null

export function isDatabaseConfigured(): boolean {
  const dbUrl = process.env.DATABASE_URL || ''
  return Boolean(dbUrl) && !dbUrl.includes('placeholder')
}

function stableThreatId(indicator: string): string {
  return 'feed-' + createHash('sha256').update(indicator.toLowerCase()).digest('hex').slice(0, 24)
}

function extractTld(hostname: string): string {
  if (IPV4_REGEX.test(hostname)) return '.ip'
  const parts = hostname.split('.').filter(Boolean)
  if (parts.length >= 3 && parts[parts.length - 1].length === 2 && parts[parts.length - 2].length <= 3) {
    return `.${parts[parts.length - 2]}.${parts[parts.length - 1]}`
  }
  return parts.length > 1 ? `.${parts[parts.length - 1]}` : ''
}

function isVietnamTargeted(group: ThreatGroup, label: string): boolean {
  return group === 'GAMBLING_BRAND' || group === 'IMPERSONATED_AUTHORITY' || NON_ASCII_REGEX.test(label)
}

function resolveIpv4WithTimeout(hostname: string): Promise<string | null> {
  if (IPV4_REGEX.test(hostname)) {
    return Promise.resolve(hostname)
  }
  return new Promise((resolve) => {
    let settled = false
    const finish = (ip: string | null) => {
      if (!settled) {
        settled = true
        clearTimeout(timer)
        resolve(ip)
      }
    }
    const timer = setTimeout(() => finish(null), DNS_TIMEOUT_MS)
    // Prefer OS-native lookup (works reliably across Windows/Linux resolvers & CNAME chains)
    dnsPromises
      .lookup(hostname, { family: 4 })
      .then((res) => finish(res?.address || null))
      .catch(() => {
        dnsPromises
          .resolve4(hostname)
          .then((ips) => finish(ips && ips.length > 0 ? ips[0] : null))
          .catch(() => finish(null))
      })
  })
}

async function fetchIpApiBatch(ips: string[]): Promise<Map<string, IpApiBatchItem>> {
  const ipGeoMap = new Map<string, IpApiBatchItem>()
  if (ips.length === 0) return ipGeoMap

  for (let i = 0; i < ips.length; i += GEOIP_BATCH_SIZE) {
    const chunk = ips.slice(i, i + GEOIP_BATCH_SIZE)
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), GEOIP_TIMEOUT_MS)
    try {
      // ip-api.com free tier batch endpoint supports HTTP only
      const res = await fetch(
        'http://ip-api.com/batch?fields=status,query,country,countryCode,city,lat,lon,isp,org,as',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(chunk),
          signal: controller.signal,
          cache: 'no-store',
        }
      )
      if (!res.ok) continue
      const data = (await res.json()) as IpApiBatchItem[]
      if (Array.isArray(data)) {
        for (const item of data) {
          if (item && item.status === 'success' && item.query) {
            ipGeoMap.set(item.query, item)
          }
        }
      }
    } catch {
      // Do not fabricate geolocation if ip-api is unreachable or rate-limited
    } finally {
      clearTimeout(timer)
    }
  }

  return ipGeoMap
}

/**
 * Resolves real IPv4 addresses via DNS and fetches genuine GeoIP + ASN metadata
 * using ip-api.com batch endpoint. Never fabricates IPs or locations.
 */
export async function resolveHostGeo(hosts: string[]): Promise<Map<string, ResolvedHostGeo | null>> {
  const uniqueHosts = Array.from(new Set(hosts.map((h) => h.trim().toLowerCase()).filter(Boolean)))
  const result = new Map<string, ResolvedHostGeo | null>()
  if (uniqueHosts.length === 0) return result

  // Resolve DNS in controlled parallel batches
  const hostToIp = new Map<string, string | null>()
  const dnsChunkSize = 15
  for (let i = 0; i < uniqueHosts.length; i += dnsChunkSize) {
    const slice = uniqueHosts.slice(i, i + dnsChunkSize)
    const resolved = await Promise.all(slice.map((h) => resolveIpv4WithTimeout(h)))
    slice.forEach((h, idx) => hostToIp.set(h, resolved[idx]))
  }

  const uniqueIps = Array.from(
    new Set(Array.from(hostToIp.values()).filter((ip): ip is string => Boolean(ip)))
  )
  const ipGeoMap = await fetchIpApiBatch(uniqueIps)

  for (const host of uniqueHosts) {
    const ip = hostToIp.get(host) ?? null
    if (!ip) {
      result.set(host, null)
      continue
    }
    const geo = ipGeoMap.get(ip)
    result.set(host, {
      ip,
      country: geo?.country ?? null,
      countryCode: geo?.countryCode ?? null,
      city: geo?.city ?? null,
      lat: typeof geo?.lat === 'number' ? geo.lat : null,
      lon: typeof geo?.lon === 'number' ? geo.lon : null,
      asn: geo?.as || geo?.org || null,
      isp: geo?.isp || null,
    })
  }

  return result
}

export function getThreatSyncMeta() {
  return {
    intervalSeconds: THREAT_SYNC_INTERVAL_MS / 1000,
    lastSyncedAt: lastIngestedAt ? new Date(lastIngestedAt).toISOString() : new Date().toISOString(),
    sources: lastSyncSummary,
  }
}

export function isIngestStale(): boolean {
  return Date.now() - lastIngestedAt >= THREAT_SYNC_INTERVAL_MS
}

/**
 * Checks whether a given URL or domain matches any active indicator in the live threat store.
 */
export function isKnownFeedThreat(urlOrDomain: string): MockThreat | undefined {
  const cleaned = urlOrDomain
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .split('/')[0]
    .replace(/^www\./, '')

  if (!cleaned) return undefined
  return mockStore.threats.find((t) => {
    // Kết quả do người dùng quét chưa được xác minh nên không dùng làm bằng chứng.
    if (t.sourceFeed === 'USER_SCAN') return false
    const ind = t.indicator.toLowerCase().replace(/^www\./, '')
    return ind === cleaned || cleaned.endsWith(`.${ind}`)
  })
}

async function fetchOpenPhishFeed(): Promise<RawFeedEntry[]> {
  const results: RawFeedEntry[] = []
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 5000)
  const ingestedIso = new Date().toISOString()

  try {
    const res = await fetch('https://openphish.com/feed.txt', {
      headers: {
        'User-Agent': 'DigitalShield-ThreatIntel/5.0',
        Accept: 'text/plain',
      },
      signal: controller.signal,
      cache: 'no-store',
    })

    if (!res.ok) return results
    const rawText = await res.text()
    const lines = rawText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.startsWith('http'))

    const seenHosts = new Set<string>()
    for (let i = 0; i < lines.length && results.length < 30; i++) {
      const fullUrl = lines[i]
      let hostname = ''
      try {
        hostname = new URL(fullUrl).hostname.toLowerCase()
      } catch {
        continue
      }
      if (!hostname || seenHosts.has(hostname)) continue
      seenHosts.add(hostname)

      results.push({
        indicator: hostname,
        fullUrl,
        tld: extractTld(hostname),
        sourceFeed: 'OPENPHISH',
        status: 'ACTIVE',
        detectedAt: ingestedIso,
      })
    }
  } catch (err) {
    console.warn('[ThreatIngestor] OpenPhish fetch warning:', err instanceof Error ? err.message : err)
  } finally {
    clearTimeout(timeout)
  }

  return results
}

async function fetchUrlHausFeed(): Promise<RawFeedEntry[]> {
  const results: RawFeedEntry[] = []
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 4500)

  try {
    const res = await fetch('https://urlhaus-api.abuse.ch/v1/urls/recent/limit/25/', {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
      cache: 'no-store',
    })

    if (!res.ok) return results
    const json = (await res.json()) as {
      urls?: Array<{ url: string; url_status: string; threat: string; date_added: string }>
    }
    if (!Array.isArray(json.urls)) return results

    const seen = new Set<string>()
    for (const item of json.urls) {
      if (results.length >= 20) break
      let host = item.url
      try {
        host = new URL(item.url).hostname.toLowerCase()
      } catch {
        continue
      }
      if (!host || seen.has(host)) continue
      seen.add(host)

      const parsedDate = item.date_added ? new Date(item.date_added) : new Date()
      const detectedAt = Number.isNaN(parsedDate.getTime())
        ? new Date().toISOString()
        : parsedDate.toISOString()

      results.push({
        indicator: host,
        fullUrl: item.url,
        tld: extractTld(host),
        sourceFeed: 'URLHAUS',
        status: item.url_status === 'online' ? 'ACTIVE' : 'BLOCKED',
        detectedAt,
        malwareThreat: item.threat || 'malware_download',
      })
    }
  } catch (err) {
    console.warn('[ThreatIngestor] URLhaus fetch warning:', err instanceof Error ? err.message : err)
  } finally {
    clearTimeout(timeout)
  }

  return results
}

function buildThreatFromRaw(entry: RawFeedEntry, geo: ResolvedHostGeo | null): MockThreat {
  const classification = classifyThreatDomain(entry.fullUrl)
  const serverIp = geo?.ip ?? null
  const asn = geo?.asn || geo?.isp || null
  const sourceCountry = geo?.country
    ? geo.city
      ? `${geo.country} - ${geo.city}`
      : geo.country
    : null
  const sourceCoords =
    typeof geo?.lat === 'number' && typeof geo?.lon === 'number'
      ? { lat: geo.lat, lng: geo.lon }
      : null

  const vnTarget = isVietnamTargeted(classification.group, classification.label)
  const targetProvince = vnTarget ? 'Việt Nam' : null
  const targetCoords = vnTarget ? VIETNAM_COORDS : null

  const whoisData: Record<string, unknown> = {
    'Nguồn phát hiện':
      entry.sourceFeed === 'OPENPHISH'
        ? 'OpenPhish Global Threat Feed'
        : 'Abuse.ch URLhaus Malware Feed',
    'URL đầy đủ': entry.fullUrl,
    'Phân loại vi phạm': classification.categoryDetail,
  }
  if (entry.malwareThreat) {
    whoisData['Loại mã độc'] = entry.malwareThreat
  }
  if (serverIp) {
    whoisData['Địa chỉ IP máy chủ'] = serverIp
  } else {
    whoisData['Trạng thái phân giải'] = 'Không phân giải được DNS (tên miền có thể đã bị gỡ)'
  }
  if (asn) {
    whoisData['Hạ tầng mạng (ASN)'] = asn
  }
  if (sourceCountry) {
    whoisData['Vị trí máy chủ'] = sourceCountry
  }

  const locationClause = sourceCountry ? ` tại máy chủ ${sourceCountry}` : ''
  const threatDescription =
    entry.sourceFeed === 'URLHAUS'
      ? `Abuse.ch URLhaus ghi nhận URL phát tán mã độc (${entry.malwareThreat || 'malware'}) trên tên miền ${entry.indicator}${locationClause}.`
      : `OpenPhish ghi nhận URL độc hại nhóm "${classification.categoryDetail}" (${classification.label}) trên tên miền ${entry.indicator}${locationClause}.`

  const attackType: MockThreat['attackType'] =
    entry.sourceFeed === 'URLHAUS'
      ? 'MALWARE_C2'
      : classification.group === 'GAMBLING_BRAND'
      ? 'GAMBLING'
      : classification.group === 'CLONE_PLATFORM'
      ? 'CLONE_SCAM'
      : 'PHISHING'

  return {
    id: stableThreatId(entry.indicator),
    indicator: entry.indicator,
    tld: entry.tld || null,
    targetedBrand: classification.label,
    threatGroup: classification.group,
    sourceFeed: entry.sourceFeed,
    status: entry.status,
    isEarlyWarning: true,
    screenshotUrl: null,
    whoisData,
    redirectChain: [entry.fullUrl],
    aiAnalysis: { threat: threatDescription },
    sourceCountry,
    sourceCoords,
    targetProvince,
    targetCoords,
    serverIp,
    asn,
    attackType,
    ddosRps: undefined,
    detectedAt: entry.detectedAt,
  }
}

async function upsertThreatsToDatabase(threats: MockThreat[]): Promise<void> {
  if (!isDatabaseConfigured() || threats.length === 0) return

  for (let i = 0; i < threats.length; i += DB_UPSERT_BATCH_SIZE) {
    const batch = threats.slice(i, i + DB_UPSERT_BATCH_SIZE)
    await Promise.all(
      batch.map(async (t) => {
        const whoisPayload: Record<string, unknown> = {
          ...t.whoisData,
          serverIp: t.serverIp ?? null,
          asn: t.asn ?? null,
          threatGroup: t.threatGroup ?? null,
          attackType: t.attackType ?? null,
        }
        try {
          await prisma.liveThreatEvent.upsert({
            where: { id: t.id },
            create: {
              id: t.id,
              indicator: t.indicator,
              tld: t.tld,
              targetedBrand: t.targetedBrand,
              sourceFeed: t.sourceFeed,
              status: t.status,
              screenshotUrl: t.screenshotUrl,
              whoisData: whoisPayload as Prisma.InputJsonValue,
              redirectChain: t.redirectChain as Prisma.InputJsonValue,
              aiAnalysis: (t.aiAnalysis ?? {}) as Prisma.InputJsonValue,
              sourceCountry: t.sourceCountry ?? null,
              sourceCoords: t.sourceCoords
                ? (t.sourceCoords as unknown as Prisma.InputJsonValue)
                : Prisma.JsonNull,
              targetProvince: t.targetProvince ?? null,
              targetCoords: t.targetCoords
                ? (t.targetCoords as unknown as Prisma.InputJsonValue)
                : Prisma.JsonNull,
              isEarlyWarning: t.isEarlyWarning,
              detectedAt: new Date(t.detectedAt),
            },
            update: {
              status: t.status,
              targetedBrand: t.targetedBrand,
              whoisData: whoisPayload as Prisma.InputJsonValue,
              redirectChain: t.redirectChain as Prisma.InputJsonValue,
              aiAnalysis: (t.aiAnalysis ?? {}) as Prisma.InputJsonValue,
              sourceCountry: t.sourceCountry ?? null,
              sourceCoords: t.sourceCoords
                ? (t.sourceCoords as unknown as Prisma.InputJsonValue)
                : Prisma.JsonNull,
              targetProvince: t.targetProvince ?? null,
              targetCoords: t.targetCoords
                ? (t.targetCoords as unknown as Prisma.InputJsonValue)
                : Prisma.JsonNull,
              detectedAt: new Date(t.detectedAt),
            },
          })
        } catch (err) {
          console.error(`[ThreatIngestor] Failed to upsert threat ${t.indicator}:`, err)
        }
      })
    )
  }
}

/**
 * Converts a Prisma LiveThreatEvent database row into the unified Threat shape,
 * unpacking serverIp, asn, threatGroup, and attackType persisted inside whoisData.
 */
export function dbEventToThreat(row: {
  id: string
  indicator: string
  tld: string | null
  targetedBrand: string | null
  sourceFeed: string
  status: string
  screenshotUrl: string | null
  whoisData: unknown
  redirectChain: unknown
  aiAnalysis: unknown
  sourceCountry: string | null
  sourceCoords: unknown
  targetProvince: string | null
  targetCoords: unknown
  isEarlyWarning: boolean
  detectedAt: Date | string
}): MockThreat {
  const rawWhois =
    row.whoisData && typeof row.whoisData === 'object' && !Array.isArray(row.whoisData)
      ? (row.whoisData as Record<string, unknown>)
      : {}

  const serverIp = typeof rawWhois.serverIp === 'string' ? rawWhois.serverIp : null
  const asn = typeof rawWhois.asn === 'string' ? rawWhois.asn : null
  const rawGroup = typeof rawWhois.threatGroup === 'string' ? rawWhois.threatGroup : undefined
  const rawAttack = typeof rawWhois.attackType === 'string' ? rawWhois.attackType : undefined

  const cleanWhois: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(rawWhois)) {
    if (k === 'serverIp' || k === 'asn' || k === 'threatGroup' || k === 'attackType') continue
    if (v !== null && v !== undefined && v !== '') {
      cleanWhois[k] = v
    }
  }

  const classified = classifyThreatDomain(row.indicator)
  const threatGroup =
    rawGroup === 'GAMBLING_BRAND' || rawGroup === 'CLONE_PLATFORM' || rawGroup === 'IMPERSONATED_AUTHORITY'
      ? rawGroup
      : classified.group
  const attackType =
    rawAttack === 'PHISHING' ||
    rawAttack === 'GAMBLING' ||
    rawAttack === 'MALWARE_C2' ||
    rawAttack === 'DDOS_BOTNET' ||
    rawAttack === 'CLONE_SCAM'
      ? rawAttack
      : undefined

  const parseCoords = (val: unknown): { lat: number; lng: number } | null => {
    if (
      val &&
      typeof val === 'object' &&
      'lat' in val &&
      'lng' in val &&
      typeof (val as { lat: unknown }).lat === 'number' &&
      typeof (val as { lng: unknown }).lng === 'number'
    ) {
      return { lat: (val as { lat: number }).lat, lng: (val as { lng: number }).lng }
    }
    return null
  }

  const aiObj =
    row.aiAnalysis && typeof row.aiAnalysis === 'object' && !Array.isArray(row.aiAnalysis)
      ? (row.aiAnalysis as { threat?: string; confidence?: number })
      : null

  return {
    id: row.id,
    indicator: row.indicator,
    tld: row.tld,
    targetedBrand: row.targetedBrand || classified.label,
    threatGroup,
    sourceFeed: row.sourceFeed,
    status: row.status,
    detectedAt: row.detectedAt instanceof Date ? row.detectedAt.toISOString() : String(row.detectedAt),
    isEarlyWarning: row.isEarlyWarning,
    aiAnalysis: aiObj,
    screenshotUrl: row.screenshotUrl,
    whoisData: cleanWhois,
    redirectChain: Array.isArray(row.redirectChain) ? (row.redirectChain as string[]) : [],
    sourceCountry: row.sourceCountry,
    sourceCoords: parseCoords(row.sourceCoords),
    targetProvince: row.targetProvince,
    targetCoords: parseCoords(row.targetCoords),
    serverIp,
    asn,
    attackType,
    ddosRps: undefined,
  }
}

async function performIngest(): Promise<MockThreat[]> {
  const [openPhishRaw, urlHausRaw] = await Promise.all([
    fetchOpenPhishFeed(),
    fetchUrlHausFeed(),
  ])

  // Dedupe raw feed entries before resolving DNS + GeoIP
  const dedupedRaw = new Map<string, RawFeedEntry>()
  for (const item of [...openPhishRaw, ...urlHausRaw]) {
    const key = item.indicator.toLowerCase()
    if (!dedupedRaw.has(key)) {
      dedupedRaw.set(key, item)
    }
  }

  const rawList = Array.from(dedupedRaw.values())
  const geoMap = await resolveHostGeo(rawList.map((r) => r.indicator))
  const freshThreats = rawList.map((entry) => buildThreatFromRaw(entry, geoMap.get(entry.indicator) ?? null))

  // Preserve any genuine USER_SCAN threats already in memory
  const existingUserScans = mockStore.threats.filter((t) => t.sourceFeed === 'USER_SCAN')
  const combinedMap = new Map<string, MockThreat>()
  for (const item of [...existingUserScans, ...freshThreats]) {
    const key = item.indicator.toLowerCase()
    if (!combinedMap.has(key)) {
      combinedMap.set(key, item)
    }
  }

  const combined = Array.from(combinedMap.values()).sort(
    (a, b) => new Date(b.detectedAt).getTime() - new Date(a.detectedAt).getTime()
  )

  mockStore.threats = combined
  lastIngestedAt = Date.now()
  lastSyncSummary = {
    openphish: combined.filter((t) => t.sourceFeed === 'OPENPHISH').length,
    urlhaus: combined.filter((t) => t.sourceFeed === 'URLHAUS').length,
    userScan: combined.filter((t) => t.sourceFeed === 'USER_SCAN').length,
  }

  await upsertThreatsToDatabase(combined)

  return combined
}

/**
 * Ingests live threats from OpenPhish and Abuse.ch URLhaus with real DNS + GeoIP resolution.
 * Enforces 30-second freshness cache and deduplicates concurrent callers.
 */
export async function ingestLiveThreats(force = false): Promise<MockThreat[]> {
  if (!force && !isIngestStale() && mockStore.threats.length > 0) {
    return mockStore.threats
  }
  if (inFlightIngest) {
    return inFlightIngest
  }
  inFlightIngest = performIngest().finally(() => {
    inFlightIngest = null
  })
  return inFlightIngest
}

/**
 * Ensures the first live scan runs automatically on server startup when no threat records exist yet.
 */
export async function ensureInitialIngest(): Promise<void> {
  try {
    if (isDatabaseConfigured()) {
      const count = await prisma.liveThreatEvent.count()
      if (count === 0) {
        console.log('[ThreatIngestor] Empty DB detected — running initial live threat scan...')
        await ingestLiveThreats(true)
      }
    } else if (mockStore.threats.length === 0) {
      console.log('[ThreatIngestor] Running initial live threat scan (memory mode)...')
      await ingestLiveThreats(true)
    }
  } catch (err) {
    console.error('[ThreatIngestor] Initial ingest error:', err)
  }
}

/**
 * Records a genuine DANGEROUS URL detected by a real user scan into both in-memory store and PostgreSQL.
 */
export async function recordUserScanThreat(input: {
  url: string
  brand: string | null
  group?: ThreatGroup
  summary: string
}): Promise<MockThreat | null> {
  let hostname = ''
  let normalizedUrl = input.url.trim()
  if (!/^https?:\/\//i.test(normalizedUrl)) {
    normalizedUrl = `https://${normalizedUrl}`
  }
  try {
    hostname = new URL(normalizedUrl).hostname.toLowerCase()
  } catch {
    return null
  }
  if (!hostname) return null

  const geoMap = await resolveHostGeo([hostname])
  const geo = geoMap.get(hostname) ?? null
  const classification = classifyThreatDomain(normalizedUrl)
  const threatGroup = input.group || classification.group
  const targetedBrand = input.brand || classification.label
  const serverIp = geo?.ip ?? null
  const asn = geo?.asn || geo?.isp || null
  const sourceCountry = geo?.country
    ? geo.city
      ? `${geo.country} - ${geo.city}`
      : geo.country
    : null
  const sourceCoords =
    typeof geo?.lat === 'number' && typeof geo?.lon === 'number'
      ? { lat: geo.lat, lng: geo.lon }
      : null

  const vnTarget = isVietnamTargeted(threatGroup, targetedBrand)
  const whoisData: Record<string, unknown> = {
    'Nguồn phát hiện': 'Kết quả quét thực tế từ người dùng (OmniScanner)',
    'URL đầy đủ': normalizedUrl,
    'Phân loại vi phạm': classification.categoryDetail,
  }
  if (serverIp) {
    whoisData['Địa chỉ IP máy chủ'] = serverIp
  } else {
    whoisData['Trạng thái phân giải'] = 'Không phân giải được DNS (tên miền có thể đã bị gỡ)'
  }
  if (asn) whoisData['Hạ tầng mạng (ASN)'] = asn
  if (sourceCountry) whoisData['Vị trí máy chủ'] = sourceCountry

  const threat: MockThreat = {
    id: stableThreatId(hostname),
    indicator: hostname,
    tld: extractTld(hostname) || null,
    targetedBrand,
    threatGroup,
    sourceFeed: 'USER_SCAN',
    status: 'ACTIVE',
    detectedAt: new Date().toISOString(),
    isEarlyWarning: true,
    aiAnalysis: { threat: input.summary },
    screenshotUrl: null,
    whoisData,
    redirectChain: [normalizedUrl],
    sourceCountry,
    sourceCoords,
    targetProvince: vnTarget ? 'Việt Nam' : null,
    targetCoords: vnTarget ? VIETNAM_COORDS : null,
    serverIp,
    asn,
    attackType:
      threatGroup === 'GAMBLING_BRAND'
        ? 'GAMBLING'
        : threatGroup === 'CLONE_PLATFORM'
        ? 'CLONE_SCAM'
        : 'PHISHING',
    ddosRps: undefined,
  }

  mockStore.threats = [
    threat,
    ...mockStore.threats.filter((t) => t.indicator.toLowerCase() !== hostname),
  ]
  lastSyncSummary = {
    ...lastSyncSummary,
    userScan: mockStore.threats.filter((t) => t.sourceFeed === 'USER_SCAN').length,
  }

  await upsertThreatsToDatabase([threat])
  return threat
}
