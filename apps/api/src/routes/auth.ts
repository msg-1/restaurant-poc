import { Router, Request, Response, NextFunction } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { v4 as uuid } from 'uuid'
import { db } from '../config/db.js'
import { AppError } from '../middleware/errorHandler.js'

export const authRouter = Router()

// POST /api/auth/login — staff login
authRouter.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body as { email: string; password: string }
    if (!email || !password) throw new AppError(400, 'Email and password required')

    const result = await db.query(
      'SELECT * FROM restaurant_users WHERE email = $1',
      [email]
    )
    const user = result.rows[0]
    if (!user) throw new AppError(401, 'Invalid credentials')

    const valid = await bcrypt.compare(password, user.password_hash)
    if (!valid) throw new AppError(401, 'Invalid credentials')

    const token = jwt.sign(
      { id: user.id, restaurantId: user.restaurant_id, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    )

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        restaurantId: user.restaurant_id,
      },
    })
  } catch (err) {
    next(err)
  }
})

// POST /api/auth/qr-session — customer scans QR code, receives a session token
authRouter.post('/qr-session', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { qrToken } = req.body as { qrToken: string }
    if (!qrToken) throw new AppError(400, 'QR token required')

    const tableResult = await db.query(
      'SELECT * FROM tables WHERE qr_code_token = $1 AND is_active = true',
      [qrToken]
    )
    const table = tableResult.rows[0]
    if (!table) throw new AppError(404, 'Table not found or inactive')

    const sessionToken = uuid()

    const customerResult = await db.query(
      `INSERT INTO customers (restaurant_id, table_id, session_token)
       VALUES ($1, $2, $3)
       RETURNING id`,
      [table.restaurant_id, table.id, sessionToken]
    )
    const customerId = customerResult.rows[0].id

    const jwt_token = jwt.sign(
      { id: customerId, restaurantId: table.restaurant_id, tableId: table.id },
      process.env.JWT_SECRET!,
      { expiresIn: '4h' }
    )

    res.json({
      sessionToken: jwt_token,
      restaurantId: table.restaurant_id,
      tableId: table.id,
      tableNumber: table.table_number,
    })
  } catch (err) {
    next(err)
  }
})
