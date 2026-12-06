import { Suspense, lazy, useEffect, type ReactNode } from 'react'
import { HashRouter, NavLink, Route, Routes, useLocation, Link } from 'react-router-dom'
import { IcBook, IcCalendar, IcChart, IcExplore, IcToday } from './design-system/icons'
import { Seal } from './design-system/art'
import { ToastProvider } from './design-system/ui'
import Home from './pages/Home'
import { ExploreHub, LasoHub, LichHub } from './pages/Hubs'
import IChingPage, { HexagramLibrary } from './pages/IChing'
import XamPage from './pages/Xam'
import { ProfileEditor, ProfileList } from './pages/Profiles'
const TuviPage = lazy(() => import('./pages/Tuvi'))
import BaziPage from './pages/Bazi'
import CompatPage from './pages/Compat'
import { CalendarPage, ConvertPage } from './pages/Calendar'
import ChonNgayPage from './pages/ChonNgay'
import { JournalEntryPage, JournalPage } from './pages/Journal'
import { AboutPage, GlossaryPage, NotFound } from './pages/About'
import { AssistantProvider, useAssistant } from './ai/assistant'
import { AssistantPanel } from './ai/AssistantPanel'
import KimKimPage from './pages/KimKim'

const NAV = [
  { to: '/', label: 'Hôm nay', icon: IcToday, end: true },
  { to: '/kham-pha', label: 'Khám phá', icon: IcExplore },
  { to: '/la-so', label: 'Lá số', icon: IcChart },
  { to: '/lich', label: 'Lịch', icon: IcCalendar },
  { to: '/so-tay', label: 'Sổ tay', icon: IcBook },
]

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
    const h = document.querySelector('main h1') as HTMLElement | null
    h?.setAttribute('tabindex', '-1')
  }, [pathname])
  return null
}

function Shell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const ai = useAssistant()
  const wide = /^\/(la-so\/(tu-vi|bat-tu|tuong-hop)|lich$|lich\/chon-ngay|kham-pha\/kinh-dich\/thu-vien)/.test(pathname) || pathname === '/'
  const panelOpen = ai.open && ai.isDesktop && pathname !== '/kimkim'
  return (
    <div className={`shell ${panelOpen ? 'with-ai' : ''}`}>
      <a className="skip-link" href="#main">Bỏ qua tới nội dung</a>
      <nav className="side-nav" aria-label="Điều hướng chính">
        <Link to="/" className="brand">
          <Seal size={38} />
          <span className="brand-name">
            KimKim Cổ Học<small>sân đình của những câu hỏi</small>
          </span>
        </Link>
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} className="nav-link">
            <n.icon /> {n.label}
          </NavLink>
        ))}
        <button className={`nav-link nav-ai ${panelOpen ? 'active' : ''}`} onClick={() => (panelOpen ? ai.closeAssistant() : ai.openAssistant())} aria-expanded={panelOpen}>
          <Seal size={22} mood="think" /> Hỏi KimKim
        </button>
        <div className="side-foot stack-sm">
          <Link to="/thuat-ngu">Thuật ngữ</Link>
          <Link to="/gioi-thieu">Giới thiệu · Phương pháp · Quyền riêng tư</Link>
        </div>
      </nav>
      <div className="content-col">
        <header className="topbar">
          <Link to="/" className="brand" aria-label="KimKim Cổ Học — về trang Hôm nay">
            <Seal size={32} />
            <span className="brand-name">KimKim Cổ Học</span>
          </Link>
          <span style={{ flex: 1 }} />
          {pathname !== '/kimkim' && (
            <button className="btn btn-secondary btn-sm topbar-ai" onClick={() => ai.openAssistant()}>
              <Seal size={20} mood="think" /> Hỏi KimKim
            </button>
          )}
        </header>
        <main id="main" className={`page ${wide ? 'wide' : ''}`}>{children}</main>
      </div>
      {panelOpen && (
        <aside className="ai-aside" aria-label="Khung KimKim AI">
          <AssistantPanel variant="panel" />
        </aside>
      )}
      <nav className="bottom-nav" aria-label="Điều hướng chính">
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end}>
            <span className="nav-ico">
              <n.icon />
            </span>
            {n.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

export default function App() {
  return (
    <HashRouter>
      <ToastProvider>
        <AssistantProvider>
        <ScrollTop />
        <Shell>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/kham-pha" element={<ExploreHub />} />
            <Route path="/kham-pha/kinh-dich" element={<IChingPage />} />
            <Route path="/kham-pha/kinh-dich/thu-vien" element={<HexagramLibrary />} />
            <Route path="/kham-pha/kinh-dich/thu-vien/:n" element={<HexagramLibrary />} />
            <Route path="/kham-pha/xin-xam" element={<XamPage />} />
            <Route path="/la-so" element={<LasoHub />} />
            <Route path="/la-so/ho-so" element={<ProfileList />} />
            <Route path="/la-so/ho-so/moi" element={<ProfileEditor />} />
            <Route path="/la-so/ho-so/:id/sua" element={<ProfileEditor />} />
            <Route path="/la-so/tu-vi" element={<Suspense fallback={<div className="empty"><div className="spinner" style={{ margin: '0 auto' }} /><p>Đang mở bộ an sao…</p></div>}><TuviPage /></Suspense>} />
            <Route path="/la-so/bat-tu" element={<BaziPage />} />
            <Route path="/la-so/tuong-hop" element={<CompatPage />} />
            <Route path="/lich" element={<CalendarPage />} />
            <Route path="/lich/doi-ngay" element={<ConvertPage />} />
            <Route path="/lich/chon-ngay" element={<ChonNgayPage />} />
            <Route path="/lich/hub" element={<LichHub />} />
            <Route path="/so-tay" element={<JournalPage />} />
            <Route path="/so-tay/:id" element={<JournalEntryPage />} />
            <Route path="/thuat-ngu" element={<GlossaryPage />} />
            <Route path="/kimkim" element={<KimKimPage />} />
            <Route path="/gioi-thieu" element={<AboutPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Shell>
        </AssistantProvider>
      </ToastProvider>
    </HashRouter>
  )
}
