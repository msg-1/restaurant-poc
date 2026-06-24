import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 10000,
})

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('admin_token')
    if (token) config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('admin_token')
      localStorage.removeItem('admin_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// Auth
export const login = (email: string, password: string) =>
  api.post('/auth/login', { email, password }).then((r) => r.data)

// Restaurant
export const getRestaurant = (id: string) =>
  api.get(`/restaurants/${id}`).then((r) => r.data)

// Orders
export const getOrders = (status?: string) =>
  api.get('/orders', { params: status ? { status } : undefined }).then((r) => r.data)

export const updateOrderStatus = (orderId: string, status: string) =>
  api.put(`/orders/${orderId}/status`, { status }).then((r) => r.data)

// Menu
export const getMenuItems = (restaurantId: string) =>
  api.get(`/menu/${restaurantId}/items`).then((r) => r.data)

export const getCategories = (restaurantId: string) =>
  api.get(`/menu/${restaurantId}/categories`).then((r) => r.data)

export const createMenuItem = (data: Record<string, unknown>) =>
  api.post('/menu/items', data).then((r) => r.data)

export const updateMenuItem = (id: string, data: Record<string, unknown>) =>
  api.put(`/menu/items/${id}`, data).then((r) => r.data)

export const deleteMenuItem = (id: string) =>
  api.delete(`/menu/items/${id}`).then((r) => r.data)

export const createCategory = (name: string) =>
  api.post('/menu/categories', { name }).then((r) => r.data)

export const attachMedia = (menuItemId: string, data: Record<string, unknown>) =>
  api.post(`/menu/items/${menuItemId}/media`, data).then((r) => r.data)

// Tables
export const getTables = () =>
  api.get('/tables').then((r) => r.data)

export const createTable = (tableNumber: string, capacity?: number) =>
  api.post('/tables', { tableNumber, capacity }).then((r) => r.data)

export const deleteTable = (id: string) =>
  api.delete(`/tables/${id}`).then((r) => r.data)

// Stories
export const getStories = (restaurantId: string) =>
  api.get(`/stories/${restaurantId}`).then((r) => r.data)

export const createStory = (data: Record<string, unknown>) =>
  api.post('/stories', data).then((r) => r.data)

export const deleteStory = (id: string) =>
  api.delete(`/stories/${id}`).then((r) => r.data)

// Feed videos
export const getFeedVideos = (restaurantId: string) =>
  api.get(`/feed/${restaurantId}`).then((r) => r.data)

export const createFeedVideo = (data: Record<string, unknown>) =>
  api.post('/feed', data).then((r) => r.data)

export const deleteFeedVideo = (id: string) =>
  api.delete(`/feed/${id}`).then((r) => r.data)

// Upload
export const uploadFile = async (file: File, type: 'image' | 'video') => {
  const form = new FormData()
  form.append('file', file)
  const { data } = await api.post(`/upload/${type}`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data as { url: string; thumbnailUrl?: string }
}

// Chat
export const getMessages = (orderId: string) =>
  api.get(`/chat/${orderId}/messages`).then((r) => r.data)

export const sendStaffMessage = (orderId: string, content: string) =>
  api.post(`/chat/${orderId}/messages/staff`, { content }).then((r) => r.data)
