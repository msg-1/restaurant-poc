'use client'
import { useEffect, useState, useRef } from 'react'
import { Plus, Pencil, Trash2, Upload, Star, ToggleLeft, ToggleRight } from 'lucide-react'
import Sidebar from '@/components/Sidebar'
import AuthGuard from '@/components/AuthGuard'
import { useAuthStore } from '@/store/authStore'
import {
  getMenuItems, getCategories, createMenuItem, updateMenuItem,
  deleteMenuItem, createCategory, attachMedia, uploadFile,
} from '@/lib/api'
import type { MenuItem, Category } from '@restaurant/shared'

type ItemForm = {
  name: string
  description: string
  price: string
  categoryId: string
  isFeatured: boolean
  isAvailable: boolean
}

const EMPTY_FORM: ItemForm = {
  name: '', description: '', price: '', categoryId: '', isFeatured: false, isAvailable: true,
}

export default function MenuPage() {
  const user = useAuthStore((s) => s.user)
  const [items, setItems] = useState<MenuItem[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<MenuItem | null>(null)
  const [form, setForm] = useState<ItemForm>(EMPTY_FORM)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [newCategory, setNewCategory] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const restaurantId = user?.restaurantId ?? ''

  const load = async () => {
    if (!restaurantId) return
    const [itemList, catList] = await Promise.all([
      getMenuItems(restaurantId),
      getCategories(restaurantId),
    ])
    setItems(itemList)
    setCategories(catList)
    setLoading(false)
  }

  useEffect(() => { load() }, [restaurantId])

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setFormOpen(true) }
  const openEdit = (item: MenuItem) => {
    setEditing(item)
    setForm({
      name: item.name,
      description: item.description ?? '',
      price: String(item.price),
      categoryId: item.categoryId ?? '',
      isFeatured: item.isFeatured,
      isAvailable: item.isAvailable,
    })
    setFormOpen(true)
  }

  const handleSave = async () => {
    if (!form.name || !form.price) return
    setSaving(true)
    try {
      const payload = {
        name: form.name,
        description: form.description || undefined,
        price: parseFloat(form.price),
        categoryId: form.categoryId || undefined,
        isFeatured: form.isFeatured,
        isAvailable: form.isAvailable,
      }
      if (editing) {
        await updateMenuItem(editing.id, payload)
      } else {
        await createMenuItem(payload)
      }
      setFormOpen(false)
      await load()
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this item?')) return
    await deleteMenuItem(id)
    setItems((prev) => prev.filter((i) => i.id !== id))
  }

  const handleUploadMedia = async (e: React.ChangeEvent<HTMLInputElement>, itemId: string) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const isVideo = file.type.startsWith('video/')
      const uploaded = await uploadFile(file, isVideo ? 'video' : 'image')
      await attachMedia(itemId, {
        url: uploaded.url,
        type: isVideo ? 'video' : 'image',
        thumbnailUrl: uploaded.thumbnailUrl,
      })
      await load()
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const handleAddCategory = async () => {
    if (!newCategory.trim()) return
    const cat = await createCategory(newCategory.trim())
    setCategories((prev) => [...prev, cat])
    setNewCategory('')
  }

  // Group items by category
  const grouped = items.reduce<Record<string, MenuItem[]>>((acc, item) => {
    const key = item.category?.name ?? 'Uncategorised'
    ;(acc[key] ??= []).push(item)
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
              <h1 className="text-2xl font-bold text-white">Menu</h1>
              <p className="text-neutral-500 text-sm mt-0.5">{items.length} items across {categories.length} categories</p>
            </div>
            <button
              onClick={openAdd}
              className="flex items-center gap-2 bg-orange-500 hover:bg-orange-400 text-white text-sm font-bold px-4 py-2.5 rounded-xl transition-colors"
            >
              <Plus size={16} />
              Add Dish
            </button>
          </div>

          {/* Add category row */}
          <div className="flex gap-2 mb-6">
            <input
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="New category name…"
              onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
              className="bg-neutral-900 border border-neutral-700 text-white text-sm rounded-xl px-4 py-2 placeholder-neutral-600 focus:outline-none focus:border-orange-500 w-64"
            />
            <button
              onClick={handleAddCategory}
              className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white text-sm rounded-xl transition-colors"
            >
              Add Category
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-48">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-orange-500 border-t-transparent" />
            </div>
          ) : (
            <div className="space-y-8">
              {Object.entries(grouped).map(([cat, catItems]) => (
                <div key={cat}>
                  <h2 className="text-neutral-400 text-xs font-semibold uppercase tracking-widest mb-3">{cat}</h2>
                  <div className="space-y-2">
                    {catItems.map((item) => (
                      <div key={item.id} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex items-center gap-4">
                        {/* Thumbnail */}
                        <div className="w-14 h-14 rounded-xl overflow-hidden bg-neutral-800 flex-shrink-0">
                          {item.media?.[0] ? (
                            <img src={item.media[0].thumbnailUrl ?? item.media[0].url} alt={item.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-neutral-600 text-xs">No media</div>
                          )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-white font-semibold text-sm truncate">{item.name}</span>
                            {item.isFeatured && <Star size={12} className="text-orange-400 flex-shrink-0" fill="currentColor" />}
                            {!item.isAvailable && (
                              <span className="text-xs bg-red-500/15 text-red-400 px-2 py-0.5 rounded-full">Unavailable</span>
                            )}
                          </div>
                          <p className="text-neutral-500 text-xs mt-0.5 truncate">{item.description}</p>
                        </div>

                        {/* Price */}
                        <span className="text-white font-bold text-sm flex-shrink-0">₹{item.price}</span>

                        {/* Media upload */}
                        <label className="cursor-pointer p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white transition-colors flex-shrink-0">
                          <Upload size={15} />
                          <input
                            type="file"
                            accept="image/*,video/*"
                            className="hidden"
                            onChange={(e) => handleUploadMedia(e, item.id)}
                          />
                        </label>

                        {/* Edit */}
                        <button
                          onClick={() => openEdit(item)}
                          className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white transition-colors flex-shrink-0"
                        >
                          <Pencil size={15} />
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-2 rounded-lg bg-neutral-800 hover:bg-red-500/15 text-neutral-400 hover:text-red-400 transition-colors flex-shrink-0"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>

        {/* Add / Edit Form drawer */}
        {formOpen && (
          <div className="w-96 border-l border-neutral-800 flex flex-col bg-neutral-900">
            <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-800">
              <h2 className="text-white font-bold">{editing ? 'Edit Dish' : 'Add Dish'}</h2>
              <button onClick={() => setFormOpen(false)} className="text-neutral-500 hover:text-white text-sm">Cancel</button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-400 mb-1.5">Name *</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full bg-neutral-800 border border-neutral-700 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-orange-500"
                  placeholder="Dish name"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-400 mb-1.5">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  rows={3}
                  className="w-full bg-neutral-800 border border-neutral-700 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-orange-500 resize-none"
                  placeholder="Describe the dish…"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-400 mb-1.5">Price (₹) *</label>
                <input
                  type="number"
                  value={form.price}
                  onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                  className="w-full bg-neutral-800 border border-neutral-700 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-orange-500"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-400 mb-1.5">Category</label>
                <select
                  value={form.categoryId}
                  onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
                  className="w-full bg-neutral-800 border border-neutral-700 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-orange-500"
                >
                  <option value="">None</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-neutral-400">Chef&apos;s Pick</span>
                <button
                  onClick={() => setForm((f) => ({ ...f, isFeatured: !f.isFeatured }))}
                  className="text-orange-400"
                >
                  {form.isFeatured ? <ToggleRight size={26} /> : <ToggleLeft size={26} className="text-neutral-600" />}
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-neutral-400">Available</span>
                <button
                  onClick={() => setForm((f) => ({ ...f, isAvailable: !f.isAvailable }))}
                  className="text-orange-400"
                >
                  {form.isAvailable ? <ToggleRight size={26} /> : <ToggleLeft size={26} className="text-neutral-600" />}
                </button>
              </div>
            </div>
            <div className="p-5 border-t border-neutral-800">
              <button
                onClick={handleSave}
                disabled={saving || !form.name || !form.price}
                className="w-full bg-orange-500 hover:bg-orange-400 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-colors"
              >
                {saving ? 'Saving…' : editing ? 'Save Changes' : 'Add Dish'}
              </button>
            </div>
          </div>
        )}
      </div>
    </AuthGuard>
  )
}
