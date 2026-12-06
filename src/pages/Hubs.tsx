import { Link, NavLink } from 'react-router-dom'
import { Stage } from '../design-system/ui'
import { IcChart, IcCoin, IcHexagram, IcNext, IcPair, IcPerson, IcPillars, IcStar } from '../design-system/icons'
import { useProfiles, SAMPLE_PROFILES } from '../profiles/profiles'

function Entry({ to, icon, title, desc }: { to: string; icon: React.ReactNode; title: string; desc: string }) {
  return (
    <Link to={to} className="entry">
      <span className="entry-ico">{icon}</span>
      <span className="entry-main">
        <b>{title}</b>
        <span>{desc}</span>
      </span>
      <IcNext className="entry-arrow" />
    </Link>
  )
}

export function ExploreHub() {
  return (
    <>
      <Stage scene="pond" title="Khám phá" eyebrow="Ngẫm việc">
        <p>Hai cách để dừng lại, đặt một câu hỏi và nhìn nó từ góc khác. Kết quả chỉ để suy ngẫm — quyết định vẫn là của bạn.</p>
      </Stage>
      <div className="stack">
        <Entry to="/kham-pha/kinh-dich" icon={<IcHexagram />} title="Gieo quẻ Kinh Dịch" desc="Ba đồng xu, sáu lần gieo, từ hào dưới lên. Có quẻ chủ, hào động và quẻ biến." />
        <Entry to="/kham-pha/xin-xam" icon={<IcCoin />} title="Xin xăm KimKim" desc="Chọn chủ đề, lắc ống xăm, đọc một quẻ thơ lục bát do KimKim sáng tác." />
        <Entry to="/kham-pha/kinh-dich/thu-vien" icon={<IcChart />} title="Thư viện 64 quẻ" desc="Tra cứu tên, cấu trúc quẻ trên/dưới và ý nghĩa khái quát." />
      </div>
    </>
  )
}

export function LasoHub() {
  const [profiles] = useProfiles()
  return (
    <>
      <Stage scene="veranda" title="Lá số" eyebrow="Hiểu mình">
        <p>Lập lá số từ ngày giờ sinh. Nhập một lần trong Hồ sơ, dùng lại cho Tử Vi, Bát Tự và Tương hợp.</p>
      </Stage>
      <div className="stack">
        <Entry to="/la-so/tu-vi" icon={<IcStar />} title="Tử Vi" desc="Lá số 12 cung, cung Mệnh – Thân, chính tinh và đọc theo chủ đề." />
        <Entry to="/la-so/bat-tu" icon={<IcPillars />} title="Bát Tự · Tứ Trụ" desc="Bốn trụ năm–tháng–ngày–giờ, nhật chủ, ngũ hành và đại vận." />
        <Entry to="/la-so/tuong-hop" icon={<IcPair />} title="Tương hợp" desc="So hai người theo tuổi Can Chi và theo Bát Tự — từng phương pháp tách riêng." />
        <Entry
          to="/la-so/ho-so"
          icon={<IcPerson />}
          title="Hồ sơ ngày sinh"
          desc={`${profiles.length} hồ sơ của bạn · ${SAMPLE_PROFILES.length} hồ sơ mẫu để thử không cần dữ liệu cá nhân.`}
        />
      </div>
    </>
  )
}

export function LichTabs() {
  return (
    <nav className="subtabs" aria-label="Mục lịch">
      <NavLink to="/lich" end>Lịch</NavLink>
      <NavLink to="/lich/doi-ngay">Đổi ngày</NavLink>
      <NavLink to="/lich/chon-ngay">Chọn ngày</NavLink>
    </nav>
  )
}

export function LichHub() {
  return null
}
