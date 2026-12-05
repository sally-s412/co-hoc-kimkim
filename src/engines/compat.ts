/**
 * Tương hợp — mỗi phương pháp cho ra danh sách quan sát riêng, KHÔNG gộp thành điểm số.
 * A. Theo tuổi (Can Chi năm âm lịch + Nạp âm).
 * B. Bát Tự: nhật chủ, chi ngày, phân bố ngũ hành thô (bổ trợ).
 */
import type { BaziResult } from './bazi'
import {
  BRANCHES, ELEMENTS, STEMS, branchesClash, branchesCombine, branchesHarm, branchesPunish, branchesTriple, elementRelation, ganzhiName, napAm,
  stemsClash, stemsCombine, yearBranch, yearStem, STEM_ELEMENT, type Element,
} from './canchi'

export type CompatContext = 'tinh-cam' | 'ban-be' | 'cong-viec'
export const CONTEXTS: { id: CompatContext; label: string }[] = [
  { id: 'tinh-cam', label: 'Tình cảm' },
  { id: 'ban-be', label: 'Bạn bè' },
  { id: 'cong-viec', label: 'Đồng hành công việc' },
]

export interface Observation {
  tone: 'harmony' | 'difference' | 'neutral'
  title: string
  reason: string
}

export interface MethodResult {
  method: 'year' | 'bazi'
  title: string
  basis: string
  observations: Observation[]
  available: boolean
  missing?: string
}

const relText = (r: ReturnType<typeof elementRelation>, a: string, b: string) =>
  ({
    'đồng hành': `${a} và ${b} cùng hành`,
    'A sinh B': `${a} sinh ${b}`,
    'B sinh A': `${b} sinh ${a}`,
    'A khắc B': `${a} khắc ${b}`,
    'B khắc A': `${b} khắc ${a}`,
  })[r]

