/** Can Chi, Ngũ hành và các quan hệ truyền thống (bảng tra cứu chuẩn, không phụ thuộc trường phái). */

export const STEMS = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'] as const
export const BRANCHES = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'] as const
export const BRANCH_ANIMALS = ['Chuột', 'Trâu', 'Hổ', 'Mèo', 'Rồng', 'Rắn', 'Ngựa', 'Dê', 'Khỉ', 'Gà', 'Chó', 'Lợn'] as const

export type Element = 'Mộc' | 'Hỏa' | 'Thổ' | 'Kim' | 'Thủy'
export const ELEMENTS: Element[] = ['Mộc', 'Hỏa', 'Thổ', 'Kim', 'Thủy']

export const STEM_ELEMENT: Element[] = ['Mộc', 'Mộc', 'Hỏa', 'Hỏa', 'Thổ', 'Thổ', 'Kim', 'Kim', 'Thủy', 'Thủy']
export const BRANCH_ELEMENT: Element[] = ['Thủy', 'Thổ', 'Mộc', 'Mộc', 'Thổ', 'Hỏa', 'Hỏa', 'Thổ', 'Kim', 'Kim', 'Thổ', 'Thủy']
/** Dương = chỉ số chẵn */
export const isYang = (i: number) => i % 2 === 0

/** Tàng can (can ẩn trong chi), chính khí đứng đầu. Bảng Tử Bình phổ biến. */
export const HIDDEN_STEMS: number[][] = [
  [9], // Tý: Quý
  [5, 9, 7], // Sửu: Kỷ Quý Tân
  [0, 2, 4], // Dần: Giáp Bính Mậu
  [1], // Mão: Ất
  [4, 1, 9], // Thìn: Mậu Ất Quý
  [2, 4, 6], // Tỵ: Bính Mậu Canh
  [3, 5], // Ngọ: Đinh Kỷ
  [5, 3, 1], // Mùi: Kỷ Đinh Ất
  [6, 8, 4], // Thân: Canh Nhâm Mậu
  [7], // Dậu: Tân
  [4, 7, 3], // Tuất: Mậu Tân Đinh
  [8, 0], // Hợi: Nhâm Giáp
]

export const ganzhiName = (stem: number, branch: number) => `${STEMS[stem]} ${BRANCHES[branch]}`
export const mod = (n: number, m: number) => ((n % m) + m) % m

/** Can Chi năm (theo năm âm lịch hoặc năm tính từ Lập Xuân). */
export const yearStem = (y: number) => mod(y - 4, 10)
export const yearBranch = (y: number) => mod(y - 4, 12)
/** Can Chi ngày từ số ngày Julius. 1/1/2000 = Mậu Ngọ. */
export const dayStem = (jd: number) => mod(jd + 9, 10)
export const dayBranch = (jd: number) => mod(jd + 1, 12)
/** Can tháng Dần theo can năm (ngũ hổ độn). */
export const firstMonthStem = (yStem: number) => mod((yStem % 5) * 2 + 2, 10)
/** Can giờ Tý theo can ngày (ngũ thử độn). */
export const ziHourStem = (dStem: number) => mod((dStem % 5) * 2, 10)
/** Chỉ số Lục thập hoa giáp 0..59 từ can & chi (cùng tính âm dương). */
export const sexagenaryIndex = (stem: number, branch: number) => {
  for (let i = 0; i < 60; i++) if (i % 10 === stem && i % 12 === branch) return i
  return -1
}

/** Nạp âm 30 cặp theo Lục thập hoa giáp. */
const NAP_AM: [string, Element][] = [
  ['Hải Trung Kim', 'Kim'], ['Lư Trung Hỏa', 'Hỏa'], ['Đại Lâm Mộc', 'Mộc'], ['Lộ Bàng Thổ', 'Thổ'], ['Kiếm Phong Kim', 'Kim'],
  ['Sơn Đầu Hỏa', 'Hỏa'], ['Giản Hạ Thủy', 'Thủy'], ['Thành Đầu Thổ', 'Thổ'], ['Bạch Lạp Kim', 'Kim'], ['Dương Liễu Mộc', 'Mộc'],
  ['Tuyền Trung Thủy', 'Thủy'], ['Ốc Thượng Thổ', 'Thổ'], ['Tích Lịch Hỏa', 'Hỏa'], ['Tùng Bách Mộc', 'Mộc'], ['Trường Lưu Thủy', 'Thủy'],
  ['Sa Trung Kim', 'Kim'], ['Sơn Hạ Hỏa', 'Hỏa'], ['Bình Địa Mộc', 'Mộc'], ['Bích Thượng Thổ', 'Thổ'], ['Kim Bạch Kim', 'Kim'],
  ['Phú Đăng Hỏa', 'Hỏa'], ['Thiên Hà Thủy', 'Thủy'], ['Đại Trạch Thổ', 'Thổ'], ['Thoa Xuyến Kim', 'Kim'], ['Tang Đố Mộc', 'Mộc'],
  ['Đại Khê Thủy', 'Thủy'], ['Sa Trung Thổ', 'Thổ'], ['Thiên Thượng Hỏa', 'Hỏa'], ['Thạch Lựu Mộc', 'Mộc'], ['Đại Hải Thủy', 'Thủy'],
]
export function napAm(stem: number, branch: number): { name: string; element: Element } {
  const idx = sexagenaryIndex(stem, branch)
  const [name, element] = NAP_AM[Math.floor(idx / 2)]
  return { name, element }
}

