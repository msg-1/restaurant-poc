import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { AppError } from './errorHandler'

export interface AuthRequest extends Request {
  user?: { id: string; restaurantId: string; role: string }
}

export function requireStaff(req: AuthRequest, _res: Response, next: NextFunction) {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) throw new AppError(401, 'Unauthorized')

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as {
      id: string
      restaurantId: string
      role: string
    }
    req.user = payload
    next()
  } catch {
    throw new AppError(401, 'Invalid token')
  }
}

export function requireCustomerSession(req: AuthRequest, _res: Response, next: NextFunction) {
  const token = req.headers['x-session-token'] as string
  if (!token) throw new AppError(401, 'No session token')

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as {
      id: string
      restaurantId: string
      tableId: string
    }
    req.user = { id: payload.id, restaurantId: payload.restaurantId, role: 'customer' }
    next()
  } catch {
    throw new AppError(401, 'Invalid session')
  }
}
