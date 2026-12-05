import { useEffect, useMemo, useRef, useState } from 'react'
import { Sheet, Segmented, copyText, downloadBlob, useToast } from '../design-system/ui'
import { IcCopy, IcDownload, IcShare } from '../design-system/icons'

export interface ShareField {
  id: string
  label: string
  value: string
  /** thông tin riêng tư (tên, ngày giờ sinh, câu hỏi) — mặc định ẩn */
  private?: boolean
}
export interface ShareContent {
  kind: string
  title: string
  subtitle?: string
  body?: string
  /** dòng thơ/ trích (giữ xuống dòng) */
  verse?: string[]
  fields: ShareField[]
  /** sơ đồ quẻ: 6 hào dưới→trên (1 dương) */
  hexagram?: number[]
}

/** Liên kết công khai của app (đặt qua VITE_APP_URL khi build); mặc định là địa chỉ đang chạy, bỏ phần #… */
export const appLink = () => (import.meta.env.VITE_APP_URL as string | undefined) || `${location.origin}${location.pathname}`

type Format = 'square' | 'portrait'
const SIZES: Record<Format, [number, number]> = { square: [1080, 1080], portrait: [1080, 1350] }

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let cur = ''
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w
    if (ctx.measureText(t).width > maxW && cur) {
      lines.push(cur)
      cur = w
    } else cur = t
  }
  if (cur) lines.push(cur)
  return lines
}

