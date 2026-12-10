/** Kim Kim tiên sinh — avatar nhân vật (ảnh KimKim cắt nền, xem docs/ASSET_BRIEF.md). */
import { SRC, type Mood } from './mascotAssets'
export type { Mood }

export function Mascot({ size = 40, mood = 'smile', ring = true, label }: { size?: number; mood?: Mood; ring?: boolean; label?: string }) {
  const src = SRC[mood]
  const alt = label ?? ''
  return (
    <span
      className={`mascot ${ring ? 'mascot-ring' : ''}`}
      style={{ width: size, height: size }}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      title="Kim Kim tiên sinh"
    >
      <img src={src} alt="" width={size} height={size} draggable={false} />
    </span>
  )
}
