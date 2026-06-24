'use client'
import { useEffect, useState } from 'react'
import { Plus, Trash2, QrCode, Download } from 'lucide-react'
import QRCode from 'qrcode'
import Sidebar from '@/components/Sidebar'
import AuthGuard from '@/components/AuthGuard'
import { useAuthStore } from '@/store/authStore'
import { getTables, createTable, deleteTable } from '@/lib/api'

interface Table {
  id: string
  tableNumber: string
  qrCodeToken: string
  qr_code_token: string
  capacity: number
  isActive: boolean
  activeOrders: number
}

export default function TablesPage() {
  const user = useAuthStore((s) => s.user)
  const [tables, setTables] = useState<Table[]>([])
  const [loading, setLoading] = useState(true)
  const [tableNumber, setTableNumber] = useState('')
  const [capacity, setCapacity] = useState('4')
  const [adding, setAdding] = useState(false)
  const [qrImages, setQrImages] = useState<Record<string, string>>({})

  const load = async () => {
    const data = await getTables()
    setTables(data)
    setLoading(false)

    // Generate QR code images
    const imgs: Record<string, string> = {}
    await Promise.all(
      data.map(async (t: Table) => {
        const token = t.qrCodeToken ?? t.qr_code_token
        imgs[t.id] = await QRCode.toDataURL(token, {
          width: 200,
          margin: 1,
          color: { dark: '#000000', light: '#FFFFFF' },
        })
      })
    )
    setQrImages(imgs)
  }

  useEffect(() => { load() }, [user?.restaurantId])

  const handleAdd = async () => {
    if (!tableNumber.trim()) return
    setAdding(true)
    try {
      await createTable(tableNumber.trim(), parseInt(capacity) || 4)
      setTableNumber('')
      setCapacity('4')
      await load()
    } finally {
      setAdding(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this table?')) return
    await deleteTable(id)
    setTables((prev) => prev.filter((t) => t.id !== id))
  }

  const handleDownload = (tableId: string, tableNum: string) => {
    const img = qrImages[tableId]
    if (!img) return
    const a = document.createElement('a')
    a.href = img
    a.download = `table-${tableNum}-qr.png`
    a.click()
  }

  return (
    <AuthGuard>
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-white">Tables</h1>
              <p className="text-neutral-500 text-sm mt-0.5">{tables.length} tables configured</p>
            </div>
          </div>

          {/* Add table */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 mb-6">
            <h2 className="text-white font-semibold mb-4">Add New Table</h2>
            <div className="flex gap-3 flex-wrap">
              <input
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                placeholder="Table number (e.g. T7)"
                onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                className="bg-neutral-800 border border-neutral-700 text-white text-sm rounded-xl px-4 py-2.5 placeholder-neutral-600 focus:outline-none focus:border-orange-500 w-52"
              />
              <input
                type="number"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                placeholder="Capacity"
                className="bg-neutral-800 border border-neutral-700 text-white text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-orange-500 w-32"
              />
              <button
                onClick={handleAdd}
                disabled={adding || !tableNumber.trim()}
                className="flex items-center gap-2 bg-orange-500 hover:bg-orange-400 disabled:opacity-50 text-white text-sm font-bold px-4 py-2.5 rounded-xl transition-colors"
              >
                <Plus size={16} />
                {adding ? 'Adding…' : 'Add Table'}
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-48">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-orange-500 border-t-transparent" />
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {tables.map((table) => (
                <div key={table.id} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex flex-col items-center gap-3">
                  {/* QR code */}
                  <div className="w-full aspect-square bg-white rounded-xl overflow-hidden flex items-center justify-center">
                    {qrImages[table.id] ? (
                      <img src={qrImages[table.id]} alt={`Table ${table.tableNumber} QR`} className="w-full h-full object-cover" />
                    ) : (
                      <QrCode size={40} className="text-neutral-400" />
                    )}
                  </div>

                  <div className="text-center">
                    <p className="text-white font-bold text-lg">Table {table.tableNumber}</p>
                    <p className="text-neutral-500 text-xs">{table.capacity} seats</p>
                  </div>

                  <div className="flex gap-2 w-full">
                    <button
                      onClick={() => handleDownload(table.id, table.tableNumber)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white text-xs rounded-xl transition-colors"
                    >
                      <Download size={13} />
                      Download
                    </button>
                    <button
                      onClick={() => handleDelete(table.id)}
                      className="p-2 bg-neutral-800 hover:bg-red-500/15 text-neutral-400 hover:text-red-400 rounded-xl transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </AuthGuard>
  )
}
