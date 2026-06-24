import { Router, Request, Response, NextFunction } from 'express'
import { db } from '../config/db.js'
import { requireStaff, AuthRequest } from '../middleware/auth.js'
import { AppError } from '../middleware/errorHandler.js'

export const feedRouter = Router()

// GET /api/feed/:restaurantId — reels-style feed videos for customer
feedRouter.get('/:restaurantId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await db.query(
      'SELECT * FROM feed_videos WHERE restaurant_id = $1 ORDER BY created_at DESC',
      [req.params['restaurantId']]
    )
    res.json(result.rows)
  } catch (err) {
    next(err)
  }
})

// POST /api/feed — staff uploads a feed video
feedRouter.post('/', requireStaff, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { url, thumbnailUrl, caption } = req.body as {
      url: string
      thumbnailUrl?: string
      caption?: string
    }
    if (!url) throw new AppError(400, 'Video url required')

    const result = await db.query(
      `INSERT INTO feed_videos (restaurant_id, url, thumbnail_url, caption, created_by)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [req.user!.restaurantId, url, thumbnailUrl ?? null, caption ?? null, req.user!.id]
    )
    res.status(201).json(result.rows[0])
  } catch (err) {
    next(err)
  }
})

// DELETE /api/feed/:id
feedRouter.delete('/:id', requireStaff, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await db.query(
      'DELETE FROM feed_videos WHERE id = $1 AND restaurant_id = $2 RETURNING id',
      [req.params['id'], req.user!.restaurantId]
    )
    if (!result.rows[0]) throw new AppError(404, 'Video not found')
    res.json({ deleted: result.rows[0].id })
  } catch (err) {
    next(err)
  }
})
