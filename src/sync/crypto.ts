/**
 * Đồng bộ mã hoá đầu-cuối — phần mật mã (Web Crypto, chạy trên trình duyệt và Node ≥ 20).
 *
 * Mã đồng bộ: 15 byte ngẫu nhiên (120 bit), viết bằng Crockford Base32 thành 6 nhóm 4 ký tự.
 * Từ mã, HKDF-SHA256 (salt "kimkim-sync-v1") dẫn xuất:
 *   - vaultId  (info "vault-id", 128 bit, hex)   — tên kho trên máy chủ
 *   - authToken (info "auth", 256 bit, base64url) — máy chủ chỉ lưu SHA-256 của nó
 *   - khoá AES-256-GCM (info "enc")              — KHÔNG bao giờ rời khỏi thiết bị
 * Dữ liệu được mã hoá với IV 96 bit ngẫu nhiên, AAD = vaultId.
 */

const ALPHA = '0123456789ABCDEFGHJKMNPQRSTVWXYZ' // Crockford: không có I L O U
const enc = new TextEncoder()
const dec = new TextDecoder()

export function newSyncCode(): string {
  const b = new Uint8Array(15)
  crypto.getRandomValues(b)
  return formatCode(b)
}

function formatCode(bytes: Uint8Array): string {
  let bits = 0, val = 0, out = ''
  for (const x of bytes) {
    val = (val << 8) | x
    bits += 8
    while (bits >= 5) {
      out += ALPHA[(val >>> (bits - 5)) & 31]
      bits -= 5
    }
  }
  return out.match(/.{4}/g)!.join('-')
}

/** Đọc mã người dùng gõ (không phân biệt hoa thường, bỏ khoảng trắng/gạch, O→0, I/L→1). null nếu sai định dạng. */
export function parseSyncCode(input: string): Uint8Array<ArrayBuffer> | null {
  const s = input.toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1')
  if (s.length !== 24) return null
  const out = new Uint8Array(15)
  let bits = 0, val = 0, i = 0
  for (const ch of s) {
    const v = ALPHA.indexOf(ch)
    if (v < 0) return null
    val = ((val << 5) | v) & 0xffff
    bits += 5
    if (bits >= 8) {
      out[i++] = (val >>> (bits - 8)) & 0xff
      bits -= 8
    }
  }
  return out
}
export const normalizeCode = (input: string) => {
  const b = parseSyncCode(input)
  return b ? formatCode(b) : null
}

const b64 = (u: Uint8Array) => {
  let s = ''
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000))
  return btoa(s)
}
const unb64 = (s: string): Uint8Array<ArrayBuffer> => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))
const b64url = (u: Uint8Array) => b64(u).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const hex = (u: Uint8Array) => Array.from(u, (x) => x.toString(16).padStart(2, '0')).join('')

export interface VaultKeys { vaultId: string; authToken: string; key: CryptoKey }

export async function deriveKeys(code: string): Promise<VaultKeys> {
  const raw = parseSyncCode(code)
  if (!raw) throw new Error('bad_code')
  const ikm = await crypto.subtle.importKey('raw', raw, 'HKDF', false, ['deriveBits', 'deriveKey'])
  const p = (info: string) => ({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode('kimkim-sync-v1'), info: enc.encode(info) })
  const id = new Uint8Array(await crypto.subtle.deriveBits(p('vault-id'), ikm, 128))
  const auth = new Uint8Array(await crypto.subtle.deriveBits(p('auth'), ikm, 256))
  const key = await crypto.subtle.deriveKey(p('enc'), ikm, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
  return { vaultId: hex(id), authToken: b64url(auth), key }
}

export async function encryptJson(keys: VaultKeys, value: unknown): Promise<{ iv: string; data: string }> {
  const iv = new Uint8Array(12)
  crypto.getRandomValues(iv)
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(keys.vaultId) }, keys.key, enc.encode(JSON.stringify(value)))
  return { iv: b64(iv), data: b64(new Uint8Array(ct)) }
}

export async function decryptJson<T>(keys: VaultKeys, blob: { iv: string; data: string }): Promise<T> {
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(blob.iv), additionalData: enc.encode(keys.vaultId) }, keys.key, unb64(blob.data))
  return JSON.parse(dec.decode(pt)) as T
}
