import { Router } from 'express'

export const menuRouter = Router()

// GET    /api/menu/:restaurantId/items          — list all items (customer)
// GET    /api/menu/:restaurantId/categories     — list categories
// POST   /api/menu/items                        — create item (staff)
// PUT    /api/menu/items/:id                    — update item (staff)
// DELETE /api/menu/items/:id                    — delete item (staff)
// POST   /api/menu/items/:id/like               — like a dish (customer)
menuRouter.get('/ping', (_req, res) => res.json({ route: 'menu' }))
