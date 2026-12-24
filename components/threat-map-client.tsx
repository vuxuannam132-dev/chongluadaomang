'use client'

import { useEffect, useState, useCallback } from 'react'
import { RefreshCw, Shield, AlertTriangle, TrendingUp, Globe, Eye, Copy, Check, Radio } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { DomainDrawer } from './domain-drawer'
import { RiskChart } from './risk/risk-chart'
import { SandboxNotice, isNoticeHidden } from './risk/sandbox-notice'
import { buildRiskGroups, readableBrand, type DistributionItem, type RiskGroupKey } from '@/lib/risk'

interface KPI {
  today: number
  thisWeek: number
  thisMonth: number
  allTime: number
}

interface ThreatEvent {
  id: string
  indicator: string
  serverIp?: string | null
  threatGroup?: RiskGroupKey
  tld: string | null
  targetedBrand: string | null
  sourceFeed: string
  status: string
  detectedAt: string
  isEarlyWarning: boolean
  aiAnalysis: { threat?: string; confidence?: number } | null
  screenshotUrl: string | null
  whoisData: Record<string, unknown>
}

interface ApiResponse {
  threats: ThreatEvent[]
  kpi: KPI
  gamblingDistribution: DistributionItem[]
  cloneDistribution: DistributionItem[]
  impersonatedDistribution: DistributionItem[]
  categoryTotals: {
    gambling: number
    clone: number
    impersonated: number
  }
  syncMeta?: {
    intervalSeconds: number
    lastSyncedAt: string
    sources: {
      openphish: number
      urlhaus: number
      userScan: number
    }
  }
}

type GroupFilter = 'ALL' | RiskGroupKey

const AUTO_SYNC_SECONDS = 30

function KPICard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string
  value: number
  icon: React.ComponentType<{ className?: string; strokeWidth?: number; style?: React.CSSProperties }>
  color: string
}) {
  return (
    <div className="card-consumer-hover p-4 sm:p-5 rounded-xl border border-border bg-card shadow-sm space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{label}</span>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-muted/60">
          <Icon className="h-4 w-4" style={{ color }} strokeWidth={2} />
        </div>
      </div>
      <p className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-foreground">
        {value.toLocaleString('vi-VN')}
      </p>
    </div>
  )
}

