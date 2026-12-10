import { useProfiles, SAMPLE_PROFILES, type Profile } from '../profiles/profiles'
import { useSettings } from '../lib/settings'

/** Hồ sơ dùng cho Lời tiên sinh: hồ sơ chính đã chọn → hồ sơ đầu tiên của bạn → (tuỳ chọn) hồ sơ mẫu. */
export function usePrimaryProfile(override?: string | null): { profile?: Profile; own: Profile[]; isSample: boolean } {
  const [own] = useProfiles()
  const [s] = useSettings()
  const all = [...own, ...SAMPLE_PROFILES]
  const byId = (id?: string | null) => (id ? all.find((p) => p.id === id) : undefined)
  const profile = byId(override) ?? byId(s.primaryProfileId) ?? own[0]
  return { profile, own, isSample: !!profile?.sample }
}
