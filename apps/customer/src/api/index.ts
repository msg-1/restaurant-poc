import { api } from './client'
import type { MenuItem, Category, Story, FeedVideo, Order, CartItem } from '@restaurant/shared'

export async function getRestaurant(restaurantId: string) {
  const { data } = await api.get(`/restaurants/${restaurantId}`)
  return data
}

export async function getMenuItems(restaurantId: string, categoryId?: string): Promise<MenuItem[]> {
  const { data } = await api.get(`/menu/${restaurantId}/items`, {
    params: categoryId ? { categoryId } : undefined,
  })
  return data
}

export async function getCategories(restaurantId: string): Promise<Category[]> {
  const { data } = await api.get(`/menu/${restaurantId}/categories`)
  return data
}

export async function likeItem(menuItemId: string): Promise<{ likesCount: number }> {
  const { data } = await api.post(`/menu/items/${menuItemId}/like`)
  return data
}

export async function unlikeItem(menuItemId: string): Promise<{ likesCount: number }> {
  const { data } = await api.delete(`/menu/items/${menuItemId}/like`)
  return data
}

export async function getStories(restaurantId: string): Promise<Story[]> {
  const { data } = await api.get(`/stories/${restaurantId}`)
  return data
}

export async function getFeedVideos(restaurantId: string): Promise<FeedVideo[]> {
  const { data } = await api.get(`/feed/${restaurantId}`)
  return data
}

export async function placeOrder(items: CartItem[], notes?: string): Promise<Order> {
  const { data } = await api.post('/orders', {
    items: items.map((i) => ({
      menuItemId: i.menuItemId,
      quantity: i.quantity,
      customizationNotes: i.customizationNotes,
    })),
    notes,
  })
  return data
}

export async function getMessages(orderId: string) {
  const { data } = await api.get(`/chat/${orderId}/messages`)
  return data
}

export async function sendMessage(orderId: string, content: string) {
  const { data } = await api.post(`/chat/${orderId}/messages`, { content })
  return data
}

export async function startQrSession(qrToken: string) {
  const { data } = await api.post('/auth/qr-session', { qrToken })
  return data as { sessionToken: string; restaurantId: string; tableId: string; tableNumber: string }
}
