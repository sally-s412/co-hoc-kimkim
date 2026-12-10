/** Cài đặt cá nhân: giao diện (riêng từng máy), múi giờ và hồ sơ chính (đồng bộ nếu bật). */
import { useEffect } from 'react'
import { read, useStored, write } from './storage'

export type ThemePref = 'system' | 'light' | 'dark'
export interface Settings {
  theme: ThemePref
  /** múi giờ IANA dùng để xác định "hôm nay", tuần, tháng */
  timeZone: string
  /** hồ sơ dùng cho Lời tiên sinh; trống = hồ sơ đầu tiên của bạn */
  primaryProfileId?: string
  /** lần đổi cuối (đồng bộ múi giờ & hồ sơ chính giữa các máy) */
  updatedAt?: number
}

export const DEFAULT_TZ = 'Asia/Ho_Chi_Minh'
export const DEFAULT_SETTINGS: Settings = { theme: 'system', timeZone: DEFAULT_TZ }
const KEY = 'settings'

export const useSettings = () => {
  const [s, set] = useStored<Settings>(KEY, DEFAULT_SETTINGS)
  const merged = { ...DEFAULT_SETTINGS, ...s }
  return [merged, (patch: Partial<Settings>) => set({ ...merged, ...patch, updatedAt: Date.now() })] as const
}
export const getSettings = (): Settings => ({ ...DEFAULT_SETTINGS, ...read<Settings>(KEY, DEFAULT_SETTINGS) })
export const patchSettings = (patch: Partial<Settings>) => write(KEY, { ...getSettings(), ...patch, updatedAt: Date.now() })

export const TZ_OPTIONS = [
  { id: 'Asia/Ho_Chi_Minh', label: 'Việt Nam (UTC+7)' },
  { id: 'Asia/Bangkok', label: 'Bangkok (UTC+7)' },
  { id: 'Asia/Singapore', label: 'Singapore (UTC+8)' },
  { id: 'Asia/Tokyo', label: 'Tokyo (UTC+9)' },
  { id: 'Australia/Sydney', label: 'Sydney' },
  { id: 'Europe/London', label: 'London' },
  { id: 'Europe/Paris', label: 'Paris / Berlin' },
  { id: 'America/New_York', label: 'New York' },
  { id: 'America/Los_Angeles', label: 'Los Angeles' },
]

/** Áp theme lên <html data-theme> và theme-color. */
export function useApplyTheme() {
  const [s] = useSettings()
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = s.theme === 'dark' || (s.theme === 'system' && mq.matches)
      document.documentElement.dataset.theme = dark ? 'dark' : 'light'
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0e2463' : '#f3f6fc')
    }
    apply()
    mq.addEventListener?.('change', apply)
    return () => mq.removeEventListener?.('change', apply)
  }, [s.theme])
}
