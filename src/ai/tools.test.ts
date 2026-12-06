/** Công cụ KimKim AI: kiểm tra schema, danh sách cho phép, quyền hồ sơ, giới hạn và đường lỗi. */
import { describe, expect, it } from 'vitest'
import SPEC from '../../shared/kimkim-ai.json'
import { validate, type JsonSchema } from '../../shared/schema.js'
import { runTool, serializeOutcome, TOOL_NAMES, type ToolEnv } from './tools'

const env = (ids: string[]): ToolEnv => ({ sharedProfileIds: new Set(ids), labelOf: (p) => (p.sample ? p.name : 'Hồ sơ A') })

describe('Bộ công cụ & schema', () => {
  it('Đủ 7 công cụ theo hợp đồng', () => {
    expect(TOOL_NAMES.sort()).toEqual(['calculate_bazi', 'calculate_tuvi', 'compare_profiles', 'explain_hexagram', 'find_dates', 'get_calendar_day', 'lookup_glossary'])
  })
  it('Mọi schema đều cấm thuộc tính lạ', () => {
    for (const t of SPEC.tools) expect((t.input_schema as unknown as JsonSchema).additionalProperties).toBe(false)
  })
  it('Bộ kiểm tra schema bắt lỗi kiểu, enum, pattern, thiếu trường', () => {
    const s = SPEC.tools.find((t) => t.name === 'find_dates')!.input_schema as unknown as JsonSchema
    expect(validate(s, { purpose: 'khai-truong', start_date: '2026-12-01', end_date: '2026-12-31' })).toEqual([])
    expect(validate(s, { purpose: 'an-trom', start_date: '2026-12-01', end_date: '2026-12-31' }).length).toBe(1)
    expect(validate(s, { purpose: 'khai-truong', start_date: 'mai', end_date: '2026-12-31' }).length).toBe(1)
    expect(validate(s, { purpose: 'khai-truong' }).length).toBe(2)
    expect(validate(s, { purpose: 'khai-truong', start_date: '2026-12-01', end_date: '2026-12-31', url: 'http://x' }).length).toBe(1)
  })
})

describe('runTool — đường thành công', () => {
  it('Tử Vi hồ sơ mẫu có 12 cung, có quy ước & phiên bản', () => {
    const o = runTool('calculate_tuvi', { profile_id: 'sample-an' }, env(['sample-an']))
    expect(o.ok).toBe(true)
    const d = (o as { data: { palaces: unknown[]; method: { version: string; conventions: string[] } } }).data
    expect(d.palaces).toHaveLength(12)
    expect(d.method.version).toBe('2.6.5')
    expect(d.method.conventions.length).toBeGreaterThan(0)
  })
  it('Không rõ giờ: Tử Vi báo thiếu dữ liệu, không tự điền giờ', () => {
    const o = runTool('calculate_tuvi', { profile_id: 'sample-chi' }, env(['sample-chi']))
    const d = (o as { data: { available: boolean; missing_inputs: string[] } }).data
    expect(d.available).toBe(false)
    expect(d.missing_inputs.join(' ')).toMatch(/giờ sinh/)
  })
  it('Bát Tự không rõ giờ: trụ giờ không xác định, khởi vận dạng khoảng', () => {
    const o = runTool('calculate_bazi', { profile_id: 'sample-chi' }, env(['sample-chi']))
    const d = (o as { data: { pillars: { hour: unknown }; luck: { start_age?: string; unavailable?: string } } }).data
    expect(String(d.pillars.hour)).toMatch(/không xác định/)
  })
  it('Lịch một ngày & tìm ngày', () => {
    expect(runTool('get_calendar_day', { date: '2024-02-10' }, env([])).ok).toBe(true)
    const f = runTool('find_dates', { purpose: 'xuat-hanh', start_date: '2026-12-01', end_date: '2026-12-31' }, env([]))
    expect(f.ok && (f.data as { top: unknown[] }).top.length).toBe(6)
  })
  it('Tương hợp hai hồ sơ mẫu', () => {
    const o = runTool('compare_profiles', { profile_a_id: 'sample-an', profile_b_id: 'sample-binh', method: 'both', context: 'ban-be' }, env(['sample-an', 'sample-binh']))
    expect(o.ok && (o.data as { methods: unknown[] }).methods.length).toBe(2)
  })
  it('Thuật ngữ', () => {
    const o = runTool('lookup_glossary', { term: 'Can Chi' }, env([]))
    expect(o.ok && (o.data as { entries: { term: string }[] }).entries[0].term).toBe('Can Chi')
  })
})

describe('runTool — đường lỗi & ranh giới', () => {
  it('Công cụ không có trong danh sách cho phép', () => {
    const o = runTool('eval_js', { code: '1' }, env([]))
    expect(o.ok).toBe(false)
  })
  it('Tham số sai schema bị từ chối', () => {
    expect(runTool('get_calendar_day', { date: '2024/02/10' }, env([])).ok).toBe(false)
    expect(runTool('calculate_tuvi', { profile_id: 'sample-an', extra: 1 }, env(['sample-an'])).ok).toBe(false)
  })
  it('Hồ sơ chưa được chia sẻ thì không tính', () => {
    const o = runTool('calculate_bazi', { profile_id: 'sample-an' }, env([]))
    expect(o.ok).toBe(false)
    if (!o.ok) expect(o.error).toMatch(/chưa được người dùng chọn chia sẻ/)
  })
  it('Khoảng tìm ngày quá 90 ngày, ngày không tồn tại', () => {
    expect(runTool('find_dates', { purpose: 'xuat-hanh', start_date: '2026-01-01', end_date: '2026-12-31' }, env([])).ok).toBe(false)
    expect(runTool('get_calendar_day', { date: '2026-02-30' }, env([])).ok).toBe(false)
  })
  it('Không có quẻ đã gieo → không tự gieo quẻ mới', () => {
    const o = runTool('explain_hexagram', { cast_id: 'current' }, env([]))
    expect(o.ok).toBe(false)
    if (!o.ok) expect(o.error).toMatch(/không tự gieo/)
  })
  it('Kết quả công cụ được cắt theo giới hạn', () => {
    const big = serializeOutcome({ ok: true, data: { x: 'a'.repeat(20000) } })
    expect(big.length).toBeLessThanOrEqual(SPEC.limits.maxToolResultChars)
  })
})
