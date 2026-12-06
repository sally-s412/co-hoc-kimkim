import { Link } from 'react-router-dom'
import { Seal } from '../design-system/art'
import { CourtyardScene, GateScene, PondScene, VerandaScene } from '../design-system/scenes'
import { IcCalendar, IcChart, IcCoin, IcHexagram, IcNext, IcPair, IcPillars, IcSearch, IcStar, IcBook } from '../design-system/icons'
import { PageHead } from '../design-system/ui'
import { dayInfo, WEEKDAYS } from '../engines/almanac'
import { todayInZone } from '../engines/lunar'
import { CULTURE_READINGS, GREETINGS } from '../content/general'
import { KIND_LABEL, useJournal } from '../journal/journal'
import { profileLabel, useProfiles } from '../profiles/profiles'
import { useAssistantScreen } from '../ai/assistant'

const PATHS = [
  { to: '/la-so', title: 'Hiểu mình', desc: 'Lập lá số Tử Vi, Bát Tự; so hai người.', cta: 'Bắt đầu từ ngày sinh', art: VerandaScene, tone: 'son' },
  { to: '/kham-pha', title: 'Ngẫm việc', desc: 'Gieo quẻ Kinh Dịch hoặc xin một quẻ xăm cho điều đang nghĩ.', cta: 'Đặt một câu hỏi', art: PondScene, tone: 'ngoc' },
  { to: '/lich/chon-ngay', title: 'Chọn ngày', desc: 'Khai trương, xuất hành, cưới hỏi, về nhà mới.', cta: 'Tìm ngày cho một việc', art: GateScene, tone: 'dong' },
] as const

