'use client'
import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { User, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { getAdminUser } from '@/lib/firestore'
import { AdminUser } from '@/types'

interface AuthContextType {
  user: User | null
  adminData: AdminUser | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [adminData, setAdminData] = useState<AdminUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u)
      if (u) {
        try {
          const token = await u.getIdToken()
          document.cookie = `admin-token=${token}; path=/; max-age=86400; SameSite=Lax`
        } catch (err) {
          console.error('Error setting auth token:', err)
        }
        const data = await getAdminUser(u.uid)
        setAdminData(data)
      } else {
        document.cookie = 'admin-token=; path=/; max-age=0; SameSite=Lax'
        setAdminData(null)
      }
      setLoading(false)
    })
    return unsub
  }, [])

  const login = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password)
  }

  const logout = async () => {
    document.cookie = 'admin-token=; path=/; max-age=0; SameSite=Lax'
    await signOut(auth)
  }

  return (
    <AuthContext.Provider value={{ user, adminData, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)