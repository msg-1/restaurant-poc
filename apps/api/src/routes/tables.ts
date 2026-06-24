import { Router } from 'express'

export const tablesRouter = Router()

// GET    /api/tables/:restaurantId     — list all tables (staff)
// POST   /api/tables                   — create table + generate QR (staff)
// DELETE /api/tables/:id               — remove table (owner)
tablesRouter.get('/ping', (_req, res) => res.json({ route: 'tables' }))
