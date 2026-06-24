import { create } from 'zustand'

interface SessionState {
  sessionToken: string | null
  restaurantId: string | null
  tableId: string | null
  tableNumber: string | null
  activeOrderId: string | null
  setSession: (data: { sessionToken: string; restaurantId: string; tableId: string; tableNumber: string }) => void
  setActiveOrder: (orderId: string) => void
  clearSession: () => void
}

export const useSessionStore = create<SessionState>((set) => ({
  sessionToken: null,
  restaurantId: null,
  tableId: null,
  tableNumber: null,
  activeOrderId: null,
  setSession: (data) => set(data),
  setActiveOrder: (orderId) => set({ activeOrderId: orderId }),
  clearSession: () =>
    set({ sessionToken: null, restaurantId: null, tableId: null, tableNumber: null, activeOrderId: null }),
}))
