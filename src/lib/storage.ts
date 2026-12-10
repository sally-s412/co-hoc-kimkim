/** Lưu trữ cục bộ trên thiết bị (đồng bộ mã hoá tuỳ chọn: src/sync). Có dự phòng bộ nhớ tạm nếu trình duyệt chặn localStorage. */
import { useSyncExternalStore } from 'react'

const PREFIX = 'kimkim.v1.'
const mem = new Map<string, string>()
let available = true
try {
  const k = PREFIX + '__test'
  window.localStorage.setItem(k, '1')
  window.localStorage.removeItem(k)
} catch {
  available = false
}
export const storageAvailable = () => available

const listeners = new Set<() => void>()
const keyListeners = new Set<(key: string) => void>()
/** Theo dõi khoá nào vừa được ghi (dùng cho đồng bộ). */
export function onWrite(fn: (key: string) => void) {
  keyListeners.add(fn)
  return () => { keyListeners.delete(fn) }
}
const cache = new Map<string, unknown>()

function rawGet(key: string): string | null {
  if (!available) return mem.get(key) ?? null
  try {
    return window.localStorage.getItem(PREFIX + key)
  } catch {
    return mem.get(key) ?? null
  }
}
function rawSet(key: string, val: string | null) {
  if (val === null) mem.delete(key)
  else mem.set(key, val)
  if (!available) return
  try {
    if (val === null) window.localStorage.removeItem(PREFIX + key)
    else window.localStorage.setItem(PREFIX + key, val)
  } catch {
    /* hết dung lượng hoặc bị chặn — vẫn giữ trong bộ nhớ */
  }
}

export function read<T>(key: string, fallback: T): T {
  if (cache.has(key)) return cache.get(key) as T
  const raw = rawGet(key)
  let v: T = fallback
  if (raw) {
    try {
      v = JSON.parse(raw) as T
    } catch {
      v = fallback
    }
  }
  cache.set(key, v)
  return v
}

export function write<T>(key: string, value: T | null) {
  if (value === null) {
    cache.delete(key)
    rawSet(key, null)
  } else {
    cache.set(key, value)
    rawSet(key, JSON.stringify(value))
  }
  listeners.forEach((l) => l())
  keyListeners.forEach((l) => l(key))
}

export function clearAll() {
  const keys: string[] = []
  if (available) {
    try {
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i)
        if (k?.startsWith(PREFIX)) keys.push(k)
      }
      keys.forEach((k) => window.localStorage.removeItem(k))
    } catch {
      /* ignore */
    }
  }
  mem.clear()
  cache.clear()
  listeners.forEach((l) => l())
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useStored<T>(key: string, fallback: T): [T, (v: T | null) => void] {
  const v = useSyncExternalStore(subscribe, () => read(key, fallback))
  return [v, (nv: T | null) => write(key, nv)]
}

export const uid = () => {
  const b = new Uint8Array(8)
  crypto.getRandomValues(b)
  return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')
}

/** Ghi nhận một bản ghi đã xoá (để đồng bộ không "hồi sinh" nó từ máy khác). */
export const TOMBSTONES_KEY = 'sync.tombstones'
export function markDeleted(id: string) {
  const t = read<Record<string, number>>(TOMBSTONES_KEY, {})
  write(TOMBSTONES_KEY, { ...t, [id]: Date.now() })
}
