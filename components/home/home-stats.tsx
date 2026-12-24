'use client'

import React, { useEffect, useState } from 'react'

interface Kpi { today: number; thisWeek: number; allTime: number }

const LABELS: Array<{ key: keyof Kpi; label: string }> = [
  { key: 'allTime', label: 'địa chỉ độc hại đang theo dõi' },
  { key: 'thisWeek', label: 'ghi nhận trong 7 ngày' },
  { key: 'today', label: 'ghi nhận trong 24 giờ' },
]

/** Số liệu thật từ kho đe dọa; lỗi tải thì ẩn cả khối, không hiện số giả. */
export function HomeStats() {
  const [kpi, setKpi] = useState<Kpi | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/threats/live?limit=1', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { kpi?: Kpi } | null) => data?.kpi && setKpi(data.kpi))
      .catch(() => {})
    return () => controller.abort()
  }, [])

  if (!kpi || !kpi.allTime) return null

  return (
    <dl className="grid grid-cols-3 gap-2 sm:gap-4">
      {LABELS.map(({ key, label }) => (
        <div key={key} className="flex flex-col rounded-3xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 sm:p-5 text-center">
          <dt className="order-2 text-[11px] sm:text-sm font-bold text-[var(--text-secondary)]">{label}</dt>
          <dd className="order-1 font-mono text-2xl sm:text-4xl font-black text-[var(--text-primary)]">{kpi[key].toLocaleString('vi-VN')}</dd>
        </div>
      ))}
    </dl>
  )
}
