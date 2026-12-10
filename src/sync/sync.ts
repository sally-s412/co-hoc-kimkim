/**
 * Đồng bộ nhiều máy — điều phối trên trình duyệt.
 * Dữ liệu đồng bộ: hồ sơ, nhật ký, bia mộ (bản ghi đã xoá), múi giờ & hồ sơ chính.
 * KHÔNG đồng bộ: giao diện sáng/tối (theo từng máy), quẻ đang mở, đồng ý AI, bộ nhớ đệm Lời tiên sinh (tính lại được).
 */
import { useEffect } from 'react'
import { onWrite, read, TOMBSTONES_KEY, write } from '../lib/storage'
import { API_BASE } from '../ai/client'
import { decryptJson, deriveKeys, encryptJson, normalizeCode, type VaultKeys } from './crypto'
import { mergeSnapshots, sameSnapshot, type Snapshot } from './merge'
import type { Profile } from '../profiles/profiles'
import type { JournalEntry } from '../journal/journal'
import type { Settings } from '../lib/settings'

export const CONFIG_KEY = 'sync.config'
export const STATUS_KEY = 'sync.status'
const WATCHED = new Set(['profiles', 'journal', 'settings', TOMBSTONES_KEY])

export interface SyncConfig { code: string; enabledAt: number; version: number | null }
export type SyncErrorCode = 'network' | 'not_configured' | 'no_vault' | 'forbidden' | 'gone' | 'too_large' | 'rate_limited' | 'decrypt' | 'server'
export interface SyncStatus { state: 'idle' | 'syncing' | 'error'; lastAt?: number; error?: SyncErrorCode; detail?: string }

type Snap = Snapshot<Profile, JournalEntry>

export const ERROR_TEXT: Record<SyncErrorCode, string> = {
  network: 'Không kết nối được máy chủ đồng bộ. Dữ liệu vẫn an toàn trên máy này; sẽ thử lại khi có mạng.',
  not_configured: 'Máy chủ chưa bật tính năng đồng bộ.',
  no_vault: 'Không tìm thấy dữ liệu cho mã này. Kiểm tra lại mã (24 ký tự) trên máy đã bật đồng bộ.',
  forbidden: 'Mã đồng bộ không khớp với dữ liệu trên máy chủ.',
  gone: 'Dữ liệu đồng bộ trên máy chủ đã bị xoá (có thể từ một máy khác).',
  too_large: 'Dữ liệu quá lớn để đồng bộ (giới hạn ~500 KB). Hãy xoá bớt mục nhật ký cũ.',
  rate_limited: 'Đồng bộ quá dày — sẽ thử lại sau ít phút.',
  decrypt: 'Không giải mã được dữ liệu — mã đồng bộ có thể sai.',
  server: 'Máy chủ đồng bộ gặp lỗi tạm thời.',
}

class SyncError extends Error {
  code: SyncErrorCode
  constructor(code: SyncErrorCode) { super(code); this.code = code }
}

const vaultUrl = (k: VaultKeys) => `${API_BASE}/api/sync/vault/${k.vaultId}`
const headers = (k: VaultKeys, json = false) => ({ authorization: `Bearer ${k.authToken}`, ...(json ? { 'content-type': 'application/json' } : {}) })

async function call(input: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(input, { ...init, cache: 'no-store' })
  } catch {
    throw new SyncError('network')
  }
}
function errFrom(r: Response): SyncError {
  if (r.status === 503) return new SyncError('not_configured')
  if (r.status === 403 || r.status === 401) return new SyncError('forbidden')
  if (r.status === 413) return new SyncError('too_large')
  if (r.status === 429) return new SyncError('rate_limited')
  return new SyncError('server')
}

export async function serverSyncEnabled(): Promise<boolean | null> {
  let r: Response
  try {
    r = await fetch(`${API_BASE}/api/sync/health`, { cache: 'no-store' })
  } catch {
    return null // mất mạng
  }
  if (!r.ok) return false
  try {
    return Boolean(((await r.json()) as { enabled?: boolean }).enabled)
  } catch {
    return false // host tĩnh trả về trang HTML: không có máy chủ đồng bộ
  }
}

function localSnapshot(): Snap {
  const s = read<Partial<Settings>>('settings', {})
  return {
    schema: 1,
    profiles: read<Profile[]>('profiles', []),
    journal: read<JournalEntry[]>('journal', []),
    tombstones: read<Record<string, number>>(TOMBSTONES_KEY, {}),
    settings: { timeZone: s.timeZone, primaryProfileId: s.primaryProfileId, updatedAt: s.updatedAt },
  }
}

let applying = false
function applyLocal(m: Snap) {
  const cur = localSnapshot()
  applying = true
  try {
    if (JSON.stringify(cur.profiles) !== JSON.stringify(m.profiles)) write('profiles', m.profiles)
    if (JSON.stringify(cur.journal) !== JSON.stringify(m.journal)) write('journal', m.journal)
    if (JSON.stringify(cur.tombstones) !== JSON.stringify(m.tombstones)) write(TOMBSTONES_KEY, m.tombstones)
    if ((m.settings.updatedAt ?? 0) > (cur.settings.updatedAt ?? 0)) {
      const s = read<Partial<Settings>>('settings', {})
      write('settings', { ...s, timeZone: m.settings.timeZone ?? s.timeZone, primaryProfileId: m.settings.primaryProfileId, updatedAt: m.settings.updatedAt })
    }
  } finally {
    applying = false
  }
}

const getConfig = () => read<SyncConfig | null>(CONFIG_KEY, null)
const setStatus = (s: SyncStatus) => write(STATUS_KEY, s)

