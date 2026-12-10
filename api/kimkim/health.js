// Vercel Function — KimKim AI (dùng lại server/handler.mjs). Khoá GEMINI_API_KEY đặt trong Environment Variables của Vercel.
import { createHandler } from '../../server/handler.mjs'
import { vercelRoutes } from '../../server/vercel-adapter.mjs'

const r = vercelRoutes(createHandler({ env: process.env }))
export const GET = r.GET
export const POST = r.POST
export const OPTIONS = r.OPTIONS
