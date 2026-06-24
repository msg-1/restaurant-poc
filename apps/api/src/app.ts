import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { errorHandler } from './middleware/errorHandler'
import { authRouter } from './routes/auth'
import { restaurantRouter } from './routes/restaurants'
import { menuRouter } from './routes/menu'
import { ordersRouter } from './routes/orders'
import { tablesRouter } from './routes/tables'
import { storiesRouter } from './routes/stories'
import { feedRouter } from './routes/feed'
import { chatRouter } from './routes/chat'
import { uploadRouter } from './routes/upload'

const app = express()

app.use(helmet())
app.use(cors({
  origin: (origin, cb) => {
    const allowed = process.env.CORS_ORIGINS?.split(',') ?? ['http://localhost:3000', 'http://localhost:8081']
    if (!origin || allowed.includes(origin)) cb(null, true)
    else cb(new Error(`CORS: ${origin} not allowed`))
  },
  credentials: true,
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.get('/health', (_req, res) => res.json({ status: 'ok' }))

app.use('/api/auth', authRouter)
app.use('/api/restaurants', restaurantRouter)
app.use('/api/menu', menuRouter)
app.use('/api/orders', ordersRouter)
app.use('/api/tables', tablesRouter)
app.use('/api/stories', storiesRouter)
app.use('/api/feed', feedRouter)
app.use('/api/chat', chatRouter)
app.use('/api/upload', uploadRouter)

app.use(errorHandler)

export default app
