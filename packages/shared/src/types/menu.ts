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
