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
