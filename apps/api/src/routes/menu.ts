import { Router, Request, Response, NextFunction } from 'express'
import { db } from '../config/db.js'
import { requireStaff, requireCustomerSession, AuthRequest } from '../middleware/auth.js'
import { AppError } from '../middleware/errorHandler.js'

export const menuRouter = Router()

// GET /api/menu/:restaurantId/categories
menuRouter.get('/:restaurantId/categories', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await db.query(
      'SELECT * FROM categories WHERE restaurant_id = $1 ORDER BY display_order',
      [req.params['restaurantId']]
    )
    res.json(result.rows)
  } catch (err) {
    next(err)
  }
})

// GET /api/menu/:restaurantId/items — full feed with media, grouped by category
menuRouter.get('/:restaurantId/items', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { categoryId } = req.query as { categoryId?: string }

    const params: (string | undefined)[] = [req.params['restaurantId']]
    let categoryFilter = ''
    if (categoryId) {
      params.push(categoryId)
      categoryFilter = `AND m.category_id = $${params.length}`
    }

    const result = await db.query(
      `SELECT
         m.*,
         c.name AS category_name,
         COALESCE(
           json_agg(
             json_build_object(
               'id', med.id,
               'url', med.url,
               'type', med.type,
               'thumbnailUrl', med.thumbnail_url,
               'displayOrder', med.display_order
             ) ORDER BY med.display_order
           ) FILTER (WHERE med.id IS NOT NULL),
           '[]'
         ) AS media
       FROM menu_items m
       LEFT JOIN categories c ON c.id = m.category_id
       LEFT JOIN menu_item_media med ON med.menu_item_id = m.id
       WHERE m.restaurant_id = $1 ${categoryFilter}
       GROUP BY m.id, c.name
       ORDER BY m.is_featured DESC, m.created_at DESC`,
      params
    )
    res.json(result.rows)
  } catch (err) {
    next(err)
  }
})

// POST /api/menu/items — create menu item (staff)
menuRouter.post('/items', requireStaff, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name, description, price, categoryId, isFeatured } = req.body as {
      name: string
      description?: string
      price: number
      categoryId?: string
      isFeatured?: boolean
    }
    if (!name || price == null) throw new AppError(400, 'Name and price required')

    const result = await db.query(
      `INSERT INTO menu_items (restaurant_id, category_id, name, description, price, is_featured)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [req.user!.restaurantId, categoryId ?? null, name, description ?? null, price, isFeatured ?? false]
    )
    res.status(201).json(result.rows[0])
  } catch (err) {
    next(err)
  }
})

// PUT /api/menu/items/:id — update menu item (staff)
menuRouter.put('/items/:id', requireStaff, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name, description, price, categoryId, isAvailable, isFeatured } = req.body as {
      name?: string
      description?: string
      price?: number
      categoryId?: string
      isAvailable?: boolean
      isFeatured?: boolean
    }

    const result = await db.query(
      `UPDATE menu_items
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           price = COALESCE($3, price),
           category_id = COALESCE($4, category_id),
           is_available = COALESCE($5, is_available),
           is_featured = COALESCE($6, is_featured)
       WHERE id = $7 AND restaurant_id = $8
       RETURNING *`,
      [name, description, price, categoryId, isAvailable, isFeatured, req.params['id'], req.user!.restaurantId]
    )
    if (!result.rows[0]) throw new AppError(404, 'Item not found')
    res.json(result.rows[0])
  } catch (err) {
    next(err)
  }
})

// DELETE /api/menu/items/:id (staff)
menuRouter.delete('/items/:id', requireStaff, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await db.query(
      'DELETE FROM menu_items WHERE id = $1 AND restaurant_id = $2 RETURNING id',
      [req.params['id'], req.user!.restaurantId]
    )
    if (!result.rows[0]) throw new AppError(404, 'Item not found')
    res.json({ deleted: result.rows[0].id })
  } catch (err) {
    next(err)
  }
})

// POST /api/menu/items/:id/media — attach image/video to a dish (staff)
menuRouter.post('/items/:id/media', requireStaff, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { url, type, thumbnailUrl, displayOrder } = req.body as {
      url: string
      type: 'image' | 'video'
      thumbnailUrl?: string
      displayOrder?: number
    }
    if (!url || !type) throw new AppError(400, 'url and type required')

    const result = await db.query(
      `INSERT INTO menu_item_media (menu_item_id, url, type, thumbnail_url, display_order)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [req.params['id'], url, type, thumbnailUrl ?? null, displayOrder ?? 0]
    )
    res.status(201).json(result.rows[0])
  } catch (err) {
    next(err)
  }
})

// POST /api/menu/items/:id/like — customer likes a dish
menuRouter.post('/items/:id/like', requireCustomerSession, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await db.query(
      `INSERT INTO dish_likes (menu_item_id, customer_id)
       VALUES ($1, $2)
       ON CONFLICT (menu_item_id, customer_id) DO NOTHING`,
      [req.params['id'], req.user!.id]
    )
    await db.query(
      'UPDATE menu_items SET likes_count = (SELECT COUNT(*) FROM dish_likes WHERE menu_item_id = $1) WHERE id = $1',
      [req.params['id']]
    )
    const result = await db.query('SELECT likes_count FROM menu_items WHERE id = $1', [req.params['id']])
    res.json({ likesCount: result.rows[0].likes_count })
  } catch (err) {
    next(err)
  }
})

// DELETE /api/menu/items/:id/like — customer unlikes
menuRouter.delete('/items/:id/like', requireCustomerSession, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await db.query(
      'DELETE FROM dish_likes WHERE menu_item_id = $1 AND customer_id = $2',
      [req.params['id'], req.user!.id]
    )
    await db.query(
      'UPDATE menu_items SET likes_count = (SELECT COUNT(*) FROM dish_likes WHERE menu_item_id = $1) WHERE id = $1',
      [req.params['id']]
    )
    const result = await db.query('SELECT likes_count FROM menu_items WHERE id = $1', [req.params['id']])
    res.json({ likesCount: result.rows[0].likes_count })
  } catch (err) {
    next(err)
  }
})

// POST /api/menu/categories — create category (staff)
menuRouter.post('/categories', requireStaff, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name, displayOrder } = req.body as { name: string; displayOrder?: number }
    if (!name) throw new AppError(400, 'Name required')

    const result = await db.query(
      'INSERT INTO categories (restaurant_id, name, display_order) VALUES ($1, $2, $3) RETURNING *',
      [req.user!.restaurantId, name, displayOrder ?? 0]
    )
    res.status(201).json(result.rows[0])
  } catch (err) {
    next(err)
  }
})