export function ThreatMapClient() {
  const [data, setData] = useState<ApiResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [groupFilter, setGroupFilter] = useState<GroupFilter>('ALL')
  const [selectedThreat, setSelectedThreat] = useState<ThreatEvent | null>(null)
  const [pending, setPending] = useState<ThreatEvent | null>(null)
  const [copied, setCopied] = useState<string | null>(null)
  const [countdown, setCountdown] = useState<number>(AUTO_SYNC_SECONDS)

  const loadThreats = useCallback(async (group: GroupFilter, forceRefresh = false) => {
    if (forceRefresh) setSyncing(true)
    try {
      const params = new URLSearchParams({ limit: '50' })
      if (group !== 'ALL') params.set('group', group)
      if (forceRefresh) params.set('refresh', 'true')
      const res = await fetch(`/api/threats/live?${params.toString()}`, { cache: 'no-store' })
      if (res.ok) {
        const json = (await res.json()) as ApiResponse
        setData(json)
      }
    } finally {
      setLoading(false)
      setSyncing(false)
    }
  }, [])

  // Initial load & filter updates
  useEffect(() => {
    let ignore = false
    const run = async () => {
      try {
        const params = new URLSearchParams({ limit: '50' })
        if (groupFilter !== 'ALL') params.set('group', groupFilter)
        const res = await fetch(`/api/threats/live?${params.toString()}`, { cache: 'no-store' })
        if (res.ok && !ignore) {
          const json = (await res.json()) as ApiResponse
          setData(json)
        }
      } finally {
        if (!ignore) setLoading(false)
      }
    }
    void run()
    return () => {
      ignore = true
    }
  }, [groupFilter])

  // Tự làm mới số liệu mỗi 30 giây
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.hidden) return
      setCountdown((prev) => {
        if (prev <= 1) {
          // Máy chủ tự đồng bộ nguồn khi dữ liệu cũ; chỉ nút "Quét ngay" mới ép tải lại.
          void loadThreats(groupFilter)
          return AUTO_SYNC_SECONDS
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [groupFilter, loadThreats])

  const copyBlocklist = async (format: string) => {
    const res = await fetch(`/api/blocklist/${format}`)
    const text = await res.text()
    await navigator.clipboard.writeText(text)
    setCopied(format)
    setTimeout(() => setCopied(null), 2000)
  }

  const openDetail = (threat: ThreatEvent) => (isNoticeHidden() ? setSelectedThreat(threat) : setPending(threat))

  const riskGroups = buildRiskGroups(
    {
      GAMBLING_BRAND: data?.gamblingDistribution ?? [],
      CLONE_PLATFORM: data?.cloneDistribution ?? [],
      IMPERSONATED_AUTHORITY: data?.impersonatedDistribution ?? [],
    },
    {
      GAMBLING_BRAND: data?.categoryTotals?.gambling ?? 0,
      CLONE_PLATFORM: data?.categoryTotals?.clone ?? 0,
      IMPERSONATED_AUTHORITY: data?.categoryTotals?.impersonated ?? 0,
    }
  )

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-7 w-7 animate-spin text-primary" strokeWidth={2} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Live 30-Second Multi-Feed Sync Banner */}
      <div className="p-3.5 sm:px-5 rounded-2xl border border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-950/25 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
          </span>
          <span className="text-xs sm:text-sm font-bold text-foreground flex items-center gap-1.5">
            <Radio className="h-4 w-4 text-emerald-600" />
            Quét dữ liệu trực tiếp tất cả nguồn mỗi 30 giây:
          </span>
          <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-card border border-border text-foreground font-semibold">
            OpenPhish: {data?.syncMeta?.sources.openphish ?? 0}
          </span>
          <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-card border border-border text-foreground font-semibold">
            URLhaus: {data?.syncMeta?.sources.urlhaus ?? 0}
          </span>
          <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-card border border-border text-foreground font-semibold">
            Quét người dùng: {data?.syncMeta?.sources.userScan ?? 0}
          </span>
        </div>

        <div className="flex items-center gap-2.5 self-end md:self-auto">
          <span className="text-xs font-mono font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-100/80 dark:bg-emerald-900/50 px-3 py-1 rounded-full">
            {syncing ? 'Đang quét nguồn mới...' : `Làm mới tự động sau: ${countdown}s`}
          </span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={syncing}
            onClick={() => {
              setCountdown(AUTO_SYNC_SECONDS)
              void loadThreats(groupFilter, true)
            }}
            className="h-8 text-xs font-bold gap-1.5 rounded-xl"
          >
            <RefreshCw className={cn('h-3.5 w-3.5', syncing && 'animate-spin')} />
            <span>Quét ngay</span>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      {data?.kpi && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <KPICard label="Ghi nhận hôm nay" value={data.kpi.today} icon={TrendingUp} color="#DC2626" />
          <KPICard label="7 ngày qua" value={data.kpi.thisWeek} icon={Shield} color="#059669" />
          <KPICard label="30 ngày qua" value={data.kpi.thisMonth} icon={AlertTriangle} color="#D97706" />
          <KPICard label="Tổng đã ghi nhận" value={data.kpi.allTime} icon={Globe} color="#7C3AED" />
        </div>
      )}

      <RiskChart groups={riskGroups} active={groupFilter} onSelect={setGroupFilter} />

      {/* Live IOC Table */}
      <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between flex-wrap gap-2 bg-muted/20">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-bold text-foreground">Tên miền đe dọa mới nhất</h3>
            <div className="flex items-center gap-1 flex-wrap">
              {[
                { key: 'ALL' as const, label: 'Tất cả' },
                { key: 'GAMBLING_BRAND' as const, label: 'Cờ bạc vi phạm PL' },
                { key: 'CLONE_PLATFORM' as const, label: 'Clone web' },
                { key: 'IMPERSONATED_AUTHORITY' as const, label: 'Giả mạo cơ quan/NH' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setGroupFilter(tab.key)}
                  className={cn(
                    'px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors border',
                    groupFilter === tab.key
                      ? 'bg-[#DC2626] text-white border-[#DC2626]'
                      : 'bg-card text-muted-foreground border-border hover:text-foreground'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Button variant="outline" size="sm" className="h-8 text-xs rounded-lg" onClick={() => copyBlocklist('adguard')}>
              {copied === 'adguard' ? (
                <Check className="h-3.5 w-3.5 mr-1 text-emerald-600" strokeWidth={2} />
              ) : (
                <Copy className="h-3.5 w-3.5 mr-1 text-muted-foreground" strokeWidth={2} />
              )}
              AdGuard DNS
            </Button>
            <Button variant="outline" size="sm" className="h-8 text-xs rounded-lg" onClick={() => copyBlocklist('hosts')}>
              {copied === 'hosts' ? (
                <Check className="h-3.5 w-3.5 mr-1 text-emerald-600" strokeWidth={2} />
              ) : (
                <Copy className="h-3.5 w-3.5 mr-1 text-muted-foreground" strokeWidth={2} />
              )}
              Hosts File
            </Button>
          </div>
        </div>

        <div className="max-h-[26rem] overflow-auto overscroll-contain" tabIndex={0} role="region" aria-label="Danh sách tên miền đe dọa">
          <table className="w-full text-xs">
            <thead className="sticky top-0 z-10 border-b border-border bg-muted">
              <tr>
                {['Tên miền', 'Phân loại', 'Đối tượng', 'IP máy chủ', 'Nguồn', 'Thao tác'].map((h, i) => (
                  <th key={h} className={cn('px-4 py-2.5 text-left font-semibold text-muted-foreground uppercase tracking-wider whitespace-nowrap text-[11px]', i > 0 && i < 5 && 'hidden md:table-cell')}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(data?.threats || []).map((threat) => {
                const isGambling = threat.threatGroup === 'GAMBLING_BRAND'
                const isClone = threat.threatGroup === 'CLONE_PLATFORM'
                return (
                  <tr key={threat.id} className="hover:bg-muted/40 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="inline-block w-2 h-2 rounded-full bg-red-600 shrink-0" />
                        <code className="font-mono text-xs font-semibold text-red-600 dark:text-red-400 break-all">
                          {threat.indicator}
                        </code>
                      </div>
                    </td>
                    <td className="hidden md:table-cell px-4 py-3 whitespace-nowrap">
                      <span
                        className={cn(
                          'inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border',
                          isGambling
                            ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-900'
                            : isClone
                            ? 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-900'
                            : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900'
                        )}
                      >
                        {isGambling
                          ? 'Cờ bạc vi phạm PL'
                          : isClone
                          ? 'Clone web chính thống'
                          : 'Giả mạo cơ quan / NH'}
                      </span>
                    </td>
                    <td className="hidden md:table-cell px-4 py-3 text-xs font-semibold text-foreground whitespace-nowrap">
                      {threat.targetedBrand ? readableBrand(threat.targetedBrand).label : '—'}
                    </td>
                    <td className="hidden md:table-cell px-4 py-3 whitespace-nowrap font-mono text-[11px] text-muted-foreground">
                      {threat.serverIp || '—'}
                    </td>
                    <td className="hidden md:table-cell px-4 py-3 whitespace-nowrap">
                      <span
                        className={cn(
                          'font-mono text-[10px] px-2 py-0.5 rounded border font-bold',
                          threat.sourceFeed === 'OPENPHISH'
                            ? 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800'
                            : threat.sourceFeed === 'URLHAUS'
                            ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800'
                            : 'bg-muted/60 text-muted-foreground border-border'
                        )}
                      >
                        {threat.sourceFeed}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 px-2.5 text-xs text-primary hover:text-primary hover:bg-primary/10 rounded-lg border-primary/20"
                        onClick={() => openDetail(threat)}
                      >
                        <Eye className="h-3 w-3 mr-1" strokeWidth={2} />
                        Xem chi tiết
                      </Button>
                    </td>
                  </tr>
                )
              })}
              {(!data?.threats || data.threats.length === 0) && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-sm text-muted-foreground">
                    Không có bản ghi nào trong nhóm lọc hiện tại
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {pending && (
        <SandboxNotice
          onClose={() => setPending(null)}
          onAccept={() => {
            setSelectedThreat(pending)
            setPending(null)
          }}
        />
      )}

      {/* Domain Forensics Drawer */}
      {selectedThreat && (
        <DomainDrawer
          threatId={selectedThreat.id}
          indicator={selectedThreat.indicator}
          onClose={() => setSelectedThreat(null)}
        />
      )}
    </div>
  )
}
