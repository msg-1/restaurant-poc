import { Router } from 'express'

export const chatRouter = Router()

// GET  /api/chat/:orderId/messages     — fetch message history
// POST /api/chat/:orderId/messages     — send message (REST fallback; real-time via socket)
chatRouter.get('/ping', (_req, res) => res.json({ route: 'chat' }))
