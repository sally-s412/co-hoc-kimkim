// Chạy các handler kiểu Node (req, res) bên trong Vercel Functions dạng Web chuẩn (Request → Response).
// Không phụ thuộc "helpers" của Vercel; thân yêu cầu được đọc đúng một lần.
import { EventEmitter } from 'node:events'

export function toWebHandler(nodeHandler) {
  return async function webHandler(request) {
    const url = new URL(request.url)
    const headers = {}
    request.headers.forEach((v, k) => { headers[k] = v })
    if (!headers.host) headers.host = url.host
    const hasBody = request.method !== 'GET' && request.method !== 'HEAD' && request.body
    const body = hasBody ? Buffer.from(await request.arrayBuffer()) : null

    const req = {
      method: request.method,
      url: url.pathname + url.search,
      headers,
      socket: {},
      async *[Symbol.asyncIterator]() { if (body?.length) yield body },
    }

    const res = new EventEmitter()
    let status = 200
    let outHeaders = {}
    const chunks = []
    res.writableEnded = false
    res.writeHead = (s, h = {}) => { status = s; outHeaders = { ...outHeaders, ...h }; return res }
    res.setHeader = (k, v) => { outHeaders[k.toLowerCase()] = v }
    res.end = (b) => {
      if (res.writableEnded) return res
      if (b !== undefined && b !== null && b !== '') chunks.push(Buffer.isBuffer(b) ? b : Buffer.from(String(b)))
      res.writableEnded = true
      res.emit('close')
      return res
    }
    // trình duyệt huỷ yêu cầu → handler dừng gọi nhà cung cấp
    request.signal?.addEventListener?.('abort', () => { if (!res.writableEnded) res.emit('close') })

    await nodeHandler(req, res)
    if (!res.writableEnded) {
      status = 500
      outHeaders = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
      chunks.length = 0
      chunks.push(Buffer.from(JSON.stringify({ error: { code: 'internal', message: 'Lỗi máy chủ.' } })))
    }
    const noBody = status === 204 || status === 304 || request.method === 'HEAD'
    return new Response(noBody ? null : Buffer.concat(chunks), { status, headers: outHeaders })
  }
}

/** Xuất đủ các phương thức HTTP cho một tệp trong api/. */
export function vercelRoutes(nodeHandler) {
  const h = toWebHandler(nodeHandler)
  return { GET: h, POST: h, PUT: h, DELETE: h, OPTIONS: h }
}
