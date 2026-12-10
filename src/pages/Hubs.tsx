import { Link, NavLink } from 'react-router-dom'
import { Stage } from '../design-system/ui'
import { IcCalendar, IcChart, IcCoin, IcGlossary, IcHexagram, IcNext, IcPair, IcPerson, IcPillars, IcSearch, IcStar, IcSun, IcSwap } from '../design-system/icons'
import { KIND_LABEL, useJournal } from '../journal/journal'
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

function Tile({ to, icon, title, desc }: { to: string; icon: React.ReactNode; title: string; desc: string }) {
  return (
    <Link to={to} className="tile press">
      <span className="tile-ico">{icon}</span>
      <b>{title}</b>
      <span>{desc}</span>
    </Link>
  )
}

export function ExploreHub() {
  return (
    <>
      <Stage scene="pond" title="Khám phá" eyebrow="Hiểu mình · tra cứu">
        <p>Nhập ngày sinh một lần, dùng cho mọi lá số.</p>
      </Stage>
      <div className="group-title">Lá số</div>
      <div className="tiles">
        <Tile to="/la-so/tu-vi" icon={<IcStar />} title="Tử Vi" desc="12 cung, đọc theo chủ đề" />
        <Tile to="/la-so/bat-tu" icon={<IcPillars />} title="Bát Tự" desc="Bốn trụ, nhật chủ, đại vận" />
        <Tile to="/la-so/chiem-tinh" icon={<IcSun />} title="Chiêm tinh" desc="Bản đồ sao, vận hạn ngày" />
        <Tile to="/la-so/tuong-hop" icon={<IcPair />} title="Tương hợp" desc="So hai hồ sơ, từng hệ riêng" />
      </div>
      <div className="group-title">Lịch</div>
      <div className="group">
        <Link className="row" to="/lich"><IcCalendar /><span className="grow">Lịch âm<small>Can chi, tiết khí, ngày lễ, giờ Hoàng đạo</small></span><IcNext width={18} /></Link>
        <Link className="row" to="/lich/chon-ngay"><IcSearch /><span className="grow">Chọn ngày<small>Theo việc cần làm, có lý do từng ngày</small></span><IcNext width={18} /></Link>
        <Link className="row" to="/lich/doi-ngay"><IcSwap /><span className="grow">Đổi ngày âm ⇄ dương<small>Có tháng nhuận, 1900–2100</small></span><IcNext width={18} /></Link>
      </div>
      <div className="group-title">Thư viện</div>
      <div className="group">
        <Link className="row" to="/kham-pha/kinh-dich/thu-vien"><IcChart /><span className="grow">64 quẻ Kinh Dịch<small>Cấu trúc và ý nghĩa khái quát</small></span><IcNext width={18} /></Link>
        <Link className="row" to="/thuat-ngu"><IcGlossary /><span className="grow">Thuật ngữ<small>Giải nghĩa khái niệm cổ học</small></span><IcNext width={18} /></Link>
      </div>
    </>
  )
}

function RitualCard({ to, icon, title, desc, step }: { to: string; icon: React.ReactNode; title: string; desc: string; step: string }) {
  return (
    <Link to={to} className="rite press">
      <span className="rite-ico">{icon}</span>
      <span className="rite-main">
        <small>{step}</small>
        <b>{title}</b>
        <span>{desc}</span>
      </span>
      <IcNext className="rite-arrow" />
    </Link>
  )
}

export function GieoQueHub() {
  const [journal] = useJournal()
  const recent = journal.filter((e) => e.kind === 'iching' || e.kind === 'xam' || e.kind === 'maihoa').slice(0, 5)
  return (
    <>
      <Stage scene="pond" title="Gieo quẻ" eyebrow="Ngẫm việc">
        <p>Giữ một câu hỏi trong đầu, chọn cách gieo. Quẻ đã lưu mở lại nguyên vẹn, không gieo lại.</p>
      </Stage>
      <div className="rites">
        <RitualCard to="/kham-pha/kinh-dich" icon={<IcHexagram />} step="6 lần gieo · ba đồng xu" title="Kinh Dịch" desc="Quẻ chủ, hào động và quẻ biến." />
        <RitualCard to="/kham-pha/xin-xam" icon={<IcCoin />} step="Lắc ống xăm" title="Xin xăm KimKim" desc="Một quẻ thơ lục bát theo chủ đề." />
        <RitualCard to="/gieo-que/mai-hoa" icon={<IcHexagram />} step="Theo giờ hỏi hoặc hai con số" title="Mai Hoa Dịch Số" desc="Quẻ chủ – hỗ – biến, Thể và Dụng." />
      </div>
      <div className="group-title">Lịch sử gieo</div>
      {recent.length ? (
        <div className="group">
          {recent.map((e) => (
            <Link key={e.id} className="row" to={`/so-tay/${e.id}`}>
              <span className="grow">{e.title}<small>{KIND_LABEL[e.kind]} · {new Date(e.createdAt).toLocaleDateString('vi-VN')}</small></span>
              <IcNext width={18} />
            </Link>
          ))}
        </div>
      ) : (
        <p className="small muted">Chưa có quẻ nào được lưu. Sau khi gieo, chọn "Lưu" để giữ lại trong nhật ký.</p>
      )}
    </>
  )
}

export function LasoHub() {
  const [profiles] = useProfiles()
  return (
    <>
      <Stage scene="veranda" title="Lá số" eyebrow="Hiểu mình">
        <p>Nhập ngày giờ sinh một lần, dùng cho Tử Vi, Bát Tự và Tương hợp.</p>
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
