import { Router } from 'express'

export const ordersRouter = Router()

// POST /api/orders                     — place order (customer)
// GET  /api/orders/:restaurantId       — list all active orders (staff)
// GET  /api/orders/:orderId            — get order detail
// PUT  /api/orders/:orderId/status     — update order status (staff)
ordersRouter.get('/ping', (_req, res) => res.json({ route: 'orders' }))
