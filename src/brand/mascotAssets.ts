/** Kim Kim tiên sinh — ảnh chính thức (tạm thời) do chủ dự án chọn: chú chó KimKim, ảnh cắt nền. */
import avatar from './kimkim-avatar.png'
import portrait from './kimkim.png'

export type Mood = 'smile' | 'think' | 'wink'
/** Hiện chỉ có một ảnh; mọi biểu cảm dùng chung cho đến khi có bộ biểu cảm riêng. */
export const SRC: Record<Mood, string> = { smile: avatar, think: avatar, wink: avatar }
export const MASCOT_STATUS = 'photo' as const
export const mascotPortrait = portrait
