import dotenv from 'dotenv'
dotenv.config()

import { createServer } from 'http'
import { Server } from 'socket.io'
import app from './app.js'
import { registerSocketHandlers } from './services/socket.js'
import { setIO } from './routes/orders.js'
import { setChatIO } from './routes/chat.js'

const PORT = process.env.PORT || 4000

const httpServer = createServer(app)

const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000'],
    credentials: true,
  },
})

registerSocketHandlers(io)
setIO(io)
setChatIO(io)

httpServer.listen(PORT, () => {
  console.log(`API server running on port ${PORT}`)
})
