'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import {
  LayoutDashboard, Users, Receipt, Gift, ScanLine,
  BarChart3, LogOut, Menu, X, Zap
} from 'lucide-react'
import clsx from 'clsx'

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/scan', label: 'Scan Member', icon: ScanLine },
  { href: '/admin/members', label: 'Members', icon: Users },
  { href: '/admin/transactions', label: 'Transaksi', icon: Receipt },
  { href: '/admin/redeem', label: 'Redeem', icon: Gift },
  { href: '/admin/reports', label: 'Laporan', icon: BarChart3 },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { logout, user, loading } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login')
    }
  }, [user, loading, router])

  const handleLogout = async () => {
    await logout()
    router.push('/login')
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#0A0A0F] flex flex-col items-center justify-center relative overflow-hidden">
        {/* Background glow layers */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full opacity-20"
            style={{ background: 'radial-gradient(circle, #C9922B 0%, transparent 70%)' }} />
          <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full opacity-20"
            style={{ background: 'radial-gradient(circle, #1E2EC4 0%, transparent 70%)' }} />
        </div>
        
        {/* Elegant Animated Spinner & Brand Name */}
        <div className="relative flex flex-col items-center z-10 animate-fade-in">
          <div className="relative mb-6 flex items-center justify-center">
            {/* Pulsing glow ring */}
            <div className="absolute w-20 h-20 bg-[#C9922B]/20 blur-xl rounded-full animate-pulse" />
            
            {/* Spinning gold border */}
            <div className="w-16 h-16 border-2 border-[#C9922B]/20 border-t-[#C9922B] rounded-full animate-spin duration-700" />
            
            {/* Zap logo in middle */}
            <div className="absolute w-10 h-10 rounded-xl bg-gradient-to-br from-[#C9922B] to-[#E8B84B] flex items-center justify-center shadow-lg shadow-[#C9922B]/20">
              <Zap size={18} className="text-black animate-pulse" />
            </div>
          </div>
          <p className="font-display text-sm font-semibold text-white tracking-widest uppercase">Era Flasher</p>
          <p className="text-white/30 text-xs mt-1">Verifikasi autentikasi...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0A0A0F] flex">
      <aside className={clsx(
        'fixed inset-y-0 left-0 z-50 w-64 flex flex-col transition-transform duration-300',
        'bg-[#0F0F17] border-r border-white/8',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}>
        <div className="flex items-center gap-3 px-6 py-5 border-b border-white/8">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#C9922B] to-[#E8B84B] flex items-center justify-center">
            <Zap size={16} className="text-black" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white font-display">Era Flasher</p>
            <p className="text-xs text-white/30">Admin Panel</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + '/')
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setSidebarOpen(false)}
                className={clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200',
                  active
                    ? 'bg-[#C9922B]/15 text-[#C9922B] font-medium'
                    : 'text-white/50 hover:text-white hover:bg-white/5'
                )}
              >
                <Icon size={18} />
                {label}
              </Link>
            )
          })}
        </nav>

        <div className="px-3 py-4 border-t border-white/8">
          <div className="px-3 py-2 mb-2">
            <p className="text-xs text-white/40 truncate">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all w-full"
          >
            <LogOut size={18} />
            Keluar
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen max-w-full overflow-x-hidden">
        <header className="sticky top-0 z-30 flex items-center gap-4 px-4 py-3 bg-[#0A0A0F]/80 backdrop-blur border-b border-white/8">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/5"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="flex-1" />
        </header>
        <main className="flex-1 p-4 lg:p-6 max-w-full overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  )
}