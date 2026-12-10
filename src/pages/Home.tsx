import { Link, useSearchParams } from 'react-router-dom'
import { Mascot } from '../brand/Mascot'
import { IcCalendar, IcCoin, IcHexagram, IcNext, IcPair, IcPillars, IcSearch, IcStar, IcBook, IcSun } from '../design-system/icons'
import { dayInfo, WEEKDAYS } from '../engines/almanac'
import { KIND_LABEL, useJournal } from '../journal/journal'
import { profileLabel } from '../profiles/profiles'
import { useAssistantScreen } from '../ai/assistant'
import { useSettings } from '../lib/settings'
import { genericDay } from '../insight/engine'
import { localToday, ymdKey } from '../insight/period'
import { useInsight } from '../insight/store'
import { usePrimaryProfile } from '../insight/usePrimary'
import { ThemesList, WordCard } from '../insight/InsightView'
import { useEffect } from 'react'

const TOOLS = [
  { to: '/la-so/tu-vi', icon: IcStar, title: 'Tử Vi', sub: 'Lá số 12 cung' },
  { to: '/la-so/bat-tu', icon: IcPillars, title: 'Bát Tự', sub: 'Bốn trụ, nhật chủ' },
  { to: '/kham-pha/kinh-dich', icon: IcHexagram, title: 'Gieo quẻ', sub: 'Ba đồng xu' },
  { to: '/lich/chon-ngay', icon: IcSearch, title: 'Chọn ngày', sub: 'Theo việc cần làm' },
  { to: '/la-so/chiem-tinh', icon: IcSun, title: 'Chiêm tinh', sub: 'Bản đồ sao' },
  { to: '/la-so/tuong-hop', icon: IcPair, title: 'Tương hợp', sub: 'So hai hồ sơ' },
  { to: '/kham-pha/xin-xam', icon: IcCoin, title: 'Xin xăm', sub: 'Bộ xăm KimKim' },
  { to: '/lich', icon: IcCalendar, title: 'Lịch âm', sub: 'Ngày, tiết khí' },
  { to: '/kham-pha/kinh-dich/thu-vien', icon: IcBook, title: 'Thư viện', sub: '64 quẻ, thuật ngữ' },
]

export default function Home() {
  const [s] = useSettings()
  const [params] = useSearchParams()
  const today = localToday(s.timeZone)
  const info = dayInfo(today.d, today.m, today.y)
  const [journal] = useJournal()
  const { profile, own } = usePrimaryProfile(params.get('mau') ? 'sample-an' : null)
  const insight = useInsight(profile, 'day', today, s.timeZone)
  const recent = journal.slice(0, 3)
  const name = profile && !profile.sample ? profileLabel(profile) : null

  useEffect(() => {
    document.title = 'Hôm nay · KimKim Cổ Học'
  }, [])

  useAssistantScreen(
    {
      screen: 'home',
      title: 'Hôm nay',
      facts: { today: ymdKey(today) },
      prefetch: [{ name: 'get_calendar_day', input: { date: ymdKey(today) } }],
      suggestions: ['Hôm nay theo lịch âm có gì đáng chú ý?', 'Giờ hoàng đạo hôm nay là những giờ nào, nghĩa là gì?', 'Tìm ngày xuất hành trong tháng tới'],
    },
    [info.jd],
  )

  return (
    <div className="home-v2">
      <header className="today-head">
        <Mascot size={52} mood="smile" label="Kim Kim tiên sinh" />
        <div>
          <h1>{name ? `Chào ${name}` : 'Hôm nay'}</h1>
          <div className="sub">
            {WEEKDAYS[info.solar.weekday]}, {info.solar.day}/{info.solar.month}/{info.solar.year} · {info.lunar.day}/{info.lunar.month}{info.lunar.leap ? ' nhuận' : ''} ÂL
          </div>
        </div>
      </header>

      <div className="home2">
        <div className="stack">
          {profile && insight ? (
            <>
              {profile.sample && own.length === 0 && (
                <div className="notice">
                  <div>
                    Bạn đang xem lời nhắn minh hoạ của <b>hồ sơ mẫu</b>. <Link to="/la-so/ho-so/moi?next=%2F">Tạo hồ sơ của bạn</Link> để tiên sinh nói về chính bạn.
                  </div>
                </div>
              )}
              <WordCard insight={insight} profile={profile} />
              <ThemesList insight={insight} />
              <Link className="btn btn-secondary" to="/van-trinh">Xem vận trình tuần & tháng <IcNext /></Link>
            </>
          ) : (
            <section className="word" aria-labelledby="cold-h">
              <div className="word-hero">
                <div className="word-kicker"><Mascot size={30} mood="wink" /> Lời tiên sinh</div>
                <h2 id="cold-h">Ta chưa biết bạn là ai</h2>
                <p className="word-msg">“{genericDay(today).message}”</p>
              </div>
              <div className="word-body">
              <p className="small muted">Ngày sinh chỉ lưu trên máy bạn. Không cần tài khoản. Không rõ giờ sinh vẫn tạo được — phần cần giờ sẽ được để ngỏ.</p>
              <div className="btn-row">
                <Link className="btn btn-primary" to="/la-so/ho-so/moi?next=%2F">Tạo hồ sơ của tôi</Link>
                <Link className="btn btn-ghost" to="/?mau=1">Xem thử với hồ sơ mẫu</Link>
              </div>
              </div>
            </section>
          )}
        </div>

        <div className="stack col-side">
          <section aria-labelledby="cal-h">
            <h2 id="cal-h" className="section-title">Lịch hôm nay</h2>
            <Link to="/lich" className="cal-strip">
              <span className="cal-num"><span><b>{info.lunar.day}</b><small>th {info.lunar.month}{info.lunar.leap ? 'N' : ''} ÂL</small></span></span>
              <span className="cal-meta">
                <strong>Ngày {info.dayCanChi}</strong> · tháng {info.monthCanChi} · năm {info.yearCanChi}
                <br />
                {info.god.good ? 'Hoàng đạo' : 'Hắc đạo'} ({info.god.name}) · trực {info.truc} · tiết {info.solarTerm.name}
                {info.holidays.length > 0 && (<><br /><b>{info.holidays.map((h) => h.name).join(' · ')}</b></>)}
              </span>
            </Link>
          </section>

          <nav aria-labelledby="tools-h">
            <h2 id="tools-h" className="section-title">Công cụ</h2>
            <ul className="tool-grid">
              {TOOLS.map((t) => (
                <li key={t.to}>
                  <Link to={t.to}><t.icon /><b>{t.title}</b><span>{t.sub}</span></Link>
                </li>
              ))}
            </ul>
          </nav>

          {recent.length > 0 && (
            <section aria-labelledby="recent" className="recent">
              <h2 id="recent" className="section-title">Gần đây trong nhật ký</h2>
              <div className="group">
                {recent.map((e) => (
                  <Link key={e.id} className="row" to={`/so-tay/${e.id}`}>
                    <span className="grow">{e.title}<small>{KIND_LABEL[e.kind]} · {new Date(e.createdAt).toLocaleDateString('vi-VN')}</small></span>
                    <IcNext width={18} />
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
      <p className="small muted home-foot" style={{ marginTop: 24 }}>
        KimKim Cổ Học trình bày các phương pháp truyền thống để tham khảo và suy ngẫm — không phải lời tiên đoán chắc chắn, không thay thế tư vấn chuyên môn.
      </p>
    </div>
  )
}
