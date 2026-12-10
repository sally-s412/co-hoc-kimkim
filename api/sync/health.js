// Vercel Function — trạng thái đồng bộ (dùng lại server/sync.mjs).
import { createSyncHandler } from '../../server/sync.mjs'
import { vercelRoutes } from '../../server/vercel-adapter.mjs'

const r = vercelRoutes(createSyncHandler({ env: process.env }))
export const GET = r.GET
export const OPTIONS = r.OPTIONS
