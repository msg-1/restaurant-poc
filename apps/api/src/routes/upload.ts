import { Router } from 'express'

export const uploadRouter = Router()

// POST /api/upload/image       — upload image to Cloudinary
// POST /api/upload/video       — upload video to Cloudinary
uploadRouter.get('/ping', (_req, res) => res.json({ route: 'upload' }))
