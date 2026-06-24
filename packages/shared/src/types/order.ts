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
