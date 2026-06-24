'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  ClipboardList,
  UtensilsCrossed,
  TableProperties,
  BookImage,
  LogOut,
  ChefHat,
} from 'lucide-react'
import { useAuthStore } from '@/store/authStore'

const NAV = [
  { href: '/orders',  label: 'Orders',  Icon: ClipboardList },
  { href: '/menu',    label: 'Menu',    Icon: UtensilsCrossed },
  { href: '/tables',  label: 'Tables',  Icon: TableProperties },
  { href: '/stories', label: 'Stories', Icon: BookImage },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, clearAuth } = useAuthStore()

  const handleLogout = () => {
    clearAuth()
    router.replace('/login')
  }

  return (
    <aside className="w-60 min-h-screen bg-neutral-900 border-r border-neutral-800 flex flex-col">
      {/* Brand */}
      <div className="px-6 py-5 border-b border-neutral-800">
        <div className="flex items-center gap-2">
          <ChefHat className="text-orange-500" size={22} />
          <span className="text-white font-extrabold text-lg tracking-tight">MenuGram</span>
        </div>
        <p className="text-neutral-500 text-xs mt-1 truncate">{user?.name}</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV.map(({ href, label, Icon }) => {
          const active = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-orange-500/15 text-orange-400'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
              }`}
            >
              <Icon size={18} />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-neutral-800">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-neutral-400 hover:text-red-400 hover:bg-neutral-800 w-full transition-colors"
        >
          <LogOut size={18} />
          Log out
        </button>
      </div>
    </aside>
  )
}
