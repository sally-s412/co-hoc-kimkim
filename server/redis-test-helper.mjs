// Chỉ dùng cho kiểm thử: chạy redis-server tạm và một fetch giả lập REST API của Upstash
// (POST mảng lệnh → { result }), để chạy thật các đoạn Lua ghi nguyên khối.
import { execFileSync, spawn } from 'node:child_process'
import { connect } from 'node:net'

export const hasRedis = (() => {
  try { execFileSync('redis-server', ['--version'], { stdio: 'ignore' }); return true } catch { return false }
})()

function parse(b, i) {
  const nl = b.indexOf('\r\n', i)
  if (nl < 0) return null
  const t = String.fromCharCode(b[i])
  const line = b.toString('utf8', i + 1, nl)
  if (t === '+') return [line, nl + 2]
  if (t === '-') return [{ error: line }, nl + 2]
  if (t === ':') return [Number(line), nl + 2]
  if (t === '$') {
    const n = Number(line)
    if (n < 0) return [null, nl + 2]
    if (b.length < nl + 4 + n) return null
    return [b.toString('utf8', nl + 2, nl + 2 + n), nl + 4 + n]
  }
  if (t === '*') {
    const n = Number(line)
    if (n < 0) return [null, nl + 2]
    const out = []
    let j = nl + 2
    for (let k = 0; k < n; k++) { const r = parse(b, j); if (!r) return null; out.push(r[0]); j = r[1] }
    return [out, j]
  }
  throw new Error('resp')
}

export async function startRedis(token = 'tok') {
  const port = 20000 + Math.floor(Math.random() * 20000)
  const proc = spawn('redis-server', ['--port', String(port), '--save', '', '--appendonly', 'no'], { stdio: 'ignore' })
  const sock = await new Promise((ok, bad) => {
    const attempt = (n) => {
      const s = connect(port, '127.0.0.1')
      s.once('connect', () => ok(s))
      s.once('error', () => (n > 60 ? bad(new Error('redis not starting')) : setTimeout(() => attempt(n + 1), 50)))
    }
    attempt(0)
  })
  let buf = Buffer.alloc(0)
  const waiters = []
  sock.on('data', (d) => {
    buf = Buffer.concat([buf, d])
    for (;;) {
      const r = parse(buf, 0)
      if (!r) break
      buf = buf.subarray(r[1])
      waiters.shift()(r[0])
    }
  })
  const send = (args) => new Promise((ok) => {
    waiters.push(ok)
    sock.write(`*${args.length}\r\n` + args.map((a) => `$${Buffer.byteLength(String(a))}\r\n${a}\r\n`).join(''))
  })
  const fetchImpl = async (_url, init) => {
    if (init.headers.authorization !== `Bearer ${token}`) return new Response('{}', { status: 401 })
    const result = await send(JSON.parse(init.body))
    return new Response(JSON.stringify(result && result.error ? { error: result.error } : { result }))
  }
  const stop = async () => {
    sock.destroy()
    proc.kill()
    await new Promise((r) => proc.once('exit', r))
  }
  return { fetchImpl, stop }
}
