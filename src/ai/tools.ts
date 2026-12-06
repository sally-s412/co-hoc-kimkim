/**
 * Công cụ của KimKim AI — chạy TRÊN TRÌNH DUYỆT, bọc quanh các engine xác định có sẵn.
 * - Danh sách cho phép + JSON Schema dùng chung với máy chủ (shared/kimkim-ai.json).
 * - Mô hình không chạy được mã tuỳ ý, không chọn được URL mạng; chỉ gọi được các hàm dưới đây.
 * - Chỉ đọc. Không công cụ nào ghi/sửa hồ sơ hay Sổ tay.
 * - Hồ sơ: chỉ những id người dùng đã chọn chia sẻ trong phiên.
 */
import SPEC from '../../shared/kimkim-ai.json'
import { validate, type JsonSchema } from '../../shared/schema.js'
import { getProfile, baziFor, resolveProfile, tuviReadiness, type Profile } from '../profiles/profiles'
import { tuviFor } from '../profiles/tuviFor'
import { TUVI_METHOD } from '../engines/tuviMethod'
import { BAZI_METHOD } from '../engines/bazi'
import { LUNAR_METHOD } from '../engines/lunar'
import { ALMANAC_METHOD, PURPOSES, dayInfo, searchDates, type Purpose } from '../engines/almanac'
import { compareByBazi, compareByYear, CONTEXTS, type CompatContext } from '../engines/compat'
import { castResult, ICHING_METHOD, trigramsOf, type LineValue } from '../engines/iching'
import { HEXAGRAMS, LINE_POSITIONS, LINE_POSITION_MEANINGS, LINE_SOURCE } from '../content/hexagrams'
import { GLOSSARY } from '../content/general'
import { read } from '../lib/storage'
import type { JournalEntry } from '../journal/journal'

export type ToolName = (typeof SPEC.tools)[number]['name']
export const TOOL_NAMES = SPEC.tools.map((t) => t.name) as ToolName[]
export const AI_LIMITS = SPEC.limits
const SCHEMA = new Map(SPEC.tools.map((t) => [t.name, t.input_schema as unknown as JsonSchema]))

export const TOOL_LABEL: Record<string, string> = {
  calculate_tuvi: 'Bộ an sao Tử Vi',
  calculate_bazi: 'Bộ tính Bát Tự',
  compare_profiles: 'Bộ so tương hợp',
  get_calendar_day: 'Bộ lịch âm',
  find_dates: 'Bộ chọn ngày',
  explain_hexagram: 'Quẻ đã gieo',
  lookup_glossary: 'Thuật ngữ KimKim',
}

export interface ToolEnv {
  /** id hồ sơ người dùng đã đồng ý chia sẻ */
  sharedProfileIds: ReadonlySet<string>
  /** nhãn hiển thị cho mô hình (không dùng tên thật trừ khi là hồ sơ mẫu) */
  labelOf: (p: Profile) => string
}

export type ToolOutcome = { ok: true; data: unknown } | { ok: false; error: string }

