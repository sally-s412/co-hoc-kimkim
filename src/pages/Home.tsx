import { Link } from 'react-router-dom'
import { Courtyard, Seal } from '../design-system/art'
import { IcCalendar, IcChart, IcCoin, IcExplore, IcHexagram, IcNext, IcPair, IcPillars, IcSearch, IcStar } from '../design-system/icons'
import { PageHead } from '../design-system/ui'
import { dayInfo, WEEKDAYS } from '../engines/almanac'
import { todayInZone } from '../engines/lunar'
import { CULTURE_READINGS, GREETINGS } from '../content/general'
import { KIND_LABEL, useJournal } from '../journal/journal'

export default function Home() {
  const t = todayInZone()
  const info = dayInfo(t.day, t.month, t.year)
  const [journal] = useJournal()
  const dayIdx = info.jd
  const reading = CULTURE_READINGS[dayIdx % CULTURE_READINGS.length]
  const greeting = GREETINGS[dayIdx % GREETINGS.length]
  const recent = journal.slice(0, 3)

  return (
    <div className="home">
      <PageHead title="Hôm nay" />
      <section className="hero" aria-labelledby="today-heading">
        <div className="hero-art">
          <Courtyard />
        </div>
        <div className="hero-card">
          <div className="hero-date">
            <div>
              <div className="eyebrow">{WEEKDAYS[info.solar.weekday]} · Dương lịch</div>
              <div id="today-heading" className="hero-solar">
                {info.solar.day}/{info.solar.month}/{info.solar.year}
              </div>
            </div>
            <div className="hero-lunar">
              <div className="eyebrow">Âm lịch</div>
              <div className="hero-lunar-day">
                {info.lunar.day}
                <span>/{info.lunar.month}{info.lunar.leap ? ' nhuận' : ''}</span>
              </div>
              <div className="small muted">
                Ngày {info.dayCanChi} · năm {info.yearCanChi}
              </div>
            </div>
          </div>
          <div className="kk-greet">
            <Seal size={40} />
            <p>
              <b>KimKim:</b> {greeting} {info.holidays.length > 0 && <>Hôm nay là <b>{info.holidays[0].name}</b>.</>}{' '}
              {info.god.good ? `Theo lịch cổ, hôm nay là ngày Hoàng đạo (${info.god.name}).` : `Theo lịch cổ, hôm nay là ngày Hắc đạo (${info.god.name}) — chỉ là một tiêu chí tham khảo.`}
            </p>
          </div>
          <Link to="/lich" className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }}>
            Xem chi tiết ngày <IcNext />
          </Link>
        </div>
      </section>

      <section aria-labelledby="paths" className="paths">
        <h2 id="paths" className="sr-only">Bắt đầu từ đâu</h2>
        <Link to="/la-so" className="path path-son">
          <IcChart />
          <span>
            <b>Hiểu mình</b>
            <small>Tử Vi, Bát Tự, tương hợp hai người</small>
          </span>
          <IcNext className="path-arrow" />
        </Link>
        <Link to="/kham-pha" className="path path-ngoc">
          <IcExplore />
          <span>
            <b>Ngẫm việc</b>
            <small>Gieo quẻ Kinh Dịch, xin xăm KimKim</small>
          </span>
          <IcNext className="path-arrow" />
        </Link>
        <Link to="/lich/chon-ngay" className="path path-dong">
          <IcCalendar />
          <span>
            <b>Chọn ngày</b>
            <small>Khai trương, xuất hành, cưới hỏi, nhập trạch</small>
          </span>
          <IcNext className="path-arrow" />
        </Link>
      </section>

      <div className="home-cols">
        <section aria-labelledby="tools">
          <h2 id="tools">Tất cả công cụ</h2>
          <div className="tool-row">
            <Link className="tool" to="/la-so/tu-vi"><IcStar /><b>Tử Vi</b><span>Lá số 12 cung</span></Link>
            <Link className="tool" to="/la-so/bat-tu"><IcPillars /><b>Bát Tự</b><span>Tứ trụ, nhật chủ</span></Link>
            <Link className="tool" to="/la-so/tuong-hop"><IcPair /><b>Tương hợp</b><span>So hai người</span></Link>
            <Link className="tool" to="/kham-pha/kinh-dich"><IcHexagram /><b>Kinh Dịch</b><span>Gieo ba đồng xu</span></Link>
            <Link className="tool" to="/kham-pha/xin-xam"><IcCoin /><b>Xin xăm</b><span>Bộ xăm KimKim</span></Link>
            <Link className="tool" to="/lich"><IcCalendar /><b>Lịch âm</b><span>Ngày, tháng, tiết khí</span></Link>
            <Link className="tool" to="/lich/doi-ngay"><IcSearch /><b>Đổi ngày</b><span>Âm ⇄ Dương</span></Link>
            <Link className="tool" to="/la-so/ho-so"><IcChart /><b>Hồ sơ</b><span>Ngày giờ sinh đã lưu</span></Link>
          </div>
        </section>

        <aside className="stack">
          {recent.length > 0 && (
            <section className="panel" aria-labelledby="recent">
              <h2 id="recent" style={{ fontSize: '1.2rem' }}>Gần đây trong Sổ tay</h2>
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
          <section className="panel reading-card" aria-labelledby="culture">
            <div className="eyebrow">Đọc chậm</div>
            <h2 id="culture" style={{ fontSize: '1.2rem' }}>{reading.title}</h2>
            <p style={{ margin: 0 }}>{reading.body}</p>
          </section>
        </aside>
      </div>
      <p className="small muted" style={{ marginTop: 24 }}>
        KimKim Cổ Học trình bày các phương pháp truyền thống để tham khảo và suy ngẫm — không phải lời tiên đoán chắc chắn, không thay thế tư vấn chuyên môn.
      </p>
    </div>
  )
}
