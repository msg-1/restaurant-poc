'use client'
import { useEffect, useState, useCallback } from 'react'
import { RefreshCw, ChevronDown } from 'lucide-react'
import Sidebar from '@/components/Sidebar'
import AuthGuard from '@/components/AuthGuard'
import OrderStatusBadge from '@/components/OrderStatusBadge'
import { getOrders, updateOrderStatus, getMessages, sendStaffMessage } from '@/lib/api'
import { connectSocket } from '@/lib/socket'
import { useAuthStore } from '@/store/authStore'
import type { Order, Message } from '@restaurant/shared'

const STATUS_FLOW: Record<string, string | null> = {
  pending:   'confirmed',
  confirmed: 'preparing',
  preparing: 'ready',
  ready:     'served',
  served:    'paid',
  paid:      null,
  cancelled: null,
}

const NEXT_LABEL: Record<string, string> = {
  pending:   'Confirm',
  confirmed: 'Start Preparing',
  preparing: 'Mark Ready',
  ready:     'Mark Served',
  served:    'Mark Paid',
}

export default function OrdersPage() {
  const user = useAuthStore((s) => s.user)
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('active')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [chatOrderId, setChatOrderId] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [chatText, setChatText] = useState('')

  const load = useCallback(async () => {
    try {
      const statusParam = filter === 'active' ? undefined : filter
      const data = await getOrders(statusParam)
      setOrders(filter === 'active'
        ? data.filter((o: Order) => !['paid', 'cancelled', 'served'].includes(o.status))
        : data
      )
    } finally {
      setLoading(false)
    }
  }, [filter])

  useEffect(() => { load() }, [load])

  // Fallback: poll every 30s in case socket drops
  useEffect(() => {
    const interval = setInterval(load, 30_000)
    return () => clearInterval(interval)
  }, [load])

  // Real-time: listen for new orders and status changes
  useEffect(() => {
    if (!user?.restaurantId) return
    const socket = connectSocket(user.restaurantId)

    socket.on('order:new', (order: Order) => {
      setOrders((prev) => [order, ...prev])
    })

    socket.on('order:status', ({ orderId, status }: { orderId: string; status: string }) => {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: status as Order['status'] } : o))
      )
    })

    return () => {
      socket.off('order:new')
      socket.off('order:status')
    }
  }, [user?.restaurantId])

  const handleAdvanceStatus = async (order: Order) => {
    const next = STATUS_FLOW[order.status]
    if (!next) return
    await updateOrderStatus(order.id, next)
    setOrders((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, status: next as Order['status'] } : o))
    )
  }

  const openChat = async (orderId: string) => {
    setChatOrderId(orderId)
    const msgs = await getMessages(orderId)
    setMessages(msgs)
  }

  const handleSendMessage = async () => {
    if (!chatText.trim() || !chatOrderId) return
    const msg = await sendStaffMessage(chatOrderId, chatText.trim())
    setMessages((prev) => [...prev, msg])
    setChatText('')
  }

  // Group orders by table
  const byTable = orders.reduce<Record<string, Order[]>>((acc, o) => {
    const key = o.tableNumber ?? o.tableId
    ;(acc[key] ??= []).push(o)
    return acc
  }, {})

  return (
    <AuthGuard>
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-white">Live Orders</h1>
              <p className="text-neutral-500 text-sm mt-0.5">{orders.length} active order{orders.length !== 1 ? 's' : ''}</p>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="bg-neutral-800 border border-neutral-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-orange-500"
              >
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="preparing">Preparing</option>
                <option value="ready">Ready</option>
                <option value="served">Served</option>
              </select>
              <button
                onClick={load}
                className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white transition-colors"
              >
                <RefreshCw size={16} />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-48">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-orange-500 border-t-transparent" />
            </div>
          ) : Object.keys(byTable).length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 gap-3">
              <p className="text-neutral-500 text-lg">No active orders</p>
              <p className="text-neutral-600 text-sm">New orders will appear here in real time</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {Object.entries(byTable).map(([table, tableOrders]) => (
                <div key={table} className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden">
                  {/* Table header */}
                  <div className="flex items-center justify-between px-5 py-3.5 border-b border-neutral-800">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-orange-500/15 flex items-center justify-center">
                        <span className="text-orange-400 font-bold text-xs">{table}</span>
                      </div>
                      <span className="text-white font-semibold text-sm">Table {table}</span>
                    </div>
                    <span className="text-neutral-500 text-xs">{tableOrders.length} order{tableOrders.length > 1 ? 's' : ''}</span>
                  </div>

                  {/* Orders */}
                  <div className="divide-y divide-neutral-800">
                    {tableOrders.map((order) => (
                      <div key={order.id} className="p-4">
                        {/* Order header */}
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <OrderStatusBadge status={order.status} />
                            <p className="text-neutral-500 text-xs mt-1">
                              {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-white font-bold">₹{Number(order.totalAmount).toFixed(0)}</p>
                          </div>
                        </div>

                        {/* Items */}
                        <button
                          onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}
                          className="w-full flex items-center justify-between text-left mb-2"
                        >
                          <span className="text-neutral-400 text-xs font-medium">
                            {order.items?.length ?? 0} item{order.items?.length !== 1 ? 's' : ''}
                          </span>
                          <ChevronDown
                            size={14}
                            className={`text-neutral-500 transition-transform ${expandedId === order.id ? 'rotate-180' : ''}`}
                          />
                        </button>

                        {expandedId === order.id && (
                          <div className="space-y-2 mb-3">
                            {order.items?.map((item) => (
                              <div key={item.id} className="flex items-start justify-between text-sm">
                                <div>
                                  <span className="text-white">{item.quantity}× {item.menuItemName}</span>
                                  {item.customizationNotes && (
                                    <p className="text-orange-400 text-xs mt-0.5 italic">
                                      "{item.customizationNotes}"
                                    </p>
                                  )}
                                </div>
                                <span className="text-neutral-400 text-xs">₹{Number(item.unitPrice * item.quantity).toFixed(0)}</span>
                              </div>
                            ))}
                            {order.notes && (
                              <p className="text-yellow-400 text-xs border-t border-neutral-800 pt-2 mt-2">
                                Note: {order.notes}
                              </p>
                            )}
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex gap-2 mt-3">
                          {STATUS_FLOW[order.status] && (
                            <button
                              onClick={() => handleAdvanceStatus(order)}
                              className="flex-1 bg-orange-500 hover:bg-orange-400 text-white text-xs font-bold py-2 rounded-lg transition-colors"
                            >
                              {NEXT_LABEL[order.status]}
                            </button>
                          )}
                          <button
                            onClick={() => openChat(order.id)}
                            className="px-3 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-medium rounded-lg transition-colors"
                          >
                            Chat
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>

        {/* Chat drawer */}
        {chatOrderId && (
          <div className="w-80 border-l border-neutral-800 flex flex-col bg-neutral-900">
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-neutral-800">
              <span className="text-white font-semibold text-sm">Customer Chat</span>
              <button onClick={() => setChatOrderId(null)} className="text-neutral-500 hover:text-white text-xs">Close</button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {messages.map((m) => (
                <div key={m.id} className={`flex ${m.senderType === 'staff' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] px-3 py-2 rounded-2xl text-sm ${m.senderType === 'staff' ? 'bg-orange-500 text-white' : 'bg-neutral-800 text-white'}`}>
                    {m.content}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-2 p-3 border-t border-neutral-800">
              <input
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                placeholder="Reply…"
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                className="flex-1 bg-neutral-800 border border-neutral-700 rounded-xl px-3 py-2 text-white text-sm placeholder-neutral-600 focus:outline-none focus:border-orange-500"
              />
              <button
                onClick={handleSendMessage}
                className="px-3 py-2 bg-orange-500 hover:bg-orange-400 text-white text-sm font-bold rounded-xl transition-colors"
              >
                Send
              </button>
            </div>
          </div>
        )}
      </div>
    </AuthGuard>
  )
}
