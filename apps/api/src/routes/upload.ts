import { Router, Request, Response, NextFunction } from 'express'
import multer from 'multer'
import { v2 as cloudinary } from 'cloudinary'
import { requireStaff } from '../middleware/auth.js'
import { AppError } from '../middleware/errorHandler.js'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB max
})

export const uploadRouter = Router()

// POST /api/upload/image
uploadRouter.post('/image', requireStaff, upload.single('file'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.file) throw new AppError(400, 'No file provided')

    const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'restaurant/images', resource_type: 'image' },
        (err, result) => {
          if (err || !result) return reject(err ?? new Error('Upload failed'))
          resolve({ secure_url: result.secure_url, public_id: result.public_id })
        }
      )
      stream.end(req.file!.buffer)
    })

    res.json({ url: result.secure_url, publicId: result.public_id })
  } catch (err) {
    next(err)
  }
})

// POST /api/upload/video
uploadRouter.post('/video', requireStaff, upload.single('file'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.file) throw new AppError(400, 'No file provided')

    const result = await new Promise<{ secure_url: string; public_id: string; thumbnail_url: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'restaurant/videos',
          resource_type: 'video',
          eager: [{ format: 'jpg', transformation: [{ start_offset: '0' }] }],
        },
        (err, result) => {
          if (err || !result) return reject(err ?? new Error('Upload failed'))
          const thumbnailUrl = (result.eager?.[0] as any)?.secure_url ?? ''
          resolve({ secure_url: result.secure_url, public_id: result.public_id, thumbnail_url: thumbnailUrl })
        }
      )
      stream.end(req.file!.buffer)
    })

    res.json({ url: result.secure_url, thumbnailUrl: result.thumbnail_url, publicId: result.public_id })
  } catch (err) {
    next(err)
  }
})
