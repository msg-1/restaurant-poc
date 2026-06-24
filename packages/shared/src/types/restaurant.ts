export interface Restaurant {
  id: string
  name: string
  logoUrl: string | null
  description: string | null
  address: string | null
  phone: string | null
  createdAt: string
}

export interface RestaurantUser {
  id: string
  restaurantId: string
  name: string
  email: string
  role: 'owner' | 'chef' | 'staff'
  createdAt: string
}