// ——— Quan hệ ngũ hành ———
/** a sinh b? */
export const generates = (a: Element, b: Element) => ELEMENTS[(ELEMENTS.indexOf(a) + 1) % 5] === b
/** a khắc b? (Mộc khắc Thổ, Thổ khắc Thủy, Thủy khắc Hỏa, Hỏa khắc Kim, Kim khắc Mộc) */
export const controls = (a: Element, b: Element) => ELEMENTS[(ELEMENTS.indexOf(a) + 2) % 5] === b

export type ElementRelation = 'đồng hành' | 'A sinh B' | 'B sinh A' | 'A khắc B' | 'B khắc A'
export function elementRelation(a: Element, b: Element): ElementRelation {
  if (a === b) return 'đồng hành'
  if (generates(a, b)) return 'A sinh B'
  if (generates(b, a)) return 'B sinh A'
  if (controls(a, b)) return 'A khắc B'
  return 'B khắc A'
}

// ——— Quan hệ Thiên can ———
/** Ngũ hợp: Giáp–Kỷ, Ất–Canh, Bính–Tân, Đinh–Nhâm, Mậu–Quý */
export const stemsCombine = (a: number, b: number) => Math.abs(a - b) === 5
/** Tương xung (can cách 6, cùng âm dương, khắc nhau): Giáp–Canh, Ất–Tân, Bính–Nhâm, Đinh–Quý */
export const stemsClash = (a: number, b: number) => {
  const pairs = [[0, 6], [1, 7], [2, 8], [3, 9]]
  return pairs.some(([x, y]) => (a === x && b === y) || (a === y && b === x))
}

// ——— Quan hệ Địa chi ———
export const SAN_HE: number[][] = [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]] // Thân Tý Thìn, Hợi Mão Mùi, Dần Ngọ Tuất, Tỵ Dậu Sửu
export const branchesTriple = (a: number, b: number) => a !== b && SAN_HE.some((g) => g.includes(a) && g.includes(b))
/** Lục hợp: Tý–Sửu, Dần–Hợi, Mão–Tuất, Thìn–Dậu, Tỵ–Thân, Ngọ–Mùi */
export const branchesCombine = (a: number, b: number) => mod(a + b, 12) === 1
/** Lục xung: cách nhau 6 */
export const branchesClash = (a: number, b: number) => Math.abs(a - b) === 6
/** Lục hại: Tý–Mùi, Sửu–Ngọ, Dần–Tỵ, Mão–Thìn, Thân–Hợi, Dậu–Tuất */
export const branchesHarm = (a: number, b: number) => mod(a + b, 12) === 7
/** Tương hình: Dần–Tỵ–Thân, Sửu–Tuất–Mùi, Tý–Mão; tự hình Thìn, Ngọ, Dậu, Hợi */
export function branchesPunish(a: number, b: number): boolean {
  const groups = [[2, 5, 8], [1, 10, 7]]
  if (a !== b && groups.some((g) => g.includes(a) && g.includes(b))) return true
  if ((a === 0 && b === 3) || (a === 3 && b === 0)) return true
  if (a === b && [4, 6, 9, 11].includes(a)) return true
  return false
}

/** Thập thần của can `other` so với nhật chủ `dm`. */
export function tenGod(dm: number, other: number): string {
  const e1 = STEM_ELEMENT[dm]
  const e2 = STEM_ELEMENT[other]
  const same = isYang(dm) === isYang(other)
  if (e1 === e2) return same ? 'Tỷ Kiên' : 'Kiếp Tài'
  if (generates(e1, e2)) return same ? 'Thực Thần' : 'Thương Quan'
  if (controls(e1, e2)) return same ? 'Thiên Tài' : 'Chính Tài'
  if (controls(e2, e1)) return same ? 'Thất Sát' : 'Chính Quan'
  return same ? 'Thiên Ấn' : 'Chính Ấn'
}

/** Giờ địa chi (0=Tý) từ giờ đồng hồ: Tý 23:00–00:59, Sửu 01:00–02:59… */
export const hourBranch = (h: number) => Math.floor((h + 1) / 2) % 12
export const HOUR_RANGES = BRANCHES.map((b, i) => {
  const start = (i * 2 + 23) % 24
  const end = (start + 2) % 24
  const p = (n: number) => String(n).padStart(2, '0')
  return { branch: b, index: i, label: `${b} (${p(start)}:00–${p(end === 0 ? 24 : end)}:00)`.replace('24:00', '00:00') }
})
