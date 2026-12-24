/** Chuẩn bị số liệu cho biểu đồ cảnh báo rủi ro. */
export interface DistributionItem { brand: string; count: number }
export type RiskGroupKey = 'GAMBLING_BRAND' | 'CLONE_PLATFORM' | 'IMPERSONATED_AUTHORITY'

export interface RiskRow { label: string; count: number; muted: boolean }
export interface RiskGroup { key: RiskGroupKey; title: string; total: number; share: number; rows: RiskRow[] }

export const RISK_GROUP_TITLES: Record<RiskGroupKey, string> = {
  GAMBLING_BRAND: 'Cờ bạc trái phép',
  CLONE_PLATFORM: 'Sao chép giao diện nền tảng',
  IMPERSONATED_AUTHORITY: 'Mạo danh cơ quan, tổ chức',
}

const MAX_ROWS = 6
const UNKNOWN = 'Chưa xác định thương hiệu'

/** Nhãn mặc định của bộ phân loại không phải tên thương hiệu thật. */
export function readableBrand(brand: string): { label: string; muted: boolean } {
  if (brand === 'Web Giả Mạo Giao Diện Quốc Tế' || brand === 'Chưa xác định') return { label: UNKNOWN, muted: true }
  const hosted = brand.match(/^Web Clone trên (.+)$/)
  if (hosted) return { label: `Chưa rõ, đặt trên .${hosted[1].toLowerCase()}`, muted: true }
  return { label: brand, muted: false }
}

export function buildRiskGroups(
  distributions: Record<RiskGroupKey, DistributionItem[]>,
  totals: Record<RiskGroupKey, number>
): RiskGroup[] {
  const grand = Object.values(totals).reduce((sum, n) => sum + n, 0)
  return (Object.keys(RISK_GROUP_TITLES) as RiskGroupKey[]).map((key) => {
    const rows = distributions[key]
      .map((item) => ({ ...readableBrand(item.brand), count: item.count }))
      // Thương hiệu nhận ra được xếp trước, phần chưa rõ xếp sau.
      .sort((a, b) => Number(a.muted) - Number(b.muted) || b.count - a.count)
      .slice(0, MAX_ROWS)
    const rest = totals[key] - rows.reduce((sum, row) => sum + row.count, 0)
    if (rest > 0) rows.push({ label: 'Còn lại', count: rest, muted: true })
    return { key, title: RISK_GROUP_TITLES[key], total: totals[key], share: grand ? totals[key] / grand : 0, rows }
  })
}
