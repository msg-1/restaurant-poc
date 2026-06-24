import { useEffect, useRef } from 'react'
import { io, Socket } from 'socket.io-client'
import type { Message } from '@restaurant/shared'

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000'

let _socket: Socket | null = null

function getSocket(): Socket {
  if (!_socket) {
    _socket = io(API_URL, { autoConnect: false, transports: ['websocket'] })
  }
  return _socket
}

export function useOrderSocket(
  orderId: string | null,
  {
    onStatus,
    onMessage,
  }: {
    onStatus?: (status: string) => void
    onMessage?: (message: Message) => void
  }
) {
  const handlersRef = useRef({ onStatus, onMessage })
  handlersRef.current = { onStatus, onMessage }

  useEffect(() => {
    if (!orderId) return

    const socket = getSocket()
    if (!socket.connected) socket.connect()

    socket.emit('join:order', orderId)

    const handleStatus = (payload: { orderId: string; status: string }) => {
      if (payload.orderId === orderId) {
        handlersRef.current.onStatus?.(payload.status)
      }
    }

    const handleMessage = (message: Message) => {
      handlersRef.current.onMessage?.(message)
    }

    socket.on('order:status', handleStatus)
    socket.on('chat:message', handleMessage)

    return () => {
      socket.off('order:status', handleStatus)
      socket.off('chat:message', handleMessage)
    }
  }, [orderId])
}
