// Vercel Function — kho đồng bộ mã hoá đầu-cuối (dùng lại server/sync.mjs).
// Lưu trữ: Upstash Redis gắn qua Vercel Marketplace (biến KV_REST_API_URL/KV_REST_API_TOKEN hoặc UPSTASH_REDIS_REST_*).
import { createSyncHandler } from '../../../server/sync.mjs'
import { vercelRoutes } from '../../../server/vercel-adapter.mjs'

const r = vercelRoutes(createSyncHandler({ env: process.env }))
export const GET = r.GET
export const PUT = r.PUT
export const DELETE = r.DELETE
export const OPTIONS = r.OPTIONS
