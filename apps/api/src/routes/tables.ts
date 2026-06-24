import { Router, Response, NextFunction } from 'express'
import { v4 as uuid } from 'uuid'
import { db } from '../config/db.js'
import { requireStaff, AuthRequest } from '../middleware/auth.js'
import { AppError } from '../middleware/errorHandler.js'

export const tablesRouter = Router()

// GET /api/tables — list all tables for the restaurant
tablesRouter.get('/', requireStaff, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await db.query(
      `SELECT t.*,
        COUNT(o.id) FILTER (WHERE o.status NOT IN ('paid','cancelled')) AS active_orders
       FROM tables t
       LEFT JOIN orders o ON o.table_id = t.id
       WHERE t.restaurant_id = $1
       GROUP BY t.id
       ORDER BY t.table_number`,
      [req.user!.restaurantId]
    )
    res.json(result.rows)
  } catch (err) {
    next(err)
  }
})

// POST /api/tables — create a new table and generate its QR token
tablesRouter.post('/', requireStaff, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { tableNumber, capacity } = req.body as { tableNumber: string; capacity?: number }
    if (!tableNumber) throw new AppError(400, 'Table number required')

    const qrToken = uuid()

    const result = await db.query(
      `INSERT INTO tables (restaurant_id, table_number, qr_code_token, capacity)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [req.user!.restaurantId, tableNumber, qrToken, capacity ?? 4]
    )
    res.status(201).json(result.rows[0])
  } catch (err) {
    next(err)
  }
})

// DELETE /api/tables/:id — remove a table
tablesRouter.delete('/:id', requireStaff, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await db.query(
      'DELETE FROM tables WHERE id = $1 AND restaurant_id = $2 RETURNING id',
      [req.params['id'], req.user!.restaurantId]
    )
    if (!result.rows[0]) throw new AppError(404, 'Table not found')
    res.json({ deleted: result.rows[0].id })
  } catch (err) {
    next(err)
  }
})
