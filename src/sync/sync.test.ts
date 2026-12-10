import { describe, expect, it } from 'vitest'
import { decryptJson, deriveKeys, encryptJson, newSyncCode, normalizeCode, parseSyncCode } from './crypto'
import { mergeSnapshots, mergeRecords, TOMBSTONE_TTL, type Snapshot } from './merge'

describe('Mã đồng bộ & mã hoá', () => {
  it('mã 24 ký tự Crockford, 6 nhóm; đọc lại đúng byte', () => {
    for (let i = 0; i < 50; i++) {
      const c = newSyncCode()
      expect(c).toMatch(/^[0-9A-HJKMNP-TV-Z]{4}(-[0-9A-HJKMNP-TV-Z]{4}){5}$/)
      expect(normalizeCode(c)).toBe(c)
      expect(parseSyncCode(c)!.length).toBe(15)
    }
  })
  it('chấp nhận chữ thường, khoảng trắng, O/I/L gõ nhầm; từ chối sai độ dài/ký tự', () => {
    const c = '0123-4567-89AB-CDEF-GHJK-MNPQ'
    expect(normalizeCode('o123 4567 89ab cdef ghjk mnpq')).toBe(c)
    expect(normalizeCode('0I23-4567-89AB-CDEF-GHJK-MNPQ')).toBe(c)
    expect(normalizeCode('0123-4567')).toBeNull()
    expect(normalizeCode('0123-4567-89AB-CDEF-GHJK-MNPU')).toBeNull()
  })
  it('khoá dẫn xuất ổn định theo mã; mã khác → kho khác', async () => {
    const a1 = await deriveKeys('0123-4567-89AB-CDEF-GHJK-MNPQ')
    const a2 = await deriveKeys('0123 4567 89ab cdef ghjk mnpq')
    const b = await deriveKeys('0123-4567-89AB-CDEF-GHJK-MNPR')
    expect(a1.vaultId).toMatch(/^[0-9a-f]{32}$/)
    expect(a1.authToken).toMatch(/^[A-Za-z0-9_-]{43}$/)
    expect(a1.vaultId).toBe(a2.vaultId)
    expect(a1.authToken).toBe(a2.authToken)
    expect(b.vaultId).not.toBe(a1.vaultId)
    expect(a1.authToken).not.toContain(a1.vaultId)
  })
  it('mã hoá/giải mã; IV ngẫu nhiên; sai mã hoặc sửa dữ liệu → không giải mã được', async () => {
    const k = await deriveKeys('0123-4567-89AB-CDEF-GHJK-MNPQ')
    const wrong = await deriveKeys('0123-4567-89AB-CDEF-GHJK-MNPR')
    const value = { profiles: [{ id: 'x', name: 'Nguyễn Văn A', y: 1990 }] }
    const e1 = await encryptJson(k, value)
    const e2 = await encryptJson(k, value)
    expect(e1.iv).not.toBe(e2.iv)
    expect(e1.data).not.toContain('Nguy')
    expect(atob(e1.data)).not.toContain('1990')
    expect(await decryptJson(k, e1)).toEqual(value)
    await expect(decryptJson(wrong, e1)).rejects.toThrow()
    const bytes = Uint8Array.from(atob(e1.data), (c) => c.charCodeAt(0))
    bytes[3] ^= 1
    await expect(decryptJson(k, { iv: e1.iv, data: btoa(String.fromCharCode(...bytes)) })).rejects.toThrow()
  })
  it('dữ liệu lớn (~400 KB) không tràn stack', async () => {
    const k = await deriveKeys(newSyncCode())
    const big = { journal: Array.from({ length: 2000 }, (_, i) => ({ id: String(i), note: 'ghi chép '.repeat(20) })) }
    const e = await encryptJson(k, big)
    expect(e.data.length).toBeGreaterThan(300_000)
    expect(await decryptJson(k, e)).toEqual(big)
  })
})

type R = { id: string; createdAt: number; updatedAt?: number; v?: string }
const snap = (p: R[], j: R[], t: Record<string, number> = {}, s: Snapshot['settings'] = {}): Snapshot<R, R> => ({ schema: 1, profiles: p, journal: j, tombstones: t, settings: s })
const NOW = 1_000

describe('Gộp dữ liệu giữa các máy', () => {
  it('bản sửa sau thắng; bản ghi chỉ có ở một máy được giữ', () => {
    const out = mergeRecords<R>([{ id: 'a', createdAt: 1, updatedAt: 5, v: 'máy A' }, { id: 'b', createdAt: 2 }], [{ id: 'a', createdAt: 1, updatedAt: 9, v: 'máy B' }, { id: 'c', createdAt: 3 }], {})
    expect(out.find((r) => r.id === 'a')!.v).toBe('máy B')
    expect(out.map((r) => r.id).sort()).toEqual(['a', 'b', 'c'])
  })
  it('xoá ở một máy lan sang máy khác; sửa SAU khi xoá thì giữ lại', () => {
    const a = snap([{ id: 'p1', createdAt: 1, updatedAt: 10 }], [], { j1: 20 })
    const b = snap([{ id: 'p1', createdAt: 1, updatedAt: 10 }], [{ id: 'j1', createdAt: 5, updatedAt: 5 }, { id: 'j2', createdAt: 6, updatedAt: 30 }], { j2: 25 })
    const m = mergeSnapshots(a, b, NOW)
    expect(m.journal.map((r) => r.id)).toEqual(['j2']) // j1 bị xoá; j2 sửa (30) sau khi xoá (25) nên giữ
    const b2 = snap([], [{ id: 'j2', createdAt: 6, updatedAt: 30 }], { j2: 25 })
    expect(mergeSnapshots(a, b2, NOW).journal.map((r) => r.id)).toEqual(['j2'])
  })
  it('gộp giao hoán và luỹ đẳng', () => {
    const a = snap([{ id: 'p1', createdAt: 1, updatedAt: 3 }, { id: 'p2', createdAt: 2, updatedAt: 2 }], [{ id: 'j1', createdAt: 9 }], { x: 7 }, { timeZone: 'Asia/Tokyo', updatedAt: 4 })
    const b = snap([{ id: 'p1', createdAt: 1, updatedAt: 3, v: 'khác nội dung' }, { id: 'p3', createdAt: 0 }], [{ id: 'j2', createdAt: 11 }], { p2: 8 }, { timeZone: 'Asia/Ho_Chi_Minh', updatedAt: 2 })
    const ab = mergeSnapshots(a, b, NOW)
    const ba = mergeSnapshots(b, a, NOW)
    expect(ab).toEqual(ba)
    expect(mergeSnapshots(ab, ab, NOW)).toEqual(ab)
    expect(ab.profiles.map((r) => r.id)).toEqual(['p3', 'p1']) // p2 đã xoá
    expect(ab.journal.map((r) => r.id)).toEqual(['j2', 'j1']) // mới nhất trước
    expect(ab.settings.timeZone).toBe('Asia/Tokyo')
  })
  it('bia mộ quá hạn được dọn', () => {
    const m = mergeSnapshots(snap([], [], { old: NOW - TOMBSTONE_TTL - 1, fresh: NOW - 1000 }), null, NOW)
    expect(Object.keys(m.tombstones)).toEqual(['fresh'])
  })
})
