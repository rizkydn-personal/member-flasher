'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useMemberAuth } from '@/lib/member-auth-context'
import { LayoutDashboard, History, Gift, User, LogOut, Menu, X, Zap, Clock } from 'lucide-react'
import clsx from 'clsx'

const navItems = [
  { href: '/member/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/member/history', label: 'Histori Servis', icon: History },
  { href: '/member/redeem', label: 'Tukar Poin', icon: Gift },
  { href: '/member/redeem/history', label: 'Histori Poin', icon: Clock },
  { href: '/member/profile', label: 'Profil', icon: User },
]

export default function MemberLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { logout, member } = useMemberAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    router.push('/member/login')
  }

  return (
    <div className="min-h-screen bg-[#0A0A0F]">
      {/* Mobile Header */}
      <header className="sticky top-0 z-40 flex items-center gap-3 px-4 py-3 bg-[#0A0A0F]/90 backdrop-blur border-b border-white/8 lg:hidden">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#C9922B] to-[#E8B84B] flex items-center justify-center">
          <Zap size={14} className="text-black" />
        </div>
        <p className="text-sm font-semibold text-white font-display flex-1">Era Flasher</p>
        <button onClick={() => setMenuOpen(!menuOpen)} className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/5">
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMenuOpen(false)} />
          <div className="absolute top-0 right-0 h-full w-64 bg-[#0F0F17] border-l border-white/8 p-4 flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm font-semibold text-white font-display">Menu</p>
              <button onClick={() => setMenuOpen(false)} className="text-white/40"><X size={18} /></button>
            </div>
            <nav className="flex-1 space-y-1">
              {navItems.map(({ href, label, icon: Icon }) => {
                const active = pathname === href
                return (
                  <Link key={href} href={href} onClick={() => setMenuOpen(false)}
                    className={clsx('flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all',
                      active ? 'bg-[#C9922B]/15 text-[#C9922B] font-medium' : 'text-white/50 hover:text-white hover:bg-white/5')}>
                    <Icon size={18} />{label}
                  </Link>
                )
              })}
            </nav>
            <button onClick={handleLogout}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all">
              <LogOut size={18} />Keluar
            </button>
          </div>
        </div>
      )}

      <div className="flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex fixed inset-y-0 left-0 w-60 flex-col bg-[#0F0F17] border-r border-white/8">
          <div className="flex items-center gap-3 px-5 py-5 border-b border-white/8">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#C9922B] to-[#E8B84B] flex items-center justify-center">
              <Zap size={16} className="text-black" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white font-display">Era Flasher</p>
              <p className="text-xs text-white/30">Member Area</p>
            </div>
          </div>
          {member && (
            <div className="px-5 py-4 border-b border-white/8">
              <p className="text-sm font-medium text-white truncate">{member.name}</p>
              <p className="text-xs text-white/40">{member.memberId}</p>
            </div>
          )}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {navItems.map(({ href, label, icon: Icon }) => {
              const active = pathname === href
              return (
                <Link key={href} href={href}
                  className={clsx('flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all',
                    active ? 'bg-[#C9922B]/15 text-[#C9922B] font-medium' : 'text-white/50 hover:text-white hover:bg-white/5')}>
                  <Icon size={18} />{label}
                </Link>
              )
            })}
          </nav>
          <div className="px-3 py-4 border-t border-white/8">
            <button onClick={handleLogout}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all w-full">
              <LogOut size={18} />Keluar
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 lg:ml-60 p-4 lg:p-6 pb-24 lg:pb-6">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 inset-x-0 z-40 bg-[#0F0F17]/95 backdrop-blur border-t border-white/8 flex lg:hidden">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link key={href} href={href}
              className={clsx('flex-1 flex flex-col items-center py-3 gap-1 text-xs transition-all',
                active ? 'text-[#C9922B]' : 'text-white/30 hover:text-white/60')}>
              <Icon size={20} />
              <span>{label}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