const pad = (n: number) => String(n).padStart(2, '0')
const iso = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`
function parseDate(s: string): { y: number; m: number; d: number } | null {
  const [y, m, d] = s.split('-').map(Number)
  if (y < 1900 || y > 2100 || m < 1 || m > 12 || d < 1) return null
  const t = new Date(Date.UTC(y, m - 1, d))
  if (t.getUTCMonth() !== m - 1 || t.getUTCDate() !== d) return null
  return { y, m, d }
}
const daysBetween = (a: { y: number; m: number; d: number }, b: { y: number; m: number; d: number }) =>
  Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86400000)

function sharedProfile(id: string, env: ToolEnv): Profile | string {
  if (!env.sharedProfileIds.has(id)) return 'Hồ sơ này chưa được người dùng chọn chia sẻ với KimKim AI.'
  const p = getProfile(id)
  return p ?? 'Không tìm thấy hồ sơ.'
}

function birthFacts(p: Profile) {
  const r = resolveProfile(p)
  return {
    solar: r.ok ? iso(r.solar.y, r.solar.m, r.solar.d) : null,
    lunar: r.ok ? `${r.lunar.d}/${r.lunar.m}${r.lunar.leap ? ' nhuận' : ''}/${r.lunar.y}` : null,
    year_can_chi: r.yearCanChi || null,
    time: p.timeMode === 'unknown' ? 'không rõ giờ' : r.timeLabel,
    time_mode: p.timeMode,
    sex: p.sex ?? 'chưa nhập',
    place_tz: r.timeZone,
  }
}

function calcTuvi(input: { profile_id: string }, env: ToolEnv): ToolOutcome {
  const p = sharedProfile(input.profile_id, env)
  if (typeof p === 'string') return { ok: false, error: p }
  const ready = tuviReadiness(p)
  const base = { profile: env.labelOf(p), birth: birthFacts(p), method: { id: TUVI_METHOD.id, version: TUVI_METHOD.version, adapter: TUVI_METHOD.adapterVersion, conventions: TUVI_METHOD.conventions } }
  if (!ready.ready) return { ok: true, data: { ...base, available: false, missing_inputs: ready.reasons, note: 'Không lập lá số. Không được tự giả định giờ sinh hay giới tính.' } }
  const o = tuviFor(p)
  if (!o || !o.ok) return { ok: true, data: { ...base, available: false, reason: o && !o.ok ? o.reason : 'Không lập được lá số.' } }
  const c = o.chart
  return {
    ok: true,
    data: {
      ...base,
      available: true,
      uncertainty: p.timeMode === 'approx' ? ['Giờ sinh là khung giờ ước lượng; nếu giờ thật khác canh giờ, cung Mệnh và toàn bộ lá số sẽ khác.'] : [],
      engine_lunar_date: c.lunarLabel,
      time_branch: c.timeLabel,
      soul_palace_branch: c.soulBranch,
      body_palace_branch: c.bodyBranch,
      five_elements_class: c.fiveElementsClass,
      soul_star: c.soulStar,
      body_star: c.bodyStar,
      palaces: c.palaces.map((x) => ({
        name: x.name,
        branch: `${x.stem} ${x.branch}`,
        soul: x.isSoul || undefined,
        body: x.isBody || undefined,
        major: x.major.map((s) => `${s.name}${s.brightness ? ` (${s.brightness})` : ''}${s.mutagen ? ` [Hoá ${s.mutagen}]` : ''}`),
        minor: x.minor.map((s) => `${s.name}${s.mutagen ? ` [Hoá ${s.mutagen}]` : ''}`),
        decadal: `${x.decadal[0]}–${x.decadal[1]}`,
      })),
    },
  }
}

function calcBazi(input: { profile_id: string }, env: ToolEnv): ToolOutcome {
  const p = sharedProfile(input.profile_id, env)
  if (typeof p === 'string') return { ok: false, error: p }
  const r = baziFor(p)
  const base = { profile: env.labelOf(p), birth: birthFacts(p), method: { id: BAZI_METHOD.id, version: BAZI_METHOD.version, label: BAZI_METHOD.label, day_boundary: '23:00' } }
  if (!r) return { ok: true, data: { ...base, available: false, reason: resolveProfile(p).error ?? 'Không tính được.' } }
  const pil = (x: typeof r.year | null) =>
    x ? { label: x.label, stem_element: x.stemElement, branch_element: x.branchElement, ten_god: x.tenGod ?? 'Nhật chủ', hidden: x.hidden.map((h) => `${h.name} ${h.tenGod}`), nap_am: x.napAm } : null
  const ym = (a: { years: number; months: number }) => `${a.years} tuổi ${a.months} tháng`
  return {
    ok: true,
    data: {
      ...base,
      available: true,
      pillars: { year: pil(r.year), month: pil(r.month), day: pil(r.day), hour: r.hour ? pil(r.hour) : 'không xác định (không rõ giờ)' },
      day_master: `${r.dayMaster.name} ${r.dayMaster.element} (${r.dayMaster.yang ? 'dương' : 'âm'})`,
      season: { element: r.seasonState.season, state: r.seasonState.state, explain: r.seasonState.explain },
      element_counts_raw: r.elementCounts,
      element_counts_note: `Đếm thô ${r.countedChars} can chi lộ; không tính tàng can, không phải phân tích vượng suy/Dụng thần.`,
      luck: r.luck
        ? {
            direction: r.luck.direction,
            start_age: r.luck.precise ? ym(r.luck.startMin) : `khoảng ${ym(r.luck.startMin)} đến ${ym(r.luck.startMax)}`,
            pillars: r.luck.pillars.map((l) => `${l.startAge === l.startAgeMax ? l.startAge : `${l.startAge}–${l.startAgeMax}`}: ${l.label}`),
          }
        : { unavailable: r.luckUnavailable },
      warnings: r.warnings,
      solar_term: r.meta.solarTerm,
    },
  }
}

function compare(input: { profile_a_id: string; profile_b_id: string; method: 'year' | 'bazi' | 'both'; context: CompatContext }, env: ToolEnv): ToolOutcome {
  if (input.profile_a_id === input.profile_b_id) return { ok: false, error: 'Cần hai hồ sơ khác nhau.' }
  const a = sharedProfile(input.profile_a_id, env)
  if (typeof a === 'string') return { ok: false, error: a }
  const b = sharedProfile(input.profile_b_id, env)
  if (typeof b === 'string') return { ok: false, error: b }
  const ra = resolveProfile(a), rb = resolveProfile(b)
  if (!ra.ok || !rb.ok) return { ok: false, error: 'Một trong hai hồ sơ có ngày sinh không hợp lệ.' }
  const na = env.labelOf(a), nb = env.labelOf(b)
  const methods = []
  if (input.method !== 'bazi') methods.push(compareByYear(ra.lunar.y, rb.lunar.y, na, nb))
  if (input.method !== 'year') methods.push(compareByBazi(baziFor(a), baziFor(b), na, nb))
  return {
    ok: true,
    data: {
      context: CONTEXTS.find((c) => c.id === input.context)?.label,
      a: { label: na, year_can_chi: ra.yearCanChi, time: a.timeMode === 'unknown' ? 'không rõ giờ' : ra.timeLabel },
      b: { label: nb, year_can_chi: rb.yearCanChi, time: b.timeMode === 'unknown' ? 'không rõ giờ' : rb.timeLabel },
      note: 'Mỗi phương pháp là danh sách quan sát riêng, KHÔNG gộp thành điểm số. Tử Vi hai người chưa được hỗ trợ.',
      methods: methods.map((m) => ({ method: m.title, available: m.available, missing: m.missing, basis: m.basis, observations: m.observations.map((o) => ({ tone: o.tone, title: o.title, reason: o.reason })) })),
    },
  }
}

function calendarDay(input: { date: string }): ToolOutcome {
  const d = parseDate(input.date)
  if (!d) return { ok: false, error: 'Ngày không hợp lệ hoặc ngoài khoảng 1900–2100.' }
  const i = dayInfo(d.d, d.m, d.y)
  return {
    ok: true,
    data: {
      date: input.date,
      lunar: `${i.lunar.day}/${i.lunar.month}${i.lunar.leap ? ' nhuận' : ''}/${i.lunar.year}`,
      can_chi: { day: i.dayCanChi, month: i.monthCanChi, year: i.yearCanChi },
      day_god: `${i.god.name} (${i.god.good ? 'Hoàng đạo' : 'Hắc đạo'})`,
      truc: i.truc,
      solar_term: i.solarTerm.name + (i.solarTerm.startsToday ? ' (bắt đầu hôm nay)' : ''),
      good_hours: i.goodHours.map((h) => `${h.branch} ${h.range}`),
      tam_nuong: i.tamNuong,
      nguyet_ky: i.nguyetKy,
      holidays: i.holidays.map((h) => h.name),
      method: { lunar: `${LUNAR_METHOD.id} ${LUNAR_METHOD.version}`, almanac: `${ALMANAC_METHOD.id} ${ALMANAC_METHOD.version}` },
    },
  }
}

function findDates(input: { purpose: Purpose; start_date: string; end_date: string; profile_id?: string }, env: ToolEnv): ToolOutcome {
  const a = parseDate(input.start_date), b = parseDate(input.end_date)
  if (!a || !b) return { ok: false, error: 'Ngày không hợp lệ.' }
  const span = daysBetween(a, b) + 1
  if (span < 1) return { ok: false, error: 'Ngày kết thúc phải sau ngày bắt đầu.' }
  if (span > 90) return { ok: false, error: 'Khoảng tìm tối đa 90 ngày.' }
  let birthYear: number | undefined
  let who: string | undefined
  if (input.profile_id) {
    const p = sharedProfile(input.profile_id, env)
    if (typeof p === 'string') return { ok: false, error: p }
    const r = resolveProfile(p)
    if (r.ok) { birthYear = r.lunar.y; who = `${env.labelOf(p)} (tuổi ${r.yearCanChi})` }
  }
  const all = searchDates({ d: a.d, m: a.m, y: a.y }, span, input.purpose, birthYear)
  const order = { 'nhieu-thuan': 0, 'can-nhac': 1, 'nen-tranh': 2 } as const
  const ranked = [...all].sort((x, y) => order[x.tier] - order[y.tier] || y.goodCount - x.goodCount || x.badCount - y.badCount)
  const fmt = (c: (typeof all)[number]) => ({
    date: iso(c.info.solar.year, c.info.solar.month, c.info.solar.day),
    lunar: `${c.info.lunar.day}/${c.info.lunar.month}${c.info.lunar.leap ? 'N' : ''}`,
    can_chi: c.info.dayCanChi,
    tier: c.tier,
    conflicting_criteria: c.conflict,
    criteria: c.criteria.map((x) => `${x.effect === 'good' ? '+' : x.effect === 'bad' ? '−' : '·'} ${x.label}: ${x.explain}`),
  })
  return {
    ok: true,
    data: {
      purpose: PURPOSES.find((p) => p.id === input.purpose)?.label,
      range: `${input.start_date} → ${input.end_date} (${span} ngày)`,
      personal: who ?? 'không xét tuổi',
      counts: { nhieu_thuan: all.filter((c) => c.tier === 'nhieu-thuan').length, can_nhac: all.filter((c) => c.tier === 'can-nhac').length, nen_tranh: all.filter((c) => c.tier === 'nen-tranh').length },
      top: ranked.slice(0, 6).map(fmt),
      note: 'Xếp nhóm theo số tiêu chí thuận/cần tránh — không phải tỷ lệ may mắn. Các tiêu chí theo lịch dân gian, để tham khảo.',
      method: `${ALMANAC_METHOD.id} ${ALMANAC_METHOD.version}`,
    },
  }
}

interface StoredCast { question: string; throws: { coins: number[]; value: LineValue }[]; at: number }
function explainHexagram(input: { cast_id: string }): ToolOutcome {
  let values: LineValue[] | null = null
  let question: string | undefined
  if (input.cast_id === 'current') {
    const c = read<StoredCast | null>('iching.current', null)
    if (c && c.throws.length === 6) { values = c.throws.map((t) => t.value); question = c.question || undefined }
  } else {
    const e = read<JournalEntry[]>('journal', []).find((x) => x.id === input.cast_id && x.kind === 'iching')
    const d = e?.data as { values?: LineValue[]; primaryLines?: number[]; moving?: number[]; question?: string } | undefined
    if (d?.values?.length === 6) values = d.values
    else if (d?.primaryLines && d.moving) values = d.primaryLines.map((l, i) => (d.moving!.includes(i + 1) ? (l ? 9 : 6) : l ? 7 : 8)) as LineValue[]
    question = d?.question || undefined
  }
  if (!values) return { ok: false, error: 'Không tìm thấy quẻ đã gieo. KimKim AI không tự gieo quẻ mới.' }
  const r = castResult(values)
  const P = HEXAGRAMS[r.primary - 1]
  const R = r.resulting ? HEXAGRAMS[r.resulting - 1] : null
  const t = trigramsOf(r.primary)
  return {
    ok: true,
    data: {
      question_included: Boolean(question),
      line_values_bottom_up: values,
      primary: { n: P.n, name: P.full, upper: `${t.upper.name} (${t.upper.nature})`, lower: `${t.lower.name} (${t.lower.nature})` },
      moving_lines: r.moving,
      resulting: R ? { n: R.n, name: R.full } : null,
      curated_text: {
        source: 'Nội dung KimKim biên soạn — không phải bản dịch Thoán từ/Hào từ',
        primary: `${P.keyword}. ${P.summary}`,
        resulting: R ? `${R.keyword}. ${R.summary}` : null,
        reflect: P.reflect,
        line_positions: r.moving.map((m) => ({ position: LINE_POSITIONS[m - 1], meaning: LINE_POSITION_MEANINGS[m - 1], source: LINE_SOURCE.note })),
      },
      method: `${ICHING_METHOD.id} ${ICHING_METHOD.version}`,
    },
  }
}

const norm = (s: string) => s.normalize('NFC').toLowerCase().trim()
function glossary(input: { term: string }): ToolOutcome {
  const q = norm(input.term)
  const hits = GLOSSARY.filter((g) => norm(g.term) === q).concat(GLOSSARY.filter((g) => norm(g.term) !== q && (norm(g.term).includes(q) || q.includes(norm(g.term))))).slice(0, 3)
  return { ok: true, data: hits.length ? { source: 'Thuật ngữ KimKim biên soạn', entries: hits.map((h) => ({ term: h.term, plain: h.plain, group: h.group })) } : { source: 'Thuật ngữ KimKim biên soạn', entries: [], note: 'Không có trong bảng thuật ngữ.' } }
}

/** Kiểm tra & chạy một lệnh gọi công cụ (có giới hạn). Không bao giờ ném lỗi. */
export function runTool(name: string, input: unknown, env: ToolEnv): ToolOutcome {
  const schema = SCHEMA.get(name)
  if (!schema) return { ok: false, error: `Công cụ "${name}" không có trong danh sách cho phép.` }
  const errs = validate(schema, input)
  if (errs.length) return { ok: false, error: `Tham số không hợp lệ: ${errs.join('; ')}` }
  try {
    switch (name as ToolName) {
      case 'calculate_tuvi': return calcTuvi(input as { profile_id: string }, env)
      case 'calculate_bazi': return calcBazi(input as { profile_id: string }, env)
      case 'compare_profiles': return compare(input as Parameters<typeof compare>[0], env)
      case 'get_calendar_day': return calendarDay(input as { date: string })
      case 'find_dates': return findDates(input as Parameters<typeof findDates>[0], env)
      case 'explain_hexagram': return explainHexagram(input as { cast_id: string })
      case 'lookup_glossary': return glossary(input as { term: string })
    }
  } catch {
    return { ok: false, error: 'Bộ tính gặp lỗi khi xử lý yêu cầu này.' }
  }
  return { ok: false, error: 'Công cụ không được hỗ trợ.' }
}

/** Kết quả công cụ dạng chuỗi gửi cho mô hình (cắt theo giới hạn). */
export function serializeOutcome(o: ToolOutcome): string {
  const s = JSON.stringify(o.ok ? o.data : { error: o.error })
  return s.length > AI_LIMITS.maxToolResultChars ? s.slice(0, AI_LIMITS.maxToolResultChars - 20) + '…(đã cắt)' : s
}
