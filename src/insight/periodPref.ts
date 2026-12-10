/** Kỳ đang chọn (Ngày/Tuần/Tháng) dùng chung cho Hôm nay và Vận trình: URL là nguồn chính, nhớ lựa chọn gần nhất trong phiên. */
import type { Insight, InsightTheme, Period } from './types'

const PERIOD_KEY = 'kimkim.period'
export const PERIODS: { id: Period; label: string }[] = [
  { id: 'day', label: 'Ngày' },
  { id: 'week', label: 'Tuần' },
  { id: 'month', label: 'Tháng' },
]
const isPeriod = (v: unknown): v is Period => v === 'day' || v === 'week' || v === 'month'
export function readPeriod(params: URLSearchParams): Period {
  const q = params.get('ky')
  if (isPeriod(q)) return q
  try {
    const s = sessionStorage.getItem(PERIOD_KEY)
    if (isPeriod(s)) return s
  } catch { /* không có sessionStorage */ }
  return 'day'
}
export function rememberPeriod(p: Period) {
  try { sessionStorage.setItem(PERIOD_KEY, p) } catch { /* bỏ qua */ }
}


/** Căn cứ ứng với một lĩnh vực. */
export function themeBasis(insight: Insight, t: InsightTheme) {
  const ids = new Set(t.basisIds)
  return insight.basis.filter((b) => ids.has(b.id))
}
