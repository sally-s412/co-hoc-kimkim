/**
 * Kim Kim tiên sinh — avatar nhân vật.
 *
 * TRẠNG THÁI ASSET: TẠM. Bộ minh hoạ 2.5D chính thức CHƯA được tạo (xem docs/ASSET_BRIEF.md, src/brand/assets.manifest.json).
 * - Nếu có ảnh gốc trong `src/brand/local/` (thư mục bị .gitignore để ảnh riêng không lên repo công khai),
 *   avatar dùng ảnh đó và gắn nhãn "ảnh tạm".
 * - Nếu không có, hiển thị khung chờ trung tính, ghi rõ chưa có asset — không thay bằng emoji hay hình chó chung chung.
 */
import { SRC, type Mood } from './mascotAssets'
export type { Mood }

export function Mascot({ size = 40, mood = 'smile', ring = true, label }: { size?: number; mood?: Mood; ring?: boolean; label?: string }) {
  const src = SRC[mood]
  const alt = label ?? ''
  return (
    <span
      className={`mascot ${ring ? 'mascot-ring' : ''} ${src ? '' : 'mascot-missing'}`}
      style={{ width: size, height: size }}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      title={src ? 'Kim Kim tiên sinh (ảnh tạm, chờ bộ minh hoạ chính thức)' : 'Chưa có asset Kim Kim tiên sinh'}
    >
      {src ? <img src={src} alt="" width={size} height={size} draggable={false} /> : <span className="mascot-ph">KK</span>}
    </span>
  )
}
