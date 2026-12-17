import { Suspense, lazy, useEffect, type ReactElement, type ReactNode, type SVGProps } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation, Link } from 'react-router-dom'
import { IcCalendarCheck, IcChart, IcChat, IcHexagram, IcPerson, IcToday } from './design-system/icons'
import { Seal } from './design-system/art'
import { ToastProvider } from './design-system/ui'
import Home from './pages/Home'
import { GieoQueHub, LasoHub, LichHub } from './pages/Hubs'
import VanTrinhPage from './pages/VanTrinh'
import CuaToiPage from './pages/CuaToi'
import { useApplyTheme } from './lib/settings'
import { useSyncEngine } from './sync/sync'
import IChingPage, { HexagramLibrary } from './pages/IChing'
import XamPage from './pages/Xam'
import { ProfileEditor, ProfileList } from './pages/Profiles'
const TuviPage = lazy(() => import('./pages/Tuvi'))
import BaziPage from './pages/Bazi'
import CompatPage from './pages/Compat'
const ChiemTinhPage = lazy(() => import('./pages/ChiemTinh'))
const MaiHoaPage = lazy(() => import('./pages/MaiHoa'))
import { CalendarPage, ConvertPage } from './pages/Calendar'
import ChonNgayPage from './pages/ChonNgay'
import { JournalEntryPage, JournalPage } from './pages/Journal'
import { AboutPage, GlossaryPage, NotFound } from './pages/About'
import { AssistantProvider, useAssistant } from './ai/assistant'
import { AssistantPanel } from './ai/AssistantPanel'
import KimKimPage from './pages/KimKim'

type TabId = 'home' | 'chon' | 'laso' | 'gieo' | 'me'
const NAV: { id: TabId; to: string; label: string; icon: (p: SVGProps<SVGSVGElement>) => ReactElement }[] = [
  { id: 'home', to: '/', label: 'Hôm nay', icon: IcToday },
  { id: 'chon', to: '/lich/chon-ngay', label: 'Chọn ngày', icon: IcCalendarCheck },
  { id: 'laso', to: '/la-so', label: 'Lá số', icon: IcChart },
  { id: 'gieo', to: '/gieo-que', label: 'Gieo quẻ', icon: IcHexagram },
  { id: 'me', to: '/cua-toi', label: 'Tôi', icon: IcPerson },
]

/** Tab đang hoạt động theo đường dẫn — giữ mọi route cũ, chỉ đổi cách nhóm. */
function tabOf(pathname: string): TabId {
  if (pathname === '/' || pathname.startsWith('/van-trinh')) return 'home'
  if (pathname.startsWith('/lich')) return 'chon'
  if (pathname.startsWith('/gieo-que') || pathname.startsWith('/kham-pha/xin-xam') || pathname.startsWith('/kham-pha/kinh-dich')) return 'gieo'
  if (pathname.startsWith('/cua-toi') || pathname.startsWith('/so-tay') || pathname.startsWith('/la-so/ho-so') || pathname.startsWith('/gioi-thieu') || pathname.startsWith('/thuat-ngu') || pathname.startsWith('/kimkim')) return 'me'
  return 'laso'
}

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
  useApplyTheme()
  useSyncEngine()
  const tab = tabOf(pathname)
  const wide = /^\/(la-so\/(tu-vi|bat-tu|tuong-hop|chiem-tinh)|lich$|lich\/chon-ngay|kham-pha\/kinh-dich\/thu-vien)/.test(pathname) || pathname === '/' || pathname.startsWith('/van-trinh')
  const panelOpen = ai.open && ai.isDesktop && pathname !== '/kimkim'
  return (
    <div className={`shell ${panelOpen ? 'with-ai' : ''} ${pathname === '/' ? 'is-home' : ''}`}>
      <a className="skip-link" href="#main">Bỏ qua tới nội dung</a>
      <nav className="side-nav" aria-label="Điều hướng chính">
        <Link to="/" className="brand">
          <Seal size={38} />
          <span className="brand-name">
            KimKim Cổ Học<small>Hiểu mình. Thuận thời.</small>
          </span>
        </Link>
        {NAV.map((n) => (
          <Link key={n.to} to={n.to} className={`nav-link ${tab === n.id ? 'active' : ''}`} aria-current={tab === n.id ? 'page' : undefined}>
            <n.icon /> {n.label}
          </Link>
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
        <div className={`aurora ${pathname === '/' ? 'aurora-home' : ''}`} aria-hidden="true"><i /><i /><i /><i /><i /></div>
        <header className="topbar">
          <Link to="/" className="brand" aria-label="KimKim Cổ Học — về trang Hôm nay">
            <Seal size={30} />
            <span className="brand-name">KimKim Cổ Học</span>
          </Link>
          <span style={{ flex: 1 }} />
          {pathname !== '/kimkim' && (
            <button className="topbar-ai" onClick={() => ai.openAssistant()}>
              <IcChat /> <span>Hỏi KimKim</span>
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
        <span className="nav-thumb" aria-hidden="true" style={{ transform: `translateX(${NAV.findIndex((n) => n.id === tab) * 100}%)` }} />
        {NAV.map((n) => (
          <Link key={n.to} to={n.to} className={tab === n.id ? 'active' : ''} aria-current={tab === n.id ? 'page' : undefined}>
            <span className="nav-ico">
              <n.icon />
            </span>
            {n.label}
          </Link>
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
            <Route path="/van-trinh" element={<VanTrinhPage />} />
            <Route path="/gieo-que" element={<GieoQueHub />} />
            <Route path="/cua-toi" element={<CuaToiPage />} />
            <Route path="/kham-pha" element={<Navigate to="/la-so" replace />} />
            <Route path="/kham-pha/kinh-dich" element={<IChingPage />} />
            <Route path="/gieo-que/mai-hoa" element={<Suspense fallback={<div className="empty"><div className="spinner" style={{ margin: '0 auto' }} /></div>}><MaiHoaPage /></Suspense>} />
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
            <Route path="/la-so/chiem-tinh" element={<Suspense fallback={<div className="empty"><div className="spinner" style={{ margin: '0 auto' }} /><p>Đang tính vị trí các hành tinh…</p></div>}><ChiemTinhPage /></Suspense>} />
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
