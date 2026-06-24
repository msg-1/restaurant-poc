import { Router, Response, NextFunction } from 'express'
import { db } from '../config/db.js'
import { requireStaff, requireCustomerSession, AuthRequest } from '../middleware/auth.js'
import { AppError } from '../middleware/errorHandler.js'
import { emitMessage } from '../services/socket.js'
import type { Server } from 'socket.io'

export const chatRouter = Router()

let _io: Server

export function setChatIO(io: Server) {
  _io = io
}

// GET /api/chat/:orderId/messages — fetch message history
chatRouter.get('/:orderId/messages', async (req, res: Response, next: NextFunction) => {
  try {
    const result = await db.query(
      `SELECT m.* FROM messages m
       JOIN conversations c ON c.id = m.conversation_id
       WHERE c.order_id = $1
       ORDER BY m.created_at ASC`,
      [req.params['orderId']]
    )
    res.json(result.rows)
  } catch (err) {
    next(err)
  }
})

// POST /api/chat/:orderId/messages — customer sends a message (REST fallback)
chatRouter.post('/:orderId/messages', requireCustomerSession, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { content } = req.body as { content: string }
    if (!content?.trim()) throw new AppError(400, 'Message content required')

    const convResult = await db.query(
      'SELECT id FROM conversations WHERE order_id = $1',
      [req.params['orderId']]
    )
    if (!convResult.rows[0]) throw new AppError(404, 'Conversation not found')
    const conversationId = convResult.rows[0].id

    const result = await db.query(
      `INSERT INTO messages (conversation_id, sender_type, sender_id, content)
       VALUES ($1, 'customer', $2, $3)
       RETURNING *`,
      [conversationId, req.user!.id, content.trim()]
    )
    const message = result.rows[0]
    if (_io) emitMessage(_io, req.params['orderId']!, message)

    res.status(201).json(message)
  } catch (err) {
    next(err)
  }
})

// POST /api/chat/:orderId/messages/staff — staff replies
chatRouter.post('/:orderId/messages/staff', requireStaff, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { content } = req.body as { content: string }
    if (!content?.trim()) throw new AppError(400, 'Message content required')

    const convResult = await db.query(
      'SELECT id FROM conversations WHERE order_id = $1 AND restaurant_id = $2',
      [req.params['orderId'], req.user!.restaurantId]
    )
    if (!convResult.rows[0]) throw new AppError(404, 'Conversation not found')
    const conversationId = convResult.rows[0].id

    const result = await db.query(
      `INSERT INTO messages (conversation_id, sender_type, sender_id, content)
       VALUES ($1, 'staff', $2, $3)
       RETURNING *`,
      [conversationId, req.user!.id, content.trim()]
    )
    const message = result.rows[0]
    if (_io) emitMessage(_io, req.params['orderId']!, message)

    res.status(201).json(message)
  } catch (err) {
    next(err)
  }
})
