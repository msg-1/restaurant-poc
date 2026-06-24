import { Order } from './order'
import { Message } from './chat'

export interface ServerToClientEvents {
  'order:new': (order: Order) => void
  'order:status': (payload: { orderId: string; status: string }) => void
  'chat:message': (message: Message) => void
}

export interface ClientToServerEvents {
  'join:restaurant': (restaurantId: string) => void
  'join:order': (orderId: string) => void
}
