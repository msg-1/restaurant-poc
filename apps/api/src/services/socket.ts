import { Server } from 'socket.io'

export function registerSocketHandlers(io: Server) {
  io.on('connection', (socket) => {
    // Staff joins their restaurant room to receive order events
    socket.on('join:restaurant', (restaurantId: string) => {
      socket.join(`restaurant:${restaurantId}`)
    })

    // Customer joins their order room for status updates + chat
    socket.on('join:order', (orderId: string) => {
      socket.join(`order:${orderId}`)
    })

    socket.on('disconnect', () => {
      // rooms are cleaned up automatically
    })
  })
}

export function emitNewOrder(io: Server, restaurantId: string, order: unknown) {
  io.to(`restaurant:${restaurantId}`).emit('order:new', order)
}

export function emitOrderStatusChange(io: Server, orderId: string, status: string) {
  io.to(`order:${orderId}`).emit('order:status', { orderId, status })
}

export function emitMessage(io: Server, orderId: string, message: unknown) {
  io.to(`order:${orderId}`).emit('chat:message', message)
}
