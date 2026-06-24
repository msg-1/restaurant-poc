import { Router } from 'express'

export const restaurantRouter = Router()

// GET  /api/restaurants/:id     — get restaurant public profile
// PUT  /api/restaurants/:id     — update restaurant (owner only)
restaurantRouter.get('/ping', (_req, res) => res.json({ route: 'restaurants' }))