export function compareByYear(yearA: number, yearB: number, nameA = 'A', nameB = 'B'): MethodResult {
  const sA = yearStem(yearA), bA = yearBranch(yearA)
  const sB = yearStem(yearB), bB = yearBranch(yearB)
  const obs: Observation[] = []
  const gzA = ganzhiName(sA, bA), gzB = ganzhiName(sB, bB)

  if (stemsCombine(sA, sB)) obs.push({ tone: 'harmony', title: 'Thiên can ngũ hợp', reason: `${STEMS[sA]} và ${STEMS[sB]} là một cặp ngũ hợp (Giáp–Kỷ, Ất–Canh, Bính–Tân, Đinh–Nhâm, Mậu–Quý).` })
  else if (stemsClash(sA, sB)) obs.push({ tone: 'difference', title: 'Thiên can tương xung', reason: `${STEMS[sA]} và ${STEMS[sB]} thuộc cặp xung (Giáp–Canh, Ất–Tân, Bính–Nhâm, Đinh–Quý): dễ khác cách tiếp cận.` })
  else {
    const r = elementRelation(STEM_ELEMENT[sA], STEM_ELEMENT[sB])
    obs.push({ tone: r.includes('khắc') ? 'difference' : r === 'đồng hành' ? 'neutral' : 'harmony', title: 'Ngũ hành của can năm', reason: `Can ${STEMS[sA]} (${STEM_ELEMENT[sA]}) và ${STEMS[sB]} (${STEM_ELEMENT[sB]}): ${relText(r, STEM_ELEMENT[sA], STEM_ELEMENT[sB])}.` })
  }

  if (bA === bB) obs.push({ tone: 'neutral', title: 'Cùng con giáp', reason: `Cả hai cùng tuổi ${BRANCHES[bA]}${branchesPunish(bA, bB) ? ' — chi này thuộc nhóm "tự hình", sách cũ lưu ý dễ giống nhau cả điểm mạnh lẫn điểm cố chấp' : ''}.` })
  if (branchesTriple(bA, bB)) obs.push({ tone: 'harmony', title: 'Địa chi tam hợp', reason: `${BRANCHES[bA]} và ${BRANCHES[bB]} cùng nhóm tam hợp (Thân–Tý–Thìn, Hợi–Mão–Mùi, Dần–Ngọ–Tuất, Tỵ–Dậu–Sửu).` })
  if (branchesCombine(bA, bB)) obs.push({ tone: 'harmony', title: 'Địa chi lục hợp', reason: `${BRANCHES[bA]} và ${BRANCHES[bB]} là cặp lục hợp.` })
  if (branchesClash(bA, bB)) obs.push({ tone: 'difference', title: 'Địa chi lục xung', reason: `${BRANCHES[bA]} và ${BRANCHES[bB]} đối xung (cách nhau 6 chi): nhịp sống, ưu tiên dễ ngược nhau.` })
  if (branchesHarm(bA, bB)) obs.push({ tone: 'difference', title: 'Địa chi lục hại', reason: `${BRANCHES[bA]} và ${BRANCHES[bB]} là cặp lục hại: dễ hiểu lầm âm thầm nếu ít trao đổi.` })
  if (bA !== bB && branchesPunish(bA, bB)) obs.push({ tone: 'difference', title: 'Địa chi tương hình', reason: `${BRANCHES[bA]} và ${BRANCHES[bB]} nằm trong nhóm tương hình: dễ va chạm khi căng thẳng.` })
  if (!obs.some((o) => o.title.startsWith('Địa chi')) && bA !== bB) obs.push({ tone: 'neutral', title: 'Địa chi không hợp không xung', reason: `${BRANCHES[bA]} và ${BRANCHES[bB]} không thuộc nhóm hợp hay xung nào trong các bảng được dùng.` })

  const nA = napAm(sA, bA), nB = napAm(sB, bB)
  const nr = elementRelation(nA.element, nB.element)
  obs.push({
    tone: nr.includes('khắc') ? 'difference' : nr === 'đồng hành' ? 'neutral' : 'harmony',
    title: 'Nạp âm',
    reason: `${nameA}: ${nA.name} (${nA.element}); ${nameB}: ${nB.name} (${nB.element}) — ${relText(nr, nA.element, nB.element)}. Một số sách còn xét "khắc mà thành" theo từng nạp âm cụ thể; KimKim chỉ dùng quan hệ sinh khắc cơ bản.`,
  })
  return {
    method: 'year',
    title: 'Theo tuổi (Can Chi năm)',
    basis: `${nameA}: ${gzA} · ${nameB}: ${gzB}. Năm tính theo âm lịch Việt Nam (đổi tại Tết).`,
    observations: obs,
    available: true,
  }
}

