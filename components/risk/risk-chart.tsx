'use client'

import { cn } from '@/lib/utils'
import type { RiskGroup, RiskGroupKey } from '@/lib/risk'

const BAR_COLORS: Record<RiskGroupKey, string> = {
  GAMBLING_BRAND: 'bg-[#DC2626] dark:bg-[#E5484D]',
  CLONE_PLATFORM: 'bg-[#7C3AED] dark:bg-[#8B5CF6]',
  IMPERSONATED_AUTHORITY: 'bg-[#D97706] dark:bg-[#C27803]',
}

const percent = (share: number) => `${(share * 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%`

/** Một biểu đồ thanh ngang: thanh tỷ trọng ở trên, chi tiết từng nhóm bên dưới, chung một thang đo. */
export function RiskChart({ groups, active, onSelect }: {
  groups: RiskGroup[]
  active: RiskGroupKey | 'ALL'
  onSelect: (key: RiskGroupKey | 'ALL') => void
}) {
  const max = Math.max(1, ...groups.flatMap((g) => g.rows.map((r) => r.count)))
  const total = groups.reduce((sum, g) => sum + g.total, 0)

  return (
    <figure className="rounded-2xl border border-border bg-card shadow-sm p-4 sm:p-6 space-y-5">
      <figcaption className="space-y-1">
        <h3 className="text-base sm:text-lg font-extrabold text-foreground">Tên miền rủi ro đang ghi nhận: {total.toLocaleString('vi-VN')}</h3>
        <p className="text-xs text-muted-foreground">Bấm vào một nhóm để lọc danh sách bên dưới.</p>
      </figcaption>

      <div className="flex h-4 w-full gap-0.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
        {groups.filter((g) => g.total > 0).map((g) => (
          <div key={g.key} className={cn('h-full transition-all duration-700', BAR_COLORS[g.key])} style={{ flexGrow: g.total, flexBasis: 0, minWidth: 6 }} title={`${g.title}: ${g.total}`} />
        ))}
      </div>

      <div className="space-y-5">
        {groups.map((group) => (
          <section key={group.key} className={cn('space-y-2 transition-opacity', active !== 'ALL' && active !== group.key && 'opacity-50')}>
            <button type="button" aria-pressed={active === group.key} onClick={() => onSelect(active === group.key ? 'ALL' : group.key)}
              className="flex w-full items-center gap-2 border-b border-border pb-1.5 text-left cursor-pointer">
              <span className={cn('h-3 w-3 shrink-0 rounded-sm', BAR_COLORS[group.key])} />
              <span className="text-sm font-bold text-foreground">{group.title}</span>
              <span className="ml-auto text-xs font-semibold tabular-nums text-muted-foreground">
                {group.total.toLocaleString('vi-VN')} · {percent(group.share)}
              </span>
            </button>
            {group.rows.length === 0 ? (
              <p className="text-xs text-muted-foreground">Chưa có bản ghi.</p>
            ) : (
              <ul className="space-y-1.5">
                {group.rows.map((row) => (
                  <li key={row.label} title={`${row.label}: ${row.count} tên miền`}
                    className="grid grid-cols-[minmax(0,9.5rem)_minmax(0,1fr)_2.5rem] sm:grid-cols-[minmax(0,17rem)_minmax(0,1fr)_3rem] items-center gap-2 rounded-md hover:bg-muted/50">
                    <span className={cn('truncate text-xs', row.muted ? 'text-muted-foreground' : 'font-semibold text-foreground')}>{row.label}</span>
                    <span className="h-2.5">
                      <span className={cn('block h-full rounded-r transition-all duration-700', BAR_COLORS[group.key], row.muted && 'opacity-50')}
                        style={{ width: `${(row.count / max) * 100}%`, minWidth: 4 }} />
                    </span>
                    <span className="text-right text-xs font-bold tabular-nums text-foreground">{row.count}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </figure>
  )
}
