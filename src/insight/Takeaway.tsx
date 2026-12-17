/** Thẻ "Tóm tắt cho bạn" ở đầu trang kết quả: vài ý chính bằng lời thường + việc nên làm tiếp. */
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { BRANCHES, branchesCombine, branchesTriple } from '../engines/canchi'

export function Takeaway({ title, items, actions }: { title: string; items: { k: string; text: ReactNode }[]; actions?: ReactNode }) {
  return (
    <section className="takeaway" aria-label="Tóm tắt cho bạn">
      <span className="k">Tóm tắt cho bạn</span>
      <h2>{title}</h2>
      <ul>
        {items.map((it, i) => (
          <li key={i}><i aria-hidden="true">{i + 1}</i><span><b>{it.k}</b> {it.text}</span></li>
        ))}
      </ul>
      {actions && <div className="btn-row">{actions}</div>}
    </section>
  )
}

export const ChonNgayLink = ({ profileId }: { profileId?: string }) => (
  <Link className="btn hero-btn" to={`/lich/chon-ngay${profileId ? `?p=${profileId}` : ''}`}>Tìm ngày tốt theo lá số</Link>
)

/** Các chi ngày hợp (lục hợp, tam hợp) với nhật chi. */
export function friendlyBranches(natal: number): string[] {
  const out: string[] = []
  for (let b = 0; b < 12; b++) if (b !== natal && (branchesCombine(b, natal) || branchesTriple(b, natal))) out.push(BRANCHES[b])
  return out
}

/** Liên tưởng truyền thống của ngũ hành — chỉ để tham khảo. */
export const ELEMENT_HINT: Record<string, string> = {
  'Mộc': 'màu xanh lá, cây cối, việc học và phát triển',
  'Hỏa': 'màu đỏ, ánh sáng, giao tiếp và vận động',
  'Thổ': 'màu vàng, nâu, sự ổn định và nhà cửa',
  'Kim': 'màu trắng, xám, kỷ luật và sắp xếp',
  'Thủy': 'màu xanh đậm, đen, nghỉ ngơi và suy nghĩ',
}
