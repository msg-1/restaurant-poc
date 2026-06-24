import { Router, Request, Response, NextFunction } from 'express'
import { db } from '../config/db.js'
import { requireStaff, AuthRequest } from '../middleware/auth.js'
import { AppError } from '../middleware/errorHandler.js'

export const storiesRouter = Router()

// GET /api/stories/:restaurantId — active stories for customer feed
storiesRouter.get('/:restaurantId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await db.query(
      `SELECT * FROM stories
       WHERE restaurant_id = $1 AND expires_at > NOW()
       ORDER BY created_at DESC`,
      [req.params['restaurantId']]
    )
    res.json(result.rows)
  } catch (err) {
    next(err)
  }
})

// POST /api/stories — staff creates a story
storiesRouter.post('/', requireStaff, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { mediaUrl, type, caption, expiresInHours } = req.body as {
      mediaUrl: string
      type: 'image' | 'video'
      caption?: string
      expiresInHours?: number
    }
    if (!mediaUrl || !type) throw new AppError(400, 'mediaUrl and type required')

    const hours = expiresInHours ?? 24
    const result = await db.query(
      `INSERT INTO stories (restaurant_id, media_url, type, caption, expires_at, created_by)
       VALUES ($1, $2, $3, $4, NOW() + ($5 || ' hours')::INTERVAL, $6)
       RETURNING *`,
      [req.user!.restaurantId, mediaUrl, type, caption ?? null, hours, req.user!.id]
    )
    res.status(201).json(result.rows[0])
  } catch (err) {
    next(err)
  }
})

// DELETE /api/stories/:id
storiesRouter.delete('/:id', requireStaff, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await db.query(
      'DELETE FROM stories WHERE id = $1 AND restaurant_id = $2 RETURNING id',
      [req.params['id'], req.user!.restaurantId]
    )
    if (!result.rows[0]) throw new AppError(404, 'Story not found')
    res.json({ deleted: result.rows[0].id })
  } catch (err) {
    next(err)
  }
})
