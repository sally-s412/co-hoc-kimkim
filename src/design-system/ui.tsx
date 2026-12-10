import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { IcBack, IcClose, IcInfo, IcWarn } from './icons'
import { Seal } from './art'
import { Scene, type SceneName } from './scenes'

// ——— Toast ———
const ToastCtx = createContext<(msg: string) => void>(() => {})
export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null)
  const t = useRef<number | undefined>(undefined)
  const show = useCallback((m: string) => {
    setMsg(m)
    window.clearTimeout(t.current)
    t.current = window.setTimeout(() => setMsg(null), 2800)
  }, [])
  return (
    <ToastCtx.Provider value={show}>
      {children}
      <div aria-live="polite" role="status">
        {msg && <div className="toast">{msg}</div>}
      </div>
    </ToastCtx.Provider>
  )
}
export const useToast = () => useContext(ToastCtx)

// ——— Page head ———
export function PageHead({ title, eyebrow, back, children }: { title: string; eyebrow?: string; back?: { to: string; label: string }; children?: ReactNode }) {
  useEffect(() => {
    document.title = `${title} · KimKim Cổ Học`
  }, [title])
  return (
    <header className="page-head">
      {back && (
        <Link className="backlink" to={back.to}>
          <IcBack /> {back.label}
        </Link>
      )}
      {eyebrow && <div className="eyebrow">{eyebrow}</div>}
      <h1>{title}</h1>
      {children}
    </header>
  )
}

// ——— Sheet (không lồng nhau: chỉ mở 1 sheet một lúc) ———
export const prefersReducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [closing, setClosing] = useState(false)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  // Đóng có chuyển động: chạy hiệu ứng trượt xuống rồi mới gỡ sheet (giảm chuyển động → đóng ngay).
  const requestClose = useCallback(() => {
    if (prefersReducedMotion()) return closeRef.current()
    setClosing((c) => {
      if (!c) window.setTimeout(() => closeRef.current(), 230)
      return true
    })
  }, [])
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    ref.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestClose()
      if (e.key === 'Tab' && ref.current) {
        const f = ref.current.querySelectorAll<HTMLElement>('button, a[href], input, select, textarea, summary, [tabindex]:not([tabindex="-1"])')
        if (!f.length) return
        const first = f[0], last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    // khoá cuộn trang nền nhưng giữ nguyên vị trí (iOS)
    const y = window.scrollY
    const b = document.body.style
    const saved = { overflow: b.overflow, position: b.position, top: b.top, width: b.width }
    Object.assign(b, { overflow: 'hidden', position: 'fixed', top: `-${y}px`, width: '100%' })
    return () => {
      document.removeEventListener('keydown', onKey)
      Object.assign(b, saved)
      window.scrollTo(0, y)
      prev?.focus?.({ preventScroll: true })
    }
  }, [requestClose])
  return (
    <>
      <div className={`sheet-backdrop ${closing ? 'closing' : ''}`} onClick={requestClose} />
      <div className={`sheet ${closing ? 'closing' : ''}`} role="dialog" aria-modal="true" aria-label={title} ref={ref} tabIndex={-1}>
        <div className="sheet-grip" />
        <div className="sheet-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={requestClose} aria-label="Đóng">
            <IcClose />
          </button>
        </div>
        {children}
      </div>
    </>
  )
}

export function Notice({ tone = 'dong', children }: { tone?: 'dong' | 'son' | 'ngoc'; children: ReactNode }) {
  return (
    <div className={`notice ${tone === 'dong' ? '' : 'notice-' + tone}`} role={tone === 'son' ? 'alert' : undefined}>
      {tone === 'son' ? <IcWarn /> : <IcInfo />}
      <div>{children}</div>
    </div>
  )
}

