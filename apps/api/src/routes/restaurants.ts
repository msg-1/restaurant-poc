import { Router, Response, NextFunction } from 'express'
import { db } from '../config/db.js'
import { requireStaff, AuthRequest } from '../middleware/auth.js'
import { AppError } from '../middleware/errorHandler.js'

export const restaurantRouter = Router()

// GET /api/restaurants/:id — public restaurant profile (customer uses this on load)
restaurantRouter.get('/:id', async (req, res: Response, next: NextFunction) => {
  try {
    const result = await db.query(
      'SELECT id, name, logo_url, description, address, phone FROM restaurants WHERE id = $1',
      [req.params['id']]
    )
    if (!result.rows[0]) throw new AppError(404, 'Restaurant not found')
    res.json(result.rows[0])
  } catch (err) {
    next(err)
  }
})

// PUT /api/restaurants/:id — update restaurant details (owner only)
restaurantRouter.put('/:id', requireStaff, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (req.user!.restaurantId !== req.params['id']) throw new AppError(403, 'Forbidden')

    const { name, description, address, phone, logoUrl } = req.body as {
      name?: string
      description?: string
      address?: string
      phone?: string
      logoUrl?: string
    }

    const result = await db.query(
      `UPDATE restaurants
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           address = COALESCE($3, address),
           phone = COALESCE($4, phone),
           logo_url = COALESCE($5, logo_url)
       WHERE id = $6
       RETURNING id, name, logo_url, description, address, phone`,
      [name, description, address, phone, logoUrl, req.params['id']]
    )
    res.json(result.rows[0])
  } catch (err) {
    next(err)
  }
})
