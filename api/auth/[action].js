// Vercel Function — đăng nhập passkey (dùng lại server/auth.mjs). Lưu trữ: cùng Redis với đồng bộ.
import { createAuthHandler } from '../../server/auth.mjs'
import { vercelRoutes } from '../../server/vercel-adapter.mjs'

const r = vercelRoutes(createAuthHandler({ env: process.env }))
export const GET = r.GET
export const POST = r.POST
export const PUT = r.PUT
export const DELETE = r.DELETE
