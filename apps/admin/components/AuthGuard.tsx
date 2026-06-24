'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { user, hydrate } = useAuthStore()

  useEffect(() => {
    hydrate()
  }, [hydrate])

  useEffect(() => {
    if (user === null) {
      // brief delay to let hydrate run
      const t = setTimeout(() => {
        const token = localStorage.getItem('admin_token')
        if (!token) router.replace('/login')
      }, 50)
      return () => clearTimeout(t)
    }
  }, [user, router])

  return <>{children}</>
}