export async function renderCard(c: ShareContent, shown: Set<string>, format: Format): Promise<HTMLCanvasElement> {
  try {
    await document.fonts.ready
    await Promise.all([document.fonts.load('600 48px "Noto Serif"'), document.fonts.load('400 30px "Be Vietnam Pro"'), document.fonts.load('600 30px "Be Vietnam Pro"')])
  } catch {
    /* dùng font dự phòng */
  }
  const [W, H] = SIZES[format]
  const cv = document.createElement('canvas')
  cv.width = W
  cv.height = H
  const ctx = cv.getContext('2d')!
  const serif = '"Noto Serif", Georgia, serif'
  const sans = '"Be Vietnam Pro", system-ui, sans-serif'
  // nền giấy dó
  ctx.fillStyle = '#f5ecdd'
  ctx.fillRect(0, 0, W, H)
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = `rgba(160,130,90,${Math.random() * 0.08})`
    ctx.fillRect(Math.random() * W, Math.random() * H, 1.5, 1.5)
  }
  // khung kép
  ctx.strokeStyle = '#963e34'
  ctx.lineWidth = 6
  ctx.strokeRect(40, 40, W - 80, H - 80)
  ctx.strokeStyle = '#ad8546'
  ctx.lineWidth = 2
  ctx.strokeRect(58, 58, W - 116, H - 116)
  // mái ngói nhỏ ở đỉnh
  ctx.fillStyle = '#7b3f31'
  ctx.beginPath()
  ctx.moveTo(W / 2 - 170, 150)
  ctx.quadraticCurveTo(W / 2 - 120, 140, W / 2 - 100, 120)
  ctx.lineTo(W / 2 + 100, 120)
  ctx.quadraticCurveTo(W / 2 + 120, 140, W / 2 + 170, 150)
  ctx.lineTo(W / 2, 92)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#302b26'
  ctx.lineWidth = 3
  ctx.stroke()
  // nhãn loại
  ctx.fillStyle = '#7b5c2a'
  ctx.font = `600 28px ${sans}`
  ctx.textAlign = 'center'
  ctx.fillText(c.kind.toUpperCase(), W / 2, 205)
  let y = 290
  ctx.fillStyle = '#302b26'
  ctx.font = `700 64px ${serif}`
  for (const l of wrap(ctx, c.title, W - 220)) {
    ctx.fillText(l, W / 2, y)
    y += 78
  }
  if (c.subtitle) {
    ctx.font = `500 34px ${sans}`
    ctx.fillStyle = '#963e34'
    for (const l of wrap(ctx, c.subtitle, W - 240)) {
      ctx.fillText(l, W / 2, y)
      y += 46
    }
  }
  y += 16
  if (c.hexagram) {
    const lw = 300, lh = 30, gap = 20
    const top = y + 10
    for (let i = 5; i >= 0; i--) {
      const yy = top + (5 - i) * (lh + gap)
      ctx.fillStyle = '#302b26'
      if (c.hexagram[i]) ctx.fillRect(W / 2 - lw / 2, yy, lw, lh)
      else {
        ctx.fillRect(W / 2 - lw / 2, yy, lw * 0.42, lh)
        ctx.fillRect(W / 2 + lw * 0.08, yy, lw * 0.42, lh)
      }
    }
    y = top + 6 * (lh + gap) + 24
  }
  if (c.verse?.length) {
    ctx.font = `italic 500 38px ${serif}`
    ctx.fillStyle = '#302b26'
    for (const v of c.verse) {
      for (const l of wrap(ctx, v, W - 240)) {
        ctx.fillText(l, W / 2, y)
        y += 54
      }
    }
    y += 10
  }
  if (c.body) {
    ctx.font = `400 36px ${sans}`
    ctx.fillStyle = '#4a4138'
    const maxLines = format === 'portrait' ? 7 : 4
    const lines = wrap(ctx, c.body, W - 240)
    lines.slice(0, maxLines).forEach((l, i) => {
      const txt = i === maxLines - 1 && lines.length > maxLines ? l.replace(/\s*\S*$/, '') + '…' : l
      ctx.fillText(txt, W / 2, y)
      y += 52
    })
  }
  const visible = c.fields.filter((f) => shown.has(f.id))
  if (visible.length) {
    y += 20
    ctx.font = `500 30px ${sans}`
    for (const f of visible) {
      if (y > H - 220) break
      ctx.fillStyle = '#5a5046'
      ctx.fillText(`${f.label}: ${f.value}`, W / 2, y)
      y += 42
    }
  }
  // chân thẻ: ấn KimKim + link
  const sy = H - 160
  ctx.fillStyle = '#963e34'
  roundRect(ctx, W / 2 - 34, sy, 68, 68, 14)
  ctx.fill()
  ctx.fillStyle = '#f5ecdd'
  ctx.beginPath()
  ctx.arc(W / 2 - 12, sy + 28, 5, 0, Math.PI * 2)
  ctx.arc(W / 2 + 12, sy + 28, 5, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#f5ecdd'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.arc(W / 2, sy + 38, 11, 0.2 * Math.PI, 0.8 * Math.PI)
  ctx.stroke()
  ctx.fillStyle = '#302b26'
  ctx.font = `700 30px ${serif}`
  ctx.fillText('KimKim Cổ Học', W / 2, H - 60)
  return cv
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

export function ShareSheet({ content, onClose }: { content: ShareContent; onClose: () => void }) {
  const toast = useToast()
  const [format, setFormat] = useState<Format>('portrait')
  const [shown, setShown] = useState<Set<string>>(() => new Set(content.fields.filter((f) => !f.private).map((f) => f.id)))
  const [preview, setPreview] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const key = useMemo(() => [...shown].sort().join(',') + format, [shown, format])

  useEffect(() => {
    let alive = true
    renderCard(content, shown, format).then((cv) => {
      if (!alive) return
      canvasRef.current = cv
      setPreview(cv.toDataURL('image/png'))
    })
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const toBlob = () => new Promise<Blob | null>((res) => canvasRef.current ? canvasRef.current.toBlob(res, 'image/png') : res(null))
  const fname = `kimkim-${content.kind.toLowerCase().replace(/[^a-z0-9]+/gi, '-')}-${format}.png`

  const shareNative = async () => {
    setBusy(true)
    try {
      const blob = await toBlob()
      if (!blob) throw new Error('no image')
      const file = new File([blob], fname, { type: 'image/png' })
      const data: ShareData = { files: [file], title: 'KimKim Cổ Học', text: `${content.title} — KimKim Cổ Học`, url: appLink() }
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share(data)
      } else if (navigator.share) {
        await navigator.share({ title: 'KimKim Cổ Học', text: `${content.title} — xem tại KimKim Cổ Học`, url: appLink() })
        toast('Thiết bị không hỗ trợ gửi ảnh trực tiếp — đã chia sẻ liên kết. Bạn có thể tải ảnh về.')
      } else {
        toast((await downloadBlob(blob, fname)) ? 'Thiết bị không hỗ trợ chia sẻ trực tiếp — ảnh đã được tải về.' : 'Không chia sẻ hay tải được ở đây. Bạn có thể nhấn giữ ảnh xem trước để lưu.')
      }
    } catch (e) {
      if ((e as Error)?.name !== 'AbortError') {
        const blob = await toBlob()
        toast(blob && (await downloadBlob(blob, fname)) ? 'Không mở được bảng chia sẻ — ảnh đã được tải về để bạn gửi.' : 'Không chia sẻ được ở đây. Bạn có thể nhấn giữ ảnh xem trước để lưu.')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <Sheet title="Chia sẻ kết quả" onClose={onClose}>
      <div className="stack">
        <Segmented
          label="Kích thước ảnh"
          value={format}
          onChange={setFormat}
          options={[
            { id: 'portrait', label: 'Dọc 4:5' },
            { id: 'square', label: 'Vuông 1:1' },
          ]}
        />
        <div className="share-preview" style={{ aspectRatio: format === 'square' ? '1' : '4/5' }}>
          {preview ? <img src={preview} alt="Xem trước ảnh chia sẻ" /> : <div className="spinner" aria-label="Đang tạo ảnh" />}
        </div>
        {content.fields.length > 0 && (
          <fieldset className="stack-sm" style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="field-label">Thông tin hiển thị trên ảnh</legend>
            <p className="small muted" style={{ margin: 0 }}>Tên, ngày giờ sinh và câu hỏi riêng được ẩn sẵn. Chỉ bật khi bạn muốn.</p>
            {content.fields.map((f) => (
              <label className="check" key={f.id}>
                <input
                  type="checkbox"
                  checked={shown.has(f.id)}
                  onChange={(e) => {
                    const n = new Set(shown)
                    if (e.target.checked) n.add(f.id)
                    else n.delete(f.id)
                    setShown(n)
                  }}
                />
                <span>
                  {f.label}
                  {f.private && <span className="badge badge-son" style={{ marginLeft: 8 }}>riêng tư</span>}
                  <span className="small muted" style={{ display: 'block' }}>{f.value}</span>
                </span>
              </label>
            ))}
          </fieldset>
        )}
        <div className="btn-row">
          <button className="btn btn-primary" onClick={shareNative} disabled={busy || !preview}>
            <IcShare /> Chia sẻ
          </button>
          <button
            className="btn btn-secondary"
            disabled={!preview}
            onClick={async () => {
              const b = await toBlob()
              if (b) toast((await downloadBlob(b, fname)) ? 'Đã tải ảnh về máy.' : 'Chưa tải được ảnh. Bạn có thể nhấn giữ ảnh xem trước để lưu.')
            }}
          >
            <IcDownload /> Tải ảnh
          </button>
          <button
            className="btn btn-ghost"
            onClick={async () => toast((await copyText(appLink())) ? 'Đã chép liên kết ứng dụng.' : 'Không chép được — hãy chép thủ công: ' + appLink())}
          >
            <IcCopy /> Chép liên kết app
          </button>
        </div>
        <p className="small muted">KimKim không có máy chủ lưu kết quả, nên không tạo đường dẫn riêng cho từng kết quả. Bạn chia sẻ ảnh kèm liên kết tới ứng dụng.</p>
      </div>
    </Sheet>
  )
}