export function compareByBazi(a: BaziResult | null, b: BaziResult | null, nameA = 'A', nameB = 'B'): MethodResult {
  if (!a || !b) {
    return { method: 'bazi', title: 'Đối chiếu Bát Tự', basis: '', observations: [], available: false, missing: 'Cần đủ ngày sinh dương/âm của cả hai người để lập Tứ Trụ.' }
  }
  const obs: Observation[] = []
  const dA = a.dayMaster, dB = b.dayMaster
  if (stemsCombine(dA.stem, dB.stem)) obs.push({ tone: 'harmony', title: 'Nhật chủ ngũ hợp', reason: `Nhật chủ ${dA.name} và ${dB.name} là cặp ngũ hợp — sách Tử Bình xem là dấu hiệu dễ hút nhau.` })
  else if (stemsClash(dA.stem, dB.stem)) obs.push({ tone: 'difference', title: 'Nhật chủ tương xung', reason: `${dA.name} và ${dB.name} thuộc cặp can xung.` })
  const r = elementRelation(dA.element, dB.element)
  obs.push({
    tone: r.includes('khắc') ? 'difference' : r === 'đồng hành' ? 'neutral' : 'harmony',
    title: 'Ngũ hành nhật chủ',
    reason: `${nameA} — ${dA.name} ${dA.element}; ${nameB} — ${dB.name} ${dB.element}: ${relText(r, dA.element, dB.element)}. ${r === 'A sinh B' ? `${nameA} thường ở vai nâng đỡ.` : r === 'B sinh A' ? `${nameB} thường ở vai nâng đỡ.` : r.includes('khắc') ? 'Có lực ràng buộc/ thúc ép, cần thoả thuận rõ.' : 'Dễ đồng cảm, cũng dễ cùng điểm mù.'}`,
  })
  const ba = a.day.branch, bb = b.day.branch
  const dayBranchTitle = 'Chi ngày (cung phối ngẫu trong Tử Bình)'
  if (branchesCombine(ba, bb) || branchesTriple(ba, bb)) obs.push({ tone: 'harmony', title: dayBranchTitle, reason: `Chi ngày ${BRANCHES[ba]} và ${BRANCHES[bb]} ${branchesCombine(ba, bb) ? 'lục hợp' : 'tam hợp'}.` })
  else if (branchesClash(ba, bb)) obs.push({ tone: 'difference', title: dayBranchTitle, reason: `Chi ngày ${BRANCHES[ba]} và ${BRANCHES[bb]} lục xung.` })
  else if (branchesHarm(ba, bb)) obs.push({ tone: 'difference', title: dayBranchTitle, reason: `Chi ngày ${BRANCHES[ba]} và ${BRANCHES[bb]} lục hại.` })
  else obs.push({ tone: 'neutral', title: dayBranchTitle, reason: `Chi ngày ${BRANCHES[ba]} và ${BRANCHES[bb]} không hợp, không xung theo các bảng được dùng.` })

  // Bổ trợ ngũ hành — chỉ là đếm thô, nêu rõ giới hạn
  const weakA = ELEMENTS.filter((e) => a.elementCounts[e] === 0)
  const weakB = ELEMENTS.filter((e) => b.elementCounts[e] === 0)
  const fillAB = weakA.filter((e) => b.elementCounts[e] >= 2)
  const fillBA = weakB.filter((e) => a.elementCounts[e] >= 2)
  if (fillAB.length || fillBA.length) {
    const parts: string[] = []
    if (fillAB.length) parts.push(`lá số ${nameA} không có ${fillAB.join(', ')} lộ ra, trong khi ${nameB} có nhiều`)
    if (fillBA.length) parts.push(`lá số ${nameB} không có ${fillBA.join(', ')} lộ ra, trong khi ${nameA} có nhiều`)
    obs.push({ tone: 'harmony', title: 'Bổ trợ ngũ hành (đếm thô)', reason: `${parts.join('; ')}. Lưu ý: đây chỉ là đếm can chi lộ, không phải phân tích Dụng thần.` })
  }
  return {
    method: 'bazi',
    title: 'Đối chiếu Bát Tự',
    basis: `${nameA}: nhật chủ ${dA.name} (${dA.element}), ${a.hour ? '4' : '3'} trụ · ${nameB}: nhật chủ ${dB.name} (${dB.element}), ${b.hour ? '4' : '3'} trụ.`,
    observations: obs,
    available: true,
  }
}

export const PROMPTS: Record<CompatContext, { harmony: string[]; difference: string[] }> = {
  'tinh-cam': {
    harmony: ['Điều gì ở người kia khiến bạn thấy được là chính mình?', 'Hai bạn muốn cùng giữ một thói quen nhỏ nào mỗi tuần?'],
    difference: ['Khi bất đồng, mỗi người cần gì để thấy an toàn: khoảng lặng hay được nói ra ngay?', 'Có kỳ vọng nào chưa từng nói thành lời về tiền bạc, gia đình, thời gian riêng?'],
  },
  'ban-be': {
    harmony: ['Kỷ niệm nào khiến hai bạn thấy hiểu nhau nhất?', 'Hoạt động nào hai bạn đều thấy thoải mái khi làm cùng?'],
    difference: ['Mỗi người thích giữ liên lạc theo nhịp nào?', 'Có chủ đề nào nên thống nhất "để sau" để giữ tình bạn nhẹ nhàng?'],
  },
  'cong-viec': {
    harmony: ['Thế mạnh của mỗi người bổ sung cho nhau ở khâu nào?', 'Hai bên cùng định nghĩa "thành công" của việc chung như thế nào?'],
    difference: ['Ai quyết định cuối cùng ở từng mảng, và khi bế tắc thì xử lý ra sao?', 'Nhịp làm việc và cách báo cáo nào phù hợp với cả hai?'],
  },
}

export const elementList = (e: Element[]) => e.join(', ')