async function pull(k: VaultKeys): Promise<{ v: number; snap: Snap } | null> {
  const r = await call(vaultUrl(k), { headers: headers(k) })
  if (r.status === 404) return null
  if (!r.ok) throw errFrom(r)
  const body = (await r.json()) as { v: number; iv: string; data: string }
  try {
    return { v: body.v, snap: await decryptJson<Snap>(k, body) }
  } catch {
    throw new SyncError('decrypt')
  }
}

/** Một vòng đồng bộ: kéo → gộp → ghi máy này → đẩy (thử lại khi xung đột). `create`: được phép tạo kho mới. */
async function runOnce(cfg: SyncConfig, create: boolean): Promise<number> {
  const k = await deriveKeys(cfg.code)
  for (let attempt = 0; attempt < 4; attempt++) {
    const remote = await pull(k)
    if (!remote && !create) throw new SyncError(cfg.version ? 'gone' : 'no_vault')
    const merged = mergeSnapshots(localSnapshot(), remote?.snap ?? null, Date.now())
    applyLocal(merged)
    if (remote && sameSnapshot(merged, remote.snap)) return remote.v
    const blob = await encryptJson(k, merged)
    const r = await call(vaultUrl(k), { method: 'PUT', headers: headers(k, true), body: JSON.stringify({ ...blob, base: remote?.v ?? null }) })
    if (r.status === 409) continue
    if (!r.ok) throw errFrom(r)
    return ((await r.json()) as { v: number }).v
  }
  throw new SyncError('server')
}

let inflight: Promise<void> | null = null
let again = false
export function syncNow(opts: { create?: boolean } = {}): Promise<void> {
  if (inflight) { again = true; return inflight }
  const cfg = getConfig()
  if (!cfg) return Promise.resolve()
  inflight = (async () => {
    setStatus({ ...read<SyncStatus>(STATUS_KEY, { state: 'idle' }), state: 'syncing' })
    try {
      const v = await runOnce(cfg, Boolean(opts.create))
      const now = getConfig()
      if (now?.code === cfg.code) write(CONFIG_KEY, { ...now, version: v })
      setStatus({ state: 'idle', lastAt: Date.now() })
    } catch (e) {
      const code = e instanceof SyncError ? e.code : 'server'
      setStatus({ state: 'error', error: code, lastAt: read<SyncStatus>(STATUS_KEY, { state: 'idle' }).lastAt })
      throw e
    } finally {
      inflight = null
      if (again) { again = false; void syncNow().catch(() => {}) }
    }
  })()
  return inflight
}

/** Bật đồng bộ trên máy này với mã mới (tạo kho). */
export async function enableNew(code: string) {
  write(CONFIG_KEY, { code, enabledAt: Date.now(), version: null } satisfies SyncConfig)
  try { await syncNow({ create: true }) } catch (e) { write(CONFIG_KEY, null); throw e }
}
/** Nối máy này vào kho có sẵn bằng mã. Không tạo kho mới nếu gõ sai mã. */
export async function joinWithCode(input: string) {
  const code = normalizeCode(input)
  if (!code) throw new SyncError('no_vault')
  write(CONFIG_KEY, { code, enabledAt: Date.now(), version: null } satisfies SyncConfig)
  try { await syncNow() } catch (e) { write(CONFIG_KEY, null); throw e }
}
/** Tắt trên máy này (dữ liệu trên máy và trên máy chủ giữ nguyên). */
export function disableHere() {
  write(CONFIG_KEY, null)
  write(STATUS_KEY, null)
}
/** Xoá kho trên máy chủ, rồi tắt trên máy này. Các máy khác sẽ báo "đã bị xoá". */
export async function deleteRemote() {
  const cfg = getConfig()
  if (!cfg) return
  const k = await deriveKeys(cfg.code)
  const r = await call(vaultUrl(k), { method: 'DELETE', headers: headers(k) })
  if (!r.ok) throw errFrom(r)
  disableHere()
}
/** Kho đã bị xoá ở nơi khác: tải dữ liệu máy này lên thành kho mới với cùng mã. */
export async function reupload() {
  const cfg = getConfig()
  if (!cfg) return
  write(CONFIG_KEY, { ...cfg, version: null })
  await syncNow({ create: true })
}
export const errorCode = (e: unknown): SyncErrorCode => (e instanceof SyncError ? e.code : 'server')

/** Gắn ở gốc app: đồng bộ khi mở app, khi quay lại tab, và vài giây sau mỗi thay đổi dữ liệu. */
export function useSyncEngine() {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    let lastVisible = 0
    const quiet = () => {
      const s = read<SyncStatus>(STATUS_KEY, { state: 'idle' })
      return !getConfig() || s.error === 'gone' || s.error === 'forbidden' || s.error === 'no_vault' || s.error === 'decrypt'
    }
    const kick = () => { if (!quiet()) void syncNow().catch(() => {}) }
    kick()
    const off = onWrite((key) => {
      if (applying || !WATCHED.has(key) || quiet()) return
      clearTimeout(timer)
      timer = setTimeout(kick, 3000)
    })
    const onVis = () => {
      if (document.visibilityState !== 'visible' || Date.now() - lastVisible < 20000) return
      lastVisible = Date.now()
      kick()
    }
    document.addEventListener('visibilitychange', onVis)
    window.addEventListener('online', kick)
    return () => { off(); clearTimeout(timer); document.removeEventListener('visibilitychange', onVis); window.removeEventListener('online', kick) }
  }, [])
}
