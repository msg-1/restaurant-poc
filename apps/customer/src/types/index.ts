// Local copy of @restaurant/shared types — keeps EAS Build self-contained

export interface Category {
  id: string
  restaurantId: string
  name: string
  displayOrder: number
}

export interface MenuItemMedia {
  id: string
  menuItemId: string
  url: string
  type: 'image' | 'video'
  thumbnailUrl: string | null
  displayOrder: number
}

export interface MenuItem {
  id: string
  restaurantId: string
  categoryId: string | null
  name: string
  description: string | null
  price: number
  isAvailable: boolean
  isFeatured: boolean
  likesCount: number
  media: MenuItemMedia[]
  category?: Category
  createdAt: string
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'served'
  | 'paid'
  | 'cancelled'

export type OrderItemStatus = 'pending' | 'preparing' | 'ready' | 'served'

export interface OrderItem {
  id: string
  orderId: string
  menuItemId: string
  menuItemName: string
  quantity: number
  unitPrice: number
  customizationNotes: string | null
  status: OrderItemStatus
}

export interface Order {
  id: string
  restaurantId: string
  tableId: string
  tableNumber: string
  customerId: string | null
  status: OrderStatus
  totalAmount: number
  notes: string | null
  items: OrderItem[]
  createdAt: string
  updatedAt: string
}

export interface CartItem {
  menuItemId: string
  name: string
  price: number
  quantity: number
  thumbnailUrl: string | null
  customizationNotes?: string
}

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

export interface Story {
  id: string
  restaurantId: string
  mediaUrl: string
  type: 'image' | 'video'
  caption: string | null
  expiresAt: string
  createdAt: string
}

export interface FeedVideo {
  id: string
  restaurantId: string
  url: string
  thumbnailUrl: string | null
  caption: string | null
  createdAt: string
}

export interface Table {
  id: string
  restaurantId: string
  tableNumber: string
  qrCodeToken: string
  capacity: number
  isActive: boolean
}

export interface CustomerSession {
  id: string
  restaurantId: string
  tableId: string
  tableNumber: string
  sessionToken: string
  name: string | null
}
