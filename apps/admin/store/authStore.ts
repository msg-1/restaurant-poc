'use client'
import { create } from 'zustand'

interface AdminUser {
  id: string
  name: string
  email: string
  role: string
  restaurantId: string
}

interface AuthState {
  user: AdminUser | null
  token: string | null
  setAuth: (user: AdminUser, token: string) => void
  clearAuth: () => void
  hydrate: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,

  setAuth: (user, token) => {
    localStorage.setItem('admin_token', token)
    localStorage.setItem('admin_user', JSON.stringify(user))
    set({ user, token })
  },

  clearAuth: () => {
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_user')
    set({ user: null, token: null })
  },

  hydrate: () => {
    const token = localStorage.getItem('admin_token')
    const raw = localStorage.getItem('admin_user')
    if (token && raw) {
      try {
        set({ token, user: JSON.parse(raw) })
      } catch {
        // corrupt storage — ignore
      }
    }
  },
}))