export function Segmented<T extends string>({ value, options, onChange, label, block }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; label: string; block?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null)
  const [thumb, setThumb] = useState<{ x: number; w: number } | null>(null)
  const [ready, setReady] = useState(false)
  useLayoutEffect(() => {
    const el = wrap.current
    if (!el) return
    const measure = () => {
      const on = el.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')
      if (on) setThumb({ x: on.offsetLeft - 4, w: on.offsetWidth })
    }
    measure()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    ro?.observe(el)
    return () => ro?.disconnect()
  }, [value, options.length])
  useEffect(() => {
    if (thumb && !ready) requestAnimationFrame(() => setReady(true))
  }, [thumb, ready])
  return (
    <div className={`segmented ${block ? 'segmented-block' : ''}`} role="group" aria-label={label} ref={wrap}>
      {thumb && <span className="seg-thumb" aria-hidden="true" style={{ width: thumb.w, transform: `translateX(${thumb.x}px)`, transition: ready ? undefined : 'none' }} />}
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** Khung tự co giãn chiều cao mượt khi nội dung bên trong đổi (không nhảy, không reset cuộn). */
export function AutoHeight({ children, className }: { children: ReactNode; className?: string }) {
  const inner = useRef<HTMLDivElement>(null)
  const [h, setH] = useState<number | undefined>(undefined)
  useLayoutEffect(() => {
    const el = inner.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => setH(el.offsetHeight))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div className={`auto-h ${className ?? ''}`} style={{ height: h }}>
      <div ref={inner}>{children}</div>
    </div>
  )
}

export function Disclosure({ title, children, open }: { title: ReactNode; children: ReactNode; open?: boolean }) {
  return (
    <details className="disclosure" open={open}>
      <summary>{title}</summary>
      <div className="disc-body">{children}</div>
    </details>
  )
}

/** KimKim giải thích thêm — nội dung soạn sẵn (không dùng AI ở bản beta). */
export interface Explain {
  simple?: string
  terms?: { term: string; plain: string }[]
  why?: string
  reflect?: string
}
export function KimKimExplains({ explain }: { explain: Explain }) {
  const tabs = [
    explain.simple && { id: 'simple', label: 'Nói dễ hiểu hơn' },
    explain.terms?.length && { id: 'terms', label: 'Thuật ngữ này nghĩa là gì?' },
    explain.why && { id: 'why', label: 'Vì sao có kết quả này?' },
    explain.reflect && { id: 'reflect', label: 'Tôi có thể suy ngẫm điều gì?' },
  ].filter(Boolean) as { id: string; label: string }[]
  const [tab, setTab] = useState<string | null>(null)
  return (
    <section className="kk-explain" aria-label="KimKim giải thích thêm">
      <div className="kk-explain-head">
        <Seal size={36} mood="think" />
        <div>
          <b>KimKim giải thích thêm</b>
          <div className="small muted"><span className="src-tag src-curated">Nội dung KimKim biên soạn</span> không do AI tạo</div>
        </div>
      </div>
      <div className="chips">
        {tabs.map((t) => (
          <button key={t.id} className="chip" aria-pressed={tab === t.id} onClick={() => setTab(tab === t.id ? null : t.id)}>
            {t.label}
          </button>
        ))}
      </div>
      {tab && (
        <div className="kk-explain-body">
          {tab === 'simple' && <p>{explain.simple}</p>}
          {tab === 'why' && <p>{explain.why}</p>}
          {tab === 'reflect' && <p>{explain.reflect}</p>}
          {tab === 'terms' && (
            <dl className="stack-sm" style={{ margin: 0 }}>
              {explain.terms!.map((t) => (
                <div key={t.term}>
                  <dt style={{ fontWeight: 700 }}>{t.term}</dt>
                  <dd style={{ margin: 0 }}>{t.plain}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}
    </section>
  )
}

export function MethodBox({ method, extra }: { method: { label: string; source: string; version: string; id: string }; extra?: string[] }) {
  return (
    <div className="method-box">
      <b>Phương pháp & nguồn</b>
      <ul>
        <li>{method.label} (phiên bản {method.version})</li>
        <li>{method.source}</li>
        {extra?.map((e) => <li key={e}>{e}</li>)}
      </ul>
    </div>
  )
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    try {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand('copy')
      ta.remove()
      return ok
    } catch {
      return false
    }
  }
}

type ClaudeHost = { use: (name: string) => Promise<{ save: (r: { filename: string; data: Blob }) => Promise<unknown> } | null> }

/** Tải tệp: dùng khả năng "downloads" khi chạy trong khung artifact của Claude, nếu không thì tải bằng trình duyệt. */
export async function downloadBlob(blob: Blob, filename: string): Promise<boolean> {
  const host = (window as unknown as { claude?: ClaudeHost }).claude
  if (host?.use) {
    try {
      const d = await host.use('downloads')
      if (d) {
        await d.save({ filename, data: blob })
        return true
      }
    } catch {
      return false
    }
  }
  try {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
    return true
  } catch {
    return false
  }
}

// ——— Sân khấu hoạt động: dải minh hoạ + tiêu đề trên "tờ giấy dó" ———
export function Stage({ scene, title, eyebrow, back, children, compact }: { scene: SceneName; title: string; eyebrow?: string; back?: { to: string; label: string }; children?: ReactNode; compact?: boolean }) {
  useEffect(() => {
    document.title = `${title} · KimKim Cổ Học`
  }, [title])
  return (
    <header className={`stage stage-${scene} ${compact ? 'stage-compact' : ''}`}>
      <div className="stage-art" aria-hidden="true"><Scene name={scene} title="" /></div>
      <div className="stage-slip">
        {back && (
          <Link className="backlink" to={back.to}>
            <IcBack /> {back.label}
          </Link>
        )}
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {children}
      </div>
    </header>
  )
}

/** Nhãn nguồn: dữ liệu tính toán / nội dung biên soạn / văn bản truyền thống / diễn giải AI. */
export function SourceTag({ kind, children }: { kind: 'calc' | 'curated' | 'traditional' | 'ai'; children?: ReactNode }) {
  const label = { calc: 'Dữ liệu từ bộ tính', curated: 'Nội dung KimKim biên soạn', traditional: 'Văn bản truyền thống', ai: 'Diễn giải AI' }[kind]
  return <span className={`src-tag src-${kind}`}>{children ?? label}</span>
}
