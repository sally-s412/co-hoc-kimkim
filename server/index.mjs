// KimKim AI — máy chủ nhỏ (Node ≥ 20, không phụ thuộc thư viện ngoài).
// Nhiệm vụ: giữ khoá Gemini API ở biến môi trường, kiểm tra/giới hạn yêu cầu, chuyển tiếp tới Gemini generateContent (function calling).
// Công cụ (tính lá số, lịch…) CHẠY TRÊN TRÌNH DUYỆT; máy chủ chỉ chuyển yêu cầu gọi công cụ đã được kiểm tra về cho trình duyệt.
// Không ghi log nội dung hội thoại, ngày sinh hay câu hỏi. Chỉ log mã lỗi/thời lượng ở mức tổng quát.
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHandler } from './handler.mjs'
import { createSyncHandler, redisEnv } from './sync.mjs'
import { createAuthHandler } from './auth.mjs'

const root = resolve(fileURLToPath(new URL('..', import.meta.url)))
const PORT = Number(process.env.PORT || 8787)
const DIST = join(root, 'dist')
const SERVE_STATIC = process.env.SERVE_STATIC === '1'

const handler = createHandler({ env: process.env })
const syncHandler = createSyncHandler({ env: process.env })
const authHandler = createAuthHandler({ env: process.env })

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon',
}

async function serveStatic(req, res) {
  const url = new URL(req.url, 'http://x')
  let p = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '')
  if (p.endsWith('/')) p += 'index.html'
  let file = join(DIST, p)
  if (!file.startsWith(DIST)) { res.writeHead(403).end(); return }
  try {
    const s = await stat(file)
    if (s.isDirectory()) file = join(file, 'index.html')
  } catch {
    file = join(DIST, 'index.html')
  }
  try {
    const body = await readFile(file)
    const immutable = file.includes(`${join(DIST, 'assets')}`)
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream', 'cache-control': immutable ? 'public, max-age=31536000, immutable' : 'no-cache' })
    res.end(body)
  } catch {
    res.writeHead(404).end('Not found')
  }
}

createServer(async (req, res) => {
  if (req.url?.startsWith('/api/sync/')) return syncHandler(req, res)
  if (req.url?.startsWith('/api/auth/')) return authHandler(req, res)
  if (req.url?.startsWith('/api/')) return handler(req, res)
  if (SERVE_STATIC) return serveStatic(req, res)
  res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('KimKim AI API')
}).listen(PORT, () => {
  console.log(`[kimkim-ai] listening on :${PORT} · provider ${process.env.GEMINI_API_KEY ? 'gemini configured' : 'gemini NOT configured'} · sync ${redisEnv(process.env) ? 'redis' : process.env.SYNC_DIR ? 'file' : 'off'}`)
})
