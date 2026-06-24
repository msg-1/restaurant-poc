import { Router } from 'express'

export const feedRouter = Router()

// GET    /api/feed/:restaurantId       — list feed videos (customer)
// POST   /api/feed                     — upload feed video (staff)
// DELETE /api/feed/:id                 — remove feed video (staff)
feedRouter.get('/ping', (_req, res) => res.json({ route: 'feed' }))
