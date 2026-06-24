import { Router } from 'express'

export const authRouter = Router()

// POST /api/auth/login         — staff login
// POST /api/auth/qr-session    — customer scans QR, gets session token
authRouter.get('/ping', (_req, res) => res.json({ route: 'auth' }))
