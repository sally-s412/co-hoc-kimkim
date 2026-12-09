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

export function ExploreHub() {
  return (
    <>
      <Stage scene="pond" title="Khám phá" eyebrow="Hiểu mình · tra cứu">
        <p>Lá số, lịch và thư viện. Nhập ngày sinh một lần trong Hồ sơ, dùng lại cho mọi công cụ.</p>
      </Stage>
      <div className="group-title">Lá số</div>
      <div className="stack">
        <Entry to="/la-so/tu-vi" icon={<IcStar />} title="Tử Vi" desc="Lá số 12 cung, chạm từng cung để đọc; đọc theo chủ đề." />
        <Entry to="/la-so/bat-tu" icon={<IcPillars />} title="Bát Tự · Tứ Trụ" desc="Bốn trụ, nhật chủ, ngũ hành, thập thần và đại vận." />
        <Entry to="/la-so/tuong-hop" icon={<IcPair />} title="Tương hợp" desc="So hai hồ sơ theo tuổi Can Chi và Bát Tự — từng hệ tách riêng." />
        <div className="entry" aria-disabled="true" style={{ opacity: 0.75 }}>
          <span className="entry-ico"><IcSun /></span>
          <span className="entry-main"><b>Chiêm tinh phương Tây</b><span>Chưa hỗ trợ — cần chọn engine thiên văn (giấy phép) và hệ nhà trước khi làm. Không hiển thị kết quả giả.</span></span>
        </div>
      </div>
      <div className="group-title">Lịch</div>
      <div className="stack">
        <Entry to="/lich" icon={<IcCalendar />} title="Lịch âm" desc="Ngày, tháng, can chi, tiết khí, ngày lễ, giờ Hoàng đạo." />
        <Entry to="/lich/doi-ngay" icon={<IcSwap />} title="Đổi ngày âm ⇄ dương" desc="Có tháng nhuận, 1900–2100." />
        <Entry to="/lich/chon-ngay" icon={<IcSearch />} title="Chọn ngày" desc="Theo mục đích, khoảng ngày và tuổi người liên quan; có lý do từng ngày." />
      </div>
      <div className="group-title">Thư viện</div>
      <div className="stack">
        <Entry to="/kham-pha/kinh-dich/thu-vien" icon={<IcChart />} title="Thư viện 64 quẻ" desc="Tên, cấu trúc quẻ trên/dưới, ý nghĩa khái quát." />
        <Entry to="/thuat-ngu" icon={<IcGlossary />} title="Thuật ngữ" desc="Giải nghĩa dễ hiểu các khái niệm cổ học." />
      </div>
    </>
  )
}

export function GieoQueHub() {
  const [journal] = useJournal()
  const recent = journal.filter((e) => e.kind === 'iching' || e.kind === 'xam').slice(0, 5)
  return (
    <>
      <Stage scene="pond" title="Gieo quẻ" eyebrow="Ngẫm việc">
        <p>Đặt một câu hỏi, chọn phương pháp, gieo và đọc. Kết quả được lưu nguyên vẹn — mở lại lịch sử không gieo lại.</p>
      </Stage>
      <div className="stack">
        <Entry to="/kham-pha/kinh-dich" icon={<IcHexagram />} title="Kinh Dịch · ba đồng xu" desc="Sáu lần gieo từ hào dưới lên (6/7/8/9). Quẻ chủ, hào động, quẻ biến." />
        <Entry to="/kham-pha/xin-xam" icon={<IcCoin />} title="Xin xăm KimKim" desc="Chọn chủ đề, lắc ống xăm, đọc một quẻ thơ lục bát do KimKim sáng tác." />
        <div className="entry" aria-disabled="true" style={{ opacity: 0.75 }}>
          <span className="entry-ico"><IcHexagram /></span>
          <span className="entry-main"><b>Mai Hoa Dịch Số</b><span>Chưa hỗ trợ — là phương pháp lập quẻ khác, cần bộ tính và phiên bản riêng.</span></span>
        </div>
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
