"use client";
import { create } from "zustand";
import type { MenuItem } from "./types";

export interface CartEntry { item: MenuItem; qty: number; note?: string }

export type OrderStatus = "confirming" | "preparing" | "ready" | "delivered";

export interface PlacedOrder {
  id: string;
  items: CartEntry[];
  subtotal: number;
  status: OrderStatus;
  placedAt: number;
  tableId: string;
}

export interface OverlayItem {
  id: string;
  type: "text" | "emoji";
  content: string;
  x: number; // percentage 0-100
  y: number;
  color: string;
  fontSize: number;
}

export interface CommunityPost {
  id: string;
  type: "photo" | "video";
  src: string;
  authorName: string;
  createdAt: number;
}

export interface UserStory {
  id: string;
  imageDataUrl: string;
  overlays: OverlayItem[];
  createdAt: number;
  authorName: string;
}

export interface ChatMessage {
  id: string;
  from: "customer" | "chef";
  text: string;
  time: number;
}

const CHEF_REPLIES = [
  "Got it! We'll prepare it exactly as you like. 👨‍🍳",
  "Sure, noted! Our chef will take care of that.",
  "Absolutely, we'll make that customisation for you!",
  "No problem at all. Your order will be tailored accordingly.",
  "Thanks for letting us know. We've passed it to the kitchen!",
  "Of course! Anything else you'd like to change?",
];

interface Store {
  cart: CartEntry[];
  liked: Set<string>;
  saved: Set<string>;
  orders: PlacedOrder[];
  chatMessages: ChatMessage[];
  chatUnread: number;
  userName: string;
  cameraOpen: boolean;
  cameraInitialMode: "PHOTO" | "VIDEO" | "STORY";
  userStories: UserStory[];
  communityPosts: CommunityPost[];
  waiterCalled: boolean;
  addToCart: (item: MenuItem) => void;
  removeFromCart: (id: string) => void;
  setCartNote: (id: string, note: string) => void;
  toggleLike: (id: string) => void;
  toggleSave: (id: string) => void;
  placeOrder: (tableId: string) => string;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  sendMessage: (text: string) => void;
  markChatRead: () => void;
  setUserName: (name: string) => void;
  openCamera: (mode?: "PHOTO" | "VIDEO" | "STORY") => void;
  closeCamera: () => void;
  addUserStory: (imageDataUrl: string, overlays: OverlayItem[], authorName: string) => void;
  addCommunityPost: (type: "photo" | "video", src: string, authorName: string) => void;
  callWaiter: () => void;
}

export const useStore = create<Store>((set, get) => ({
  cart: [],
  liked: new Set(),
  saved: new Set(),
  orders: [],
  chatMessages: [
    { id: "welcome", from: "chef", text: "👋 Hi! I'm the chef. Feel free to ask about ingredients, request customisations, or let me know about any allergies.", time: Date.now() },
  ],
  chatUnread: 0,
  userName: "",
  cameraOpen: false,
  cameraInitialMode: "PHOTO" as const,
  userStories: [],
  communityPosts: [],
  waiterCalled: false,

  addToCart: (item) =>
    set((s) => {
      const ex = s.cart.find((c) => c.item.id === item.id);
      if (ex) return { cart: s.cart.map((c) => c.item.id === item.id ? { ...c, qty: c.qty + 1 } : c) };
      return { cart: [...s.cart, { item, qty: 1 }] };
    }),

  removeFromCart: (id) =>
    set((s) => {
      const ex = s.cart.find((c) => c.item.id === id);
      if (!ex) return s;
      if (ex.qty === 1) return { cart: s.cart.filter((c) => c.item.id !== id) };
      return { cart: s.cart.map((c) => c.item.id === id ? { ...c, qty: c.qty - 1 } : c) };
    }),

  setCartNote: (id, note) =>
    set((s) => ({ cart: s.cart.map((c) => c.item.id === id ? { ...c, note } : c) })),

  toggleLike: (id) =>
    set((s) => {
      const liked = new Set(s.liked);
      liked.has(id) ? liked.delete(id) : liked.add(id);
      return { liked };
    }),

  toggleSave: (id) =>
    set((s) => {
      const saved = new Set(s.saved);
      saved.has(id) ? saved.delete(id) : saved.add(id);
      return { saved };
    }),

  placeOrder: (tableId) => {
    const { cart } = get();
    if (!cart.length) return "";
    const id = `ORD-${Date.now().toString().slice(-6)}`;
    const subtotal = cart.reduce((s, c) => s + c.item.price * c.qty, 0);
    const order: PlacedOrder = { id, items: [...cart], subtotal, status: "confirming", placedAt: Date.now(), tableId };
    set((s) => ({ orders: [...s.orders, order], cart: [] }));
    return id;
  },

  updateOrderStatus: (orderId, status) =>
    set((s) => ({ orders: s.orders.map((o) => o.id === orderId ? { ...o, status } : o) })),

  sendMessage: (text) => {
    const customerMsg: ChatMessage = { id: `msg-${Date.now()}`, from: "customer", text, time: Date.now() };
    set((s) => ({ chatMessages: [...s.chatMessages, customerMsg] }));

    // Simulated chef reply after 1.5s
    const reply = CHEF_REPLIES[Math.floor(Math.random() * CHEF_REPLIES.length)];
    setTimeout(() => {
      const chefMsg: ChatMessage = { id: `msg-${Date.now()}`, from: "chef", text: reply, time: Date.now() };
      set((s) => ({ chatMessages: [...s.chatMessages, chefMsg], chatUnread: s.chatUnread + 1 }));
    }, 1500);
  },

  markChatRead: () => set({ chatUnread: 0 }),
  setUserName: (name) => set({ userName: name }),
  openCamera: (mode = "PHOTO") => set({ cameraOpen: true, cameraInitialMode: mode }),
  closeCamera: () => set({ cameraOpen: false }),
  addUserStory: (imageDataUrl, overlays, authorName) =>
    set((s) => ({
      userStories: [
        { id: `us-${Date.now()}`, imageDataUrl, overlays, createdAt: Date.now(), authorName },
        ...s.userStories,
      ],
    })),
  addCommunityPost: (type, src, authorName) =>
    set((s) => ({
      communityPosts: [
        { id: `cp-${Date.now()}`, type, src, authorName, createdAt: Date.now() },
        ...s.communityPosts,
      ],
    })),
  callWaiter: () => set({ waiterCalled: true }),
}));
