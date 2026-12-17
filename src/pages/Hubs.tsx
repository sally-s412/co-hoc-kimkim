import { Link, NavLink } from 'react-router-dom'
import { IcBook, IcClock, IcCoin, IcGlossary, IcHexagram, IcNext, IcPair, IcPerson, IcPillars, IcSparkle, IcStar, IcSun } from '../design-system/icons'
import { KIND_LABEL, useJournal } from '../journal/journal'
import { useProfiles, SAMPLE_PROFILES, profileLabel, profileSummary } from '../profiles/profiles'
import { usePrimaryProfile } from '../insight/usePrimary'

type Hue = 'blue' | 'rose' | 'amber' | 'teal' | 'violet' | 'coral'

function HubTile({ to, icon, title, desc, hue }: { to: string; icon: React.ReactNode; title: string; desc: string; hue: Hue }) {
  return (
    <Link to={to} className={`c-${hue}`}>
      <span className="ico-chip">{icon}</span>
      <b>{title}</b>
      <small>{desc}</small>
    </Link>
  )
}

function HubRow({ to, icon, title, desc, hue }: { to: string; icon: React.ReactNode; title: string; desc: string; hue: Hue }) {
  return (
    <Link to={to} className={`c-${hue}`}>
      <span className="ico-chip sm">{icon}</span>
      <span className="grow"><b>{title}</b><small>{desc}</small></span>
      <IcNext />
    </Link>
  )
}

function PageHead({ title, sub }: { title: string; sub: string }) {
  return (
    <header className="page-head">
      <h1>{title}</h1>
      <p className="sub">{sub}</p>
    </header>
  )
}

export function LasoHub() {
  const [profiles] = useProfiles()
  const { profile } = usePrimaryProfile()
  return (
    <>
      <PageHead title="Lá số" sub="Nhập ngày giờ sinh một lần, xem mọi lá số." />
      <Link to={profile && !profile.sample ? `/la-so/ho-so/${profile.id}/sua` : '/la-so/ho-so/moi?next=%2Fla-so'} className="pick-who press" style={{ marginBottom: 18, textDecoration: 'none', color: 'inherit' }}>
        <span className="ico-chip sm c-blue"><IcPerson /></span>
        <span className="grow">
          <b>{profile && !profile.sample ? profileLabel(profile) : 'Chưa có hồ sơ'}</b>
          <small>{profile && !profile.sample ? profileSummary(profile) : 'Tạo hồ sơ trong 30 giây'}</small>
        </span>
        <IcNext width={18} />
      </Link>
      <div className="hub-grid">
        <HubTile to="/la-so/tu-vi" hue="violet" icon={<IcStar />} title="Tử Vi" desc="12 cung, đọc theo chủ đề" />
        <HubTile to="/la-so/bat-tu" hue="amber" icon={<IcPillars />} title="Bát Tự" desc="Bốn trụ, ngũ hành, đại vận" />
        <HubTile to="/la-so/chiem-tinh" hue="blue" icon={<IcSun />} title="Chiêm tinh" desc="Bản đồ sao, vận hạn ngày" />
        <HubTile to="/la-so/tuong-hop" hue="rose" icon={<IcPair />} title="Tương hợp" desc="So hai người" />
      </div>
      <div className="blk-h"><h2>Thêm</h2></div>
      <div className="hub-list">
        <HubRow to="/van-trinh?ky=week" hue="teal" icon={<IcClock />} title="Vận trình tuần, tháng" desc="Ngày nào thuận, ngày nào nên chậm" />
        <HubRow to="/la-so/ho-so" hue="blue" icon={<IcPerson />} title="Hồ sơ" desc={`${profiles.length} hồ sơ · thêm người thân`} />
        <HubRow to="/kham-pha/kinh-dich/thu-vien" hue="coral" icon={<IcHexagram />} title="64 quẻ Kinh Dịch" desc="Thư viện ý nghĩa" />
        <HubRow to="/thuat-ngu" hue="violet" icon={<IcGlossary />} title="Thuật ngữ" desc="Giải nghĩa từ cổ học" />
      </div>
      {SAMPLE_PROFILES.length > 0 && profiles.length === 0 && <p className="small muted">Chưa muốn nhập? Mở một lá số và chọn hồ sơ mẫu để xem thử.</p>}
    </>
  )
}

export function GieoQueHub() {
  const [journal] = useJournal()
  const recent = journal.filter((e) => e.kind === 'iching' || e.kind === 'xam' || e.kind === 'maihoa').slice(0, 5)
  return (
    <>
      <PageHead title="Gieo quẻ" sub="Giữ một câu hỏi trong đầu, rồi chọn cách gieo." />
      <div className="hub-grid">
        <HubTile to="/kham-pha/kinh-dich" hue="coral" icon={<IcCoin />} title="Kinh Dịch" desc="Gieo 3 đồng xu, 6 lần" />
        <HubTile to="/kham-pha/xin-xam" hue="amber" icon={<IcSparkle />} title="Xin xăm" desc="Một quẻ thơ theo chủ đề" />
        <HubTile to="/gieo-que/mai-hoa" hue="teal" icon={<IcHexagram />} title="Mai Hoa" desc="Theo giờ hoặc 2 con số" />
        <HubTile to="/kham-pha/kinh-dich/thu-vien" hue="violet" icon={<IcBook />} title="64 quẻ" desc="Tra ý nghĩa" />
      </div>
      <div className="blk-h"><h2>Quẻ đã lưu</h2></div>
      {recent.length ? (
        <div className="hub-list">
          {recent.map((e) => (
            <HubRow key={e.id} to={`/so-tay/${e.id}`} hue="coral" icon={<IcHexagram />} title={e.title} desc={`${KIND_LABEL[e.kind]} · ${new Date(e.createdAt).toLocaleDateString('vi-VN')}`} />
          ))}
        </div>
      ) : (
        <p className="small muted">Chưa có quẻ nào được lưu.</p>
      )}
    </>
  )
}

export function LichTabs() {
  return (
    <nav className="subtabs" aria-label="Mục lịch">
      <NavLink to="/lich/chon-ngay">Chọn ngày</NavLink>
      <NavLink to="/lich" end>Lịch tháng</NavLink>
      <NavLink to="/lich/doi-ngay">Đổi ngày</NavLink>
    </nav>
  )
}

export function LichHub() {
  return null
}
