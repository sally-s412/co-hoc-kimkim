// Mô phỏng Vercel trên máy để kiểm thử: phục vụ dist/ và định tuyến /api/** tới các tệp trong api/
// theo đúng quy ước tên tệp của Vercel (kể cả [id].js), gọi hàm GET/POST/... dạng Web chuẩn.
// Dùng: npm run build && PORT=4173 SYNC_DIR=... node scripts/vercel-local.mjs
import { createServer } from 'node:http'
import { readFile, readdir, stat } from 'node:fs/promises'
import { extname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(fileURLToPath(new URL('..', import.meta.url)))
const DIST = join(root, 'dist')
const PORT = Number(process.env.PORT || 4173)

async function walk(dir) {
  const out = []
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) out.push(...(await walk(p)))
    else if (e.name.endsWith('.js') && !e.name.startsWith('_')) out.push(p)
  }
  return out
}
const routes = (await walk(join(root, 'api'))).map((file) => {
  const rel = relative(root, file).split(sep).join('/').replace(/\.js$/, '')
  const re = new RegExp('^/' + rel.split('/').map((s) => (/^\[.+\]$/.test(s) ? '[^/]+' : s.replace(/[.*+?^${}()|\\]/g, '\\$&'))).join('/') + '$')
  return { re, file, static: !rel.includes('[') }
}).sort((a, b) => Number(b.static) - Number(a.static))

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon' }

createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`)
  if (url.pathname.startsWith('/api/')) {
    const route = routes.find((r) => r.re.test(url.pathname))
    if (!route) { res.writeHead(404, { 'content-type': 'text/plain' }).end('NOT_FOUND'); return }
    const mod = await import(pathToFileURL(route.file).href)
    const fn = mod[req.method]
    if (!fn) { res.writeHead(405).end(); return }
    const chunks = []
    for await (const c of req) chunks.push(c)
    const ac = new AbortController()
    res.on('close', () => { if (!res.writableEnded) ac.abort() })
    const headers = new Headers()
    for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v)
    headers.set('x-forwarded-for', req.socket.remoteAddress || '127.0.0.1')
    const request = new Request(url, { method: req.method, headers, body: chunks.length ? Buffer.concat(chunks) : undefined, signal: ac.signal })
    const r = await fn(request)
    const h = {}
    r.headers.forEach((v, k) => { h[k] = v })
    res.writeHead(r.status, h).end(Buffer.from(await r.arrayBuffer()))
    return
  }
  let p = decodeURIComponent(url.pathname)
  if (p.endsWith('/')) p += 'index.html'
  let file = join(DIST, p)
  if (!file.startsWith(DIST)) { res.writeHead(403).end(); return }
  try { if ((await stat(file)).isDirectory()) file = join(file, 'index.html') } catch { file = join(DIST, 'index.html') }
  try {
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' }).end(await readFile(file))
  } catch { res.writeHead(404).end() }
}).listen(PORT, () => console.log(`[vercel-local] :${PORT} · ${routes.length} functions`))