export default function Home() {
  const t = todayInZone()
  const info = dayInfo(t.day, t.month, t.year)
  const [journal] = useJournal()
  const [profiles] = useProfiles()
  const reading = CULTURE_READINGS[info.jd % CULTURE_READINGS.length]
  const greeting = GREETINGS[info.jd % GREETINGS.length]
  const recent = journal.slice(0, 3)
  const me = profiles[0]

  useAssistantScreen(
    {
      screen: 'home',
      title: 'Hôm nay',
      facts: { today: `${t.year}-${t.month}-${t.day}` },
      prefetch: [{ name: 'get_calendar_day', input: { date: `${t.year}-${String(t.month).padStart(2, '0')}-${String(t.day).padStart(2, '0')}` } }],
      suggestions: ['Hôm nay theo lịch âm có gì đáng chú ý?', 'Giờ hoàng đạo hôm nay là những giờ nào, nghĩa là gì?', 'Tìm ngày xuất hành trong tháng tới'],
    },
    [info.jd],
  )

  return (
    <div className="home">
      <PageHead title="Hôm nay" />
      <section className="home-hero" aria-labelledby="today-heading">
        <div className="home-hero-art">
          <CourtyardScene preserveAspectRatio="xMinYMid slice" />
        </div>
        <div className="day-slip">
          <div className="day-slip-top">
            <div>
              <div className="eyebrow">{WEEKDAYS[info.solar.weekday]}</div>
              <div id="today-heading" className="day-slip-solar">{info.solar.day} tháng {info.solar.month}, {info.solar.year}</div>
            </div>
            <div className="day-slip-lunar" aria-label={`Âm lịch ngày ${info.lunar.day} tháng ${info.lunar.month}`}>
              <span className="num">{info.lunar.day}</span>
              <span className="mo">tháng {info.lunar.month}{info.lunar.leap ? ' nhuận' : ''} ÂL</span>
            </div>
          </div>
          <p className="day-slip-meta">
            Ngày {info.dayCanChi} · năm {info.yearCanChi}
            {info.holidays.length > 0 && <> · <b>{info.holidays[0].name}</b></>}
          </p>
          <div className="kk-greet">
            <Seal size={34} />
            <p>
              {greeting} {info.god.good ? `Lịch cổ ghi hôm nay là ngày Hoàng đạo (${info.god.name}).` : `Lịch cổ ghi hôm nay là ngày Hắc đạo (${info.god.name}) — một tiêu chí để tham khảo, không phải điềm báo.`}
            </p>
          </div>
          <Link to="/lich" className="btn btn-ghost btn-sm">Xem trọn ngày hôm nay <IcNext /></Link>
        </div>
      </section>

      <section aria-labelledby="paths-h" className="gates">
        <h2 id="paths-h" className="section-title">Hôm nay bạn muốn…</h2>
        <div className="gate-row">
          {PATHS.map((p) => (
            <Link key={p.to} to={p.to} className={`gate gate-${p.tone}`}>
              <span className="gate-art" aria-hidden="true"><p.art title="" /></span>
              <span className="gate-body">
                <b>{p.title}</b>
                <span>{p.desc}</span>
                <span className="gate-cta">{p.cta} <IcNext /></span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <div className="home-cols">
        <div className="stack">
          <section className="quickstart" aria-labelledby="qs-h">
            <h2 id="qs-h" className="section-title">{me ? 'Lá số của bạn' : 'Bắt đầu nhanh'}</h2>
            {me ? (
              <div className="qs-row">
                <Link className="qs" to={`/la-so/tu-vi?p=${me.id}`}><IcStar /> Tử Vi · {profileLabel(me)}</Link>
                <Link className="qs" to={`/la-so/bat-tu?p=${me.id}`}><IcPillars /> Bát Tự · {profileLabel(me)}</Link>
                <Link className="qs" to="/la-so/tuong-hop"><IcPair /> So với một người</Link>
              </div>
            ) : (
              <div className="qs-empty">
                <p>Nhập ngày sinh một lần, dùng lại cho Tử Vi, Bát Tự và Tương hợp. Không cần tài khoản — dữ liệu chỉ ở trên máy bạn.</p>
                <div className="btn-row">
                  <Link className="btn btn-primary" to="/la-so/ho-so/moi?next=%2Fla-so%2Ftu-vi">Tạo lá số của tôi</Link>
                  <Link className="btn btn-ghost" to="/la-so/tu-vi?p=sample-an">Thử hồ sơ mẫu</Link>
                </div>
              </div>
            )}
          </section>

          <nav aria-labelledby="tools-h" className="tool-index">
            <h2 id="tools-h" className="section-title">Mọi công cụ</h2>
            <ul>
              <li><Link to="/la-so/tu-vi"><IcStar /><b>Tử Vi</b><span>lá số 12 cung</span></Link></li>
              <li><Link to="/la-so/bat-tu"><IcPillars /><b>Bát Tự</b><span>bốn trụ, nhật chủ</span></Link></li>
              <li><Link to="/la-so/tuong-hop"><IcPair /><b>Tương hợp</b><span>so hai người</span></Link></li>
              <li><Link to="/kham-pha/kinh-dich"><IcHexagram /><b>Kinh Dịch</b><span>gieo ba đồng xu</span></Link></li>
              <li><Link to="/kham-pha/xin-xam"><IcCoin /><b>Xin xăm</b><span>bộ xăm KimKim</span></Link></li>
              <li><Link to="/lich"><IcCalendar /><b>Lịch âm</b><span>ngày, tiết khí</span></Link></li>
              <li><Link to="/lich/doi-ngay"><IcSearch /><b>Đổi ngày</b><span>âm ⇄ dương</span></Link></li>
              <li><Link to="/la-so/ho-so"><IcChart /><b>Hồ sơ</b><span>ngày giờ sinh đã lưu</span></Link></li>
              <li><Link to="/so-tay"><IcBook /><b>Sổ tay</b><span>điều đã lưu</span></Link></li>
            </ul>
          </nav>
        </div>

        <aside className="stack">
          <section className="do-slip" aria-labelledby="culture">
            <div className="eyebrow">Đọc chậm</div>
            <h2 id="culture">{reading.title}</h2>
            <p>{reading.body}</p>
          </section>
          {recent.length > 0 && (
            <section aria-labelledby="recent" className="recent">
              <h2 id="recent" className="section-title">Gần đây trong Sổ tay</h2>
              <ul className="list">
                {recent.map((e) => (
                  <li key={e.id}>
                    <Link className="list-item" to={`/so-tay/${e.id}`}>
                      <span className="li-main">
                        <span className="li-title">{e.title}</span>
                        <span className="li-sub" style={{ display: 'block' }}>{KIND_LABEL[e.kind]} · {new Date(e.createdAt).toLocaleDateString('vi-VN')}</span>
                      </span>
                      <IcNext width={20} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
      <p className="small muted home-foot">
        KimKim Cổ Học trình bày các phương pháp truyền thống để tham khảo và suy ngẫm — không phải lời tiên đoán chắc chắn, không thay thế tư vấn chuyên môn.
      </p>
    </div>
  )
}
