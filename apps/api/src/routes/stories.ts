import { Router } from 'express'

export const storiesRouter = Router()

// GET    /api/stories/:restaurantId    — list active stories (customer)
// POST   /api/stories                  — create story (staff)
// DELETE /api/stories/:id              — delete story (staff)
storiesRouter.get('/ping', (_req, res) => res.json({ route: 'stories' }))
