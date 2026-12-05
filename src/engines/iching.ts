/**
 * Kinh Dịch — gieo ba đồng xu.
 * Quy ước: mặt "ngửa" (chữ) = 3, mặt "sấp" = 2. Tổng ba xu: 6 = Lão âm (động), 7 = Thiếu dương (tĩnh),
 * 8 = Thiếu âm (tĩnh), 9 = Lão dương (động). Hào xếp từ dưới lên trên (hào 1 → hào 6).
 * Quẻ biến: chỉ đổi các hào động (6 → dương, 9 → âm).
 * Đánh số theo thứ tự Văn Vương (King Wen).
 */

export const ICHING_METHOD = {
  id: 'three-coins',
  version: '1.0',
  label: 'Gieo ba đồng xu, thứ tự quẻ Văn Vương',
  source: 'Quy ước ba đồng xu phổ biến (ngửa = 3, sấp = 2). Ngẫu nhiên: crypto.getRandomValues của trình duyệt.',
}

export type LineValue = 6 | 7 | 8 | 9
export type Coin = 2 | 3

/** Bát quái, bit theo thứ tự hào dưới → trên (1 = dương). */
export const TRIGRAMS = [
  { key: 'can', name: 'Càn', image: 'Thiên', nature: 'Trời', bits: [1, 1, 1] },
  { key: 'doai', name: 'Đoài', image: 'Trạch', nature: 'Đầm', bits: [1, 1, 0] },
  { key: 'ly', name: 'Ly', image: 'Hỏa', nature: 'Lửa', bits: [1, 0, 1] },
  { key: 'chan', name: 'Chấn', image: 'Lôi', nature: 'Sấm', bits: [1, 0, 0] },
  { key: 'ton', name: 'Tốn', image: 'Phong', nature: 'Gió', bits: [0, 1, 1] },
  { key: 'kham', name: 'Khảm', image: 'Thủy', nature: 'Nước', bits: [0, 1, 0] },
  { key: 'can2', name: 'Cấn', image: 'Sơn', nature: 'Núi', bits: [0, 0, 1] },
  { key: 'khon', name: 'Khôn', image: 'Địa', nature: 'Đất', bits: [0, 0, 0] },
] as const

const T_ORDER = ['can', 'chan', 'kham', 'can2', 'khon', 'ton', 'ly', 'doai'] as const
/** Bảng Văn Vương: hàng = quẻ trên (ngoại), cột = quẻ dưới (nội), cùng thứ tự T_ORDER. */
const KING_WEN: number[][] = [
  [1, 25, 6, 33, 12, 44, 13, 10],
  [34, 51, 40, 62, 16, 32, 55, 54],
  [5, 3, 29, 39, 8, 48, 63, 60],
  [26, 27, 4, 52, 23, 18, 22, 41],
  [11, 24, 7, 15, 2, 46, 36, 19],
  [9, 42, 59, 53, 20, 57, 37, 61],
  [14, 21, 64, 56, 35, 50, 30, 38],
  [43, 17, 47, 31, 45, 28, 49, 58],
]

export const trigramByBits = (b: number[]) => TRIGRAMS.find((t) => t.bits.every((x, i) => x === b[i]))!

/** lines: 6 phần tử, dưới → trên, 1 = dương */
export function hexagramNumber(lines: number[]): number {
  const lower = trigramByBits(lines.slice(0, 3))
  const upper = trigramByBits(lines.slice(3, 6))
  return KING_WEN[T_ORDER.indexOf(upper.key)][T_ORDER.indexOf(lower.key)]
}

export function linesOfHexagram(n: number): number[] {
  for (let u = 0; u < 8; u++)
    for (let l = 0; l < 8; l++)
      if (KING_WEN[u][l] === n) {
        const up = TRIGRAMS.find((t) => t.key === T_ORDER[u])!
        const lo = TRIGRAMS.find((t) => t.key === T_ORDER[l])!
        return [...lo.bits, ...up.bits]
      }
  throw new Error('Số quẻ không hợp lệ')
}

export function trigramsOf(n: number) {
  const lines = linesOfHexagram(n)
  return { lower: trigramByBits(lines.slice(0, 3)), upper: trigramByBits(lines.slice(3, 6)) }
}

export const lineFromCoins = (c: Coin[]): LineValue => (c[0] + c[1] + c[2]) as LineValue
export const isYangLine = (v: LineValue) => v === 7 || v === 9
export const isMoving = (v: LineValue) => v === 6 || v === 9

export function castResult(values: LineValue[]) {
  const primaryLines = values.map((v) => (isYangLine(v) ? 1 : 0))
  const moving = values.map((v, i) => (isMoving(v) ? i + 1 : 0)).filter(Boolean)
  const resultLines = values.map((v) => (v === 6 ? 1 : v === 9 ? 0 : isYangLine(v) ? 1 : 0))
  const primary = hexagramNumber(primaryLines)
  const resulting = moving.length ? hexagramNumber(resultLines) : null
  return { primary, resulting, moving, primaryLines, resultLines }
}

/** Gieo 3 xu bằng crypto.getRandomValues (rejection-free vì chỉ cần 1 bit/xu). */
export function tossCoins(): Coin[] {
  const buf = new Uint8Array(3)
  crypto.getRandomValues(buf)
  return Array.from(buf, (b) => ((b & 1) === 1 ? 3 : 2)) as Coin[]
}
