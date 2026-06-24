import { create } from 'zustand'
import type { CartItem } from '@restaurant/shared'

interface CartState {
  items: CartItem[]
  addItem: (item: CartItem) => void
  removeItem: (menuItemId: string) => void
  updateQuantity: (menuItemId: string, quantity: number) => void
  clearCart: () => void
  totalAmount: () => number
  totalItems: () => number
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],

  addItem: (item) => {
    const existing = get().items.find((i) => i.menuItemId === item.menuItemId)
    if (existing) {
      set((s) => ({
        items: s.items.map((i) =>
          i.menuItemId === item.menuItemId ? { ...i, quantity: i.quantity + item.quantity } : i
        ),
      }))
    } else {
      set((s) => ({ items: [...s.items, item] }))
    }
  },

  removeItem: (menuItemId) =>
    set((s) => ({ items: s.items.filter((i) => i.menuItemId !== menuItemId) })),

  updateQuantity: (menuItemId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(menuItemId)
      return
    }
    set((s) => ({
      items: s.items.map((i) => (i.menuItemId === menuItemId ? { ...i, quantity } : i)),
    }))
  },

  clearCart: () => set({ items: [] }),

  totalAmount: () =>
    get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),

  totalItems: () =>
    get().items.reduce((sum, i) => sum + i.quantity, 0),
}))
