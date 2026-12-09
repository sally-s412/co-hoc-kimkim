/** Nguồn ảnh Kim Kim tiên sinh. Ảnh gốc đặt ở src/brand/local/ (gitignore) — xem docs/ASSET_BRIEF.md. */
export type Mood = 'smile' | 'think' | 'wink'

const files = import.meta.glob('./local/*.{png,jpg,jpeg,webp}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const byName = (n: string) => Object.entries(files).find(([k]) => k.includes(`/${n}.`))?.[1]
export const SRC: Record<Mood, string | undefined> = {
  smile: byName('smile') ?? byName('portrait'),
  think: byName('think') ?? byName('smile') ?? byName('portrait'),
  wink: byName('wink') ?? byName('smile') ?? byName('portrait'),
}
export const hasMascotPhoto = !!SRC.smile
export const MASCOT_STATUS = hasMascotPhoto ? 'temporary-photo' : 'missing'

/** Ảnh lớn cho phần giới thiệu nhân vật (cutout nếu có). */
export const mascotPortrait = byName('portrait')
