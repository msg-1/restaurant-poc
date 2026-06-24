export interface Message {
  id: string
  conversationId: string
  senderType: 'customer' | 'staff'
  senderId: string
  content: string
  createdAt: string
}

export interface Conversation {
  id: string
  restaurantId: string
  orderId: string
  customerId: string | null
  messages: Message[]
  createdAt: string
}
