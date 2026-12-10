/**
 * Lời tiên sinh & Vận trình — kiểu dữ liệu.
 * Theo brief §8: dữ liệu chuẩn hoá → engine → facts có ID → nội dung biên tập → (AI diễn giải, tuỳ chọn) → hiển thị.
 * Ở phiên bản này KHÔNG có AI trong đường tạo thông điệp: mọi câu chữ đến từ nội dung biên tập gắn với quy tắc.
 */

export type Period = 'day' | 'week' | 'month'

export type InsightStatus = 'ready' | 'limited' | 'unavailable' | 'demo'

export interface YMD {
  y: number
  m: number
  d: number
}

export interface BasisFact {
  /** ID ổn định của sự kiện tính toán, ví dụ `bazi.day.tengod` */
  id: string
  /** hệ: 'bazi' (Bát Tự lưu nhật/lưu nguyệt), 'almanac' (lịch cổ — chung, không cá nhân) */
  system: 'bazi' | 'almanac'
  /** câu mô tả sự kiện, đọc được */
  fact: string
  /** ID nội dung/quy tắc đã dùng */
  ruleId?: string
}

export interface InsightTheme {
  key: 'work' | 'relation' | 'money' | 'rhythm'
  label: string
  summary: string
  basisIds: string[]
}

export interface Highlight {
  date: YMD
  label: string
  note: string
  tone: 'good' | 'care' | 'neutral'
  basisIds: string[]
}

export interface Insight {
  id: string
  /** Ứng dụng chưa có tài khoản: mọi dữ liệu ở trên thiết bị, userId cố định 'local-device'. */
  userId: string
  profileId: string
  profileRevision: number
  period: Period
  localStart: string
  localEndExclusive: string
  timeZone: string
  inputHash: string
  engineVersion: string
  rulesetVersion: string
  knowledgeVersion: string
  promptVersion: string
  status: InsightStatus
  title: string
  message: string
  do: string[]
  avoid: string[]
  reflect: string
  themes: InsightTheme[]
  highlights: Highlight[]
  /** thời điểm (giờ hoàng đạo) — chỉ có ở kỳ ngày, là quy tắc lịch chung */
  timing?: { label: string; note: string; basisIds: string[] }
  basis: BasisFact[]
  limitations: string[]
  generatedAt: string
}
