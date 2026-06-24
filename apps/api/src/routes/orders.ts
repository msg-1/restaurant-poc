import { Router, Response, NextFunction } from 'express'
import { db } from '../config/db.js'
import { requireStaff, requireCustomerSession, AuthRequest } from '../middleware/auth.js'
import { AppError } from '../middleware/errorHandler.js'
import { emitNewOrder, emitOrderStatusChange } from '../services/socket.js'
import type { Server } from 'socket.io'

export const ordersRouter = Router()

let _io: Server

export function setIO(io: Server) {
  _io = io
}

// POST /api/orders — customer places an order
ordersRouter.post('/', requireCustomerSession, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { items, notes } = req.body as {
      items: Array<{ menuItemId: string; quantity: number; customizationNotes?: string }>
      notes?: string
    }
    if (!items?.length) throw new AppError(400, 'Order must have at least one item')

    const client = await db.connect()
    try {
      await client.query('BEGIN')

      // Fetch prices for all items
      const ids = items.map((i) => i.menuItemId)
      const menuResult = await client.query(
        'SELECT id, name, price, is_available FROM menu_items WHERE id = ANY($1)',
        [ids]
      )
      const menuMap = new Map(menuResult.rows.map((r) => [r.id, r]))

      for (const item of items) {
        const menuItem = menuMap.get(item.menuItemId)
        if (!menuItem) throw new AppError(400, `Item ${item.menuItemId} not found`)
        if (!menuItem.is_available) throw new AppError(400, `${menuItem.name} is not available`)
      }

      const totalAmount = items.reduce((sum, item) => {
        const menuItem = menuMap.get(item.menuItemId)!
        return sum + menuItem.price * item.quantity
      }, 0)

      const orderResult = await client.query(
        `INSERT INTO orders (restaurant_id, table_id, customer_id, total_amount, notes)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [req.user!.restaurantId, (req as any).tableId ?? null, req.user!.id, totalAmount, notes ?? null]
      )
      const order = orderResult.rows[0]

      for (const item of items) {
        const menuItem = menuMap.get(item.menuItemId)!
        await client.query(
          `INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price, customization_notes)
           VALUES ($1, $2, $3, $4, $5)`,
          [order.id, item.menuItemId, item.quantity, menuItem.price, item.customizationNotes ?? null]
        )
      }

      // Create a conversation thread for this order
      await client.query(
        'INSERT INTO conversations (restaurant_id, order_id, customer_id) VALUES ($1, $2, $3)',
        [req.user!.restaurantId, order.id, req.user!.id]
      )

      await client.query('COMMIT')

      const fullOrder = await getOrderById(order.id)
      if (_io) emitNewOrder(_io, req.user!.restaurantId, fullOrder)

      res.status(201).json(fullOrder)
    } catch (err) {
      await client.query('ROLLBACK')
      throw err
    } finally {
      client.release()
    }
  } catch (err) {
    next(err)
  }
})

// GET /api/orders — list active orders for the restaurant (staff)
ordersRouter.get('/', requireStaff, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { status } = req.query as { status?: string }
    const params: (string | undefined)[] = [req.user!.restaurantId]
    let statusFilter = ''
    if (status) {
      params.push(status)
      statusFilter = `AND o.status = $${params.length}`
    }

    const result = await db.query(
      `SELECT o.*, t.table_number,
         json_agg(
           json_build_object(
             'id', oi.id,
             'menuItemId', oi.menu_item_id,
             'menuItemName', m.name,
             'quantity', oi.quantity,
             'unitPrice', oi.unit_price,
             'customizationNotes', oi.customization_notes,
             'status', oi.status
           ) ORDER BY oi.created_at
         ) AS items
       FROM orders o
       JOIN tables t ON t.id = o.table_id
       JOIN order_items oi ON oi.order_id = o.id
       JOIN menu_items m ON m.id = oi.menu_item_id
       WHERE o.restaurant_id = $1 ${statusFilter}
       GROUP BY o.id, t.table_number
       ORDER BY o.created_at DESC`,
      params
    )
    res.json(result.rows)
  } catch (err) {
    next(err)
  }
})

// GET /api/orders/:id — single order detail
ordersRouter.get('/:id', async (req, res: Response, next: NextFunction) => {
  try {
    const order = await getOrderById(req.params['id'])
    if (!order) throw new AppError(404, 'Order not found')
    res.json(order)
  } catch (err) {
    next(err)
  }
})

// PUT /api/orders/:id/status — staff updates order status
ordersRouter.put('/:id/status', requireStaff, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { status } = req.body as { status: string }
    const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'served', 'paid', 'cancelled']
    if (!validStatuses.includes(status)) throw new AppError(400, 'Invalid status')

    const result = await db.query(
      `UPDATE orders
       SET status = $1, updated_at = NOW()
       WHERE id = $2 AND restaurant_id = $3
       RETURNING *`,
      [status, req.params['id'], req.user!.restaurantId]
    )
    if (!result.rows[0]) throw new AppError(404, 'Order not found')

    if (_io) emitOrderStatusChange(_io, req.params['id']!, status)

    res.json(result.rows[0])
  } catch (err) {
    next(err)
  }
})

async function getOrderById(orderId: string) {
  const result = await db.query(
    `SELECT o.*, t.table_number,
       json_agg(
         json_build_object(
           'id', oi.id,
           'menuItemId', oi.menu_item_id,
           'menuItemName', m.name,
           'quantity', oi.quantity,
           'unitPrice', oi.unit_price,
           'customizationNotes', oi.customization_notes,
           'status', oi.status
         ) ORDER BY oi.created_at
       ) AS items
     FROM orders o
     JOIN tables t ON t.id = o.table_id
     JOIN order_items oi ON oi.order_id = o.id
     JOIN menu_items m ON m.id = oi.menu_item_id
     WHERE o.id = $1
     GROUP BY o.id, t.table_number`,
    [orderId]
  )
  return result.rows[0] ?? null
}
