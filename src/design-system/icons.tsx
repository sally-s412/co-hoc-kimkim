/* Bộ icon nét mực, vẽ riêng cho KimKim (stroke 1.7, đầu tròn). */
import type { ReactNode, SVGProps } from 'react'

const I = ({ children, ...p }: SVGProps<SVGSVGElement> & { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    {children}
  </svg>
)
type P = SVGProps<SVGSVGElement>

export const IcToday = (p: P) => (
  <I {...p}>
    <path d="M2.5 10.5c3-1 6-3.2 9.5-6.5 3.5 3.3 6.5 5.5 9.5 6.5" />
    <path d="M4.5 9.6V20h15V9.6" />
    <path d="M9.5 20v-5.5a2.5 2.5 0 0 1 5 0V20" />
    <path d="M2 21h20" />
  </I>
)
export const IcExplore = (p: P) => (
  <I {...p}>
    <rect x="7" y="7" width="10" height="13" rx="2" />
    <path d="M9 7l-.5-3.5M12 7V3M15 7l.6-3.6" />
    <path d="M7 12h10" />
    <circle cx="12" cy="16" r="1.4" />
  </I>
)
export const IcChart = (p: P) => (
  <I {...p}>
    <rect x="3" y="3" width="18" height="18" rx="1.5" />
    <path d="M3 9h18M3 15h18M9 3v18M15 3v18" />
    <rect x="9" y="9" width="6" height="6" fill="currentColor" opacity=".15" />
  </I>
)
export const IcCalendar = (p: P) => (
  <I {...p}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
    <path d="M14.8 13.2a2.6 2.6 0 1 0 0 4.6 3 3 0 0 1 0-4.6z" />
  </I>
)
export const IcBook = (p: P) => (
  <I {...p}>
    <path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z" />
    <path d="M12 6v13.5" />
  </I>
)
export const IcBack = (p: P) => (
  <I {...p}>
    <path d="M15 5l-7 7 7 7" />
  </I>
)
export const IcNext = (p: P) => (
  <I {...p}>
    <path d="M9 5l7 7-7 7" />
  </I>
)
export const IcClose = (p: P) => (
  <I {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </I>
)
export const IcShare = (p: P) => (
  <I {...p}>
    <path d="M12 3v12M7.5 7.5L12 3l4.5 4.5" />
    <path d="M5 12v7.5h14V12" />
  </I>
)
export const IcDownload = (p: P) => (
  <I {...p}>
    <path d="M12 3v12M7.5 10.5L12 15l4.5-4.5" />
    <path d="M5 20h14" />
  </I>
)
export const IcCopy = (p: P) => (
  <I {...p}>
    <rect x="8" y="8" width="12" height="12" rx="2" />
    <path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8" />
  </I>
)
export const IcSave = (p: P) => (
  <I {...p}>
    <path d="M6 3.5h12v17l-6-4-6 4z" />
  </I>
)
export const IcTrash = (p: P) => (
  <I {...p}>
    <path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13" />
  </I>
)
export const IcEdit = (p: P) => (
  <I {...p}>
    <path d="M4 20h4L19 9l-4-4L4 16z" />
    <path d="M13.5 6.5l4 4" />
  </I>
)
export const IcPlus = (p: P) => (
  <I {...p}>
    <path d="M12 5v14M5 12h14" />
  </I>
)
export const IcInfo = (p: P) => (
  <I {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5.5M12 7.6v.1" />
  </I>
)
export const IcWarn = (p: P) => (
  <I {...p}>
    <path d="M12 3.5l9.5 16.5h-19z" />
    <path d="M12 10v4.5M12 17.4v.1" />
  </I>
)
export const IcCheck = (p: P) => (
  <I {...p}>
    <path d="M5 12.5l4.5 4.5L19 7" />
  </I>
)
export const IcCoin = (p: P) => (
  <I {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <rect x="9.5" y="9.5" width="5" height="5" />
  </I>
)
export const IcHexagram = (p: P) => (
  <I {...p}>
    <path d="M4 5h16M4 9h6.5M13.5 9H20M4 13h16M4 17h6.5M13.5 17H20M4 21h16" strokeWidth={1.9} />
  </I>
)
export const IcPerson = (p: P) => (
  <I {...p}>
    <circle cx="12" cy="8" r="3.6" />
    <path d="M4.5 20.5c1-4 4-6 7.5-6s6.5 2 7.5 6" />
  </I>
)
export const IcPair = (p: P) => (
  <I {...p}>
    <circle cx="8.5" cy="8.5" r="3" />
    <circle cx="15.5" cy="8.5" r="3" />
    <path d="M2.5 19.5c.8-3.2 3.2-5 6-5 1.4 0 2.6.4 3.5 1.2.9-.8 2.1-1.2 3.5-1.2 2.8 0 5.2 1.8 6 5" />
  </I>
)
export const IcPillars = (p: P) => (
  <I {...p}>
    <path d="M3 5h18M3 20h18" />
    <path d="M6 5v15M10 5v15M14 5v15M18 5v15" />
  </I>
)
export const IcStar = (p: P) => (
  <I {...p}>
    <path d="M12 3l2.4 5.6 6.1.5-4.6 4 1.4 6-5.3-3.2-5.3 3.2 1.4-6-4.6-4 6.1-.5z" />
  </I>
)
export const IcSearch = (p: P) => (
  <I {...p}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5L20 20" />
  </I>
)
export const IcSwap = (p: P) => (
  <I {...p}>
    <path d="M7 4L3.5 7.5 7 11M3.5 7.5H17M17 13l3.5 3.5L17 20M20.5 16.5H7" />
  </I>
)
export const IcLeaf = (p: P) => (
  <I {...p}>
    <path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15" />
    <path d="M5 19l8-8" />
  </I>
)
export const IcFeedback = (p: P) => (
  <I {...p}>
    <path d="M4 5h16v11H9l-5 4z" />
    <path d="M8 9.5h8M8 12.5h5" />
  </I>
)
export const IcGlossary = (p: P) => (
  <I {...p}>
    <path d="M6 3.5h11.5v17H6A2 2 0 0 1 4 18.5v-13a2 2 0 0 1 2-2z" />
    <path d="M4 18.5a2 2 0 0 1 2-2h11.5M8 8h6" />
  </I>
)
export const IcSun = (p: P) => (
  <I {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
  </I>
)
export const IcBriefcase = (p: P) => (
  <I {...p}>
    <rect x="3" y="7" width="18" height="13" rx="2.5" />
    <path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" />
    <path d="M3 12.5h18" />
  </I>
)
export const IcHeart = (p: P) => (
  <I {...p}>
    <path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z" />
  </I>
)
export const IcWallet = (p: P) => (
  <I {...p}>
    <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3" />
    <rect x="4" y="8" width="16.5" height="11" rx="2.5" />
    <circle cx="16" cy="13.5" r="1.2" />
  </I>
)
export const IcPulse = (p: P) => (
  <I {...p}>
    <path d="M3 12h4l2-5 4 10 2-5h6" />
  </I>
)
export const IcBan = (p: P) => (
  <I {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M8.5 8.5l7 7M15.5 8.5l-7 7" />
  </I>
)
export const IcChat = (p: P) => (
  <I {...p}>
    <path d="M5 18.5V7.5A2.5 2.5 0 0 1 7.5 5h9A2.5 2.5 0 0 1 19 7.5v6a2.5 2.5 0 0 1-2.5 2.5H9z" />
    <path d="M9 10h6M9 13h3.5" />
  </I>
)
export const IcClock = (p: P) => (
  <I {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </I>
)
export const IcShield = (p: P) => (
  <I {...p}>
    <path d="M12 3.5 5 6.2v5.3c0 4.3 2.9 7.6 7 9 4.1-1.4 7-4.7 7-9V6.2z" />
    <path d="m9 12 2.2 2.2L15.5 10" />
  </I>
)
export const IcCalendarCheck = (p: P) => (
  <I {...p}>
    <rect x="4" y="5.5" width="16" height="14.5" rx="2.5" />
    <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
    <path d="m9 15 2 2 4-4" />
  </I>
)
export const IcHome = (p: P) => (
  <I {...p}>
    <path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.5H9v5.5H5.5A1.5 1.5 0 0 1 4 19z" />
  </I>
)
export const IcSparkle = (p: P) => (
  <I {...p}>
    <path d="M12 4.5c.6 3.6 1.9 4.9 5.5 5.5-3.6.6-4.9 1.9-5.5 5.5-.6-3.6-1.9-4.9-5.5-5.5 3.6-.6 4.9-1.9 5.5-5.5z" />
    <path d="M18.5 15.5c.3 1.6.9 2.2 2.5 2.5-1.6.3-2.2.9-2.5 2.5-.3-1.6-.9-2.2-2.5-2.5 1.6-.3 2.2-.9 2.5-2.5z" />
  </I>
)
export const IcHouse = (p: P) => (
  <I {...p}>
    <path d="M3.5 11 12 4.5l8.5 6.5" />
    <path d="M6 9.5V20h12V9.5" />
    <path d="M10 20v-5h4v5" />
  </I>
)
export const IcRing = (p: P) => (
  <I {...p}>
    <circle cx="12" cy="14" r="6" />
    <path d="m9.5 4.5 2.5 3 2.5-3" />
  </I>
)
export const IcPen = (p: P) => (
  <I {...p}>
    <path d="M14.5 5.5 18.5 9.5 9 19H5v-4z" />
    <path d="M4 21h16" />
  </I>
)
export const IcCar = (p: P) => (
  <I {...p}>
    <path d="M5 16v-4l2-5h10l2 5v4" />
    <path d="M3.5 12h17M4 16h16v2.5H4z" />
    <circle cx="7.5" cy="14" r=".6" />
    <circle cx="16.5" cy="14" r=".6" />
  </I>
)
export const IcShovel = (p: P) => (
  <I {...p}>
    <path d="M14 4.5 19.5 10" />
    <path d="M16.8 7.2 9.5 14.5" />
    <path d="M9.5 14.5 6 18a2.1 2.1 0 0 1-3-3l3.5-3.5z" />
  </I>
)
export const IcPlane = (p: P) => (
  <I {...p}>
    <path d="M3 12.5 21 5l-4.5 15-4-6.5z" />
    <path d="m12.5 13.5 4-4.5" />
  </I>
)
export const IcGrad = (p: P) => (
  <I {...p}>
    <path d="m2.5 9.5 9.5-4.5 9.5 4.5-9.5 4.5z" />
    <path d="M6.5 11.5V16c3 2.2 8 2.2 11 0v-4.5" />
    <path d="M21.5 9.5v5" />
  </I>
)
export const IcStore = (p: P) => (
  <I {...p}>
    <path d="M4 9.5 5.5 4.5h13L20 9.5" />
    <path d="M4 9.5c0 1.4 1.1 2.5 2.7 2.5s2.6-1.1 2.6-2.5c0 1.4 1.1 2.5 2.7 2.5s2.7-1.1 2.7-2.5c0 1.4 1 2.5 2.6 2.5S20 10.9 20 9.5" />
    <path d="M5.5 12v8h13v-8M10 20v-4.5h4V20" />
  </I>
)
