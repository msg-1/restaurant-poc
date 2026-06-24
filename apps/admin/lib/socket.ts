import { io, Socket } from 'socket.io-client'

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'

let socket: Socket | null = null

export function getSocket(): Socket {
  if (!socket) {
    socket = io(API_URL, { autoConnect: false })
  }
  return socket
}

export function connectSocket(restaurantId: string) {
  const s = getSocket()
  if (!s.connected) s.connect()
  s.emit('join:restaurant', restaurantId)
  return s
}

export function disconnectSocket() {
  socket?.disconnect()
}
