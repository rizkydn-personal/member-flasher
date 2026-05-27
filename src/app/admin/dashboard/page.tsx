'use client'
import { useEffect, useState } from 'react'
import AdminLayout from '@/components/shared/AdminLayout'
import { getMembers } from '@/lib/firestore'
import { Member, RANK_CONFIG, formatCurrency } from '@/types'
import { Users, Receipt, TrendingUp, Gift, Crown, Medal, Shield, Star } from 'lucide-react'

export default function DashboardPage() {
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getMembers().then(m => { setMembers(m); setLoading(false) })
  }, [])

  const totalMembers = members.length
  const totalTransactions = members.reduce((s, m) => s + m.totalTransactions, 0)
  const totalDiscount = members.reduce((s, m) => s + m.totalDiscountReceived, 0)
  const totalPoints = members.reduce((s, m) => s + m.points, 0)

  const byRank = {
    bronze: members.filter(m => m.rank === 'bronze').length,
    silver: members.filter(m => m.rank === 'silver').length,
    gold: members.filter(m => m.rank === 'gold').length,
    platinum: members.filter(m => m.rank === 'platinum').length,
  }

  const rankIcons = { bronze: Shield, silver: Medal, gold: Star, platinum: Crown }
  const rankColors = {
    bronze: '#CD7F32', silver: '#9CA3AF', gold: '#F59E0B', platinum: '#22D3EE'
  }

  if (loading) return (
    <AdminLayout>
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-[#C9922B] border-t-transparent rounded-full animate-spin" />
      </div>
    </AdminLayout>
  )

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Dashboard</h1>
          <p className="text-white/40 text-sm mt-1">Ringkasan sistem member Era Flasher</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Member', value: totalMembers, icon: Users, color: '#C9922B' },
            { label: 'Total Transaksi', value: totalTransactions, icon: Receipt, color: '#3B82F6' },
            { label: 'Total Diskon', value: formatCurrency(totalDiscount), icon: TrendingUp, color: '#10B981' },
            { label: 'Total Poin', value: totalPoints.toLocaleString('id-ID'), icon: Gift, color: '#8B5CF6' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="glass-card rounded-2xl p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}20` }}>
                  <Icon size={20} style={{ color }} />
                </div>
              </div>
              <p className="text-2xl font-bold text-white font-display">{value}</p>
              <p className="text-xs text-white/40 mt-1">{label}</p>
            </div>
          ))}
        </div>

        {/* Rank Distribution */}
        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-sm font-medium text-white/60 uppercase tracking-wider mb-4">Distribusi Rank Member</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {(Object.entries(byRank) as [keyof typeof byRank, number][]).map(([rank, count]) => {
              const Icon = rankIcons[rank]
              const color = rankColors[rank]
              const config = RANK_CONFIG[rank]
              const pct = totalMembers > 0 ? Math.round((count / totalMembers) * 100) : 0
              return (
                <div key={rank} className="rounded-xl p-4 border border-white/8" style={{ background: `${color}10` }}>
                  <div className="flex items-center gap-2 mb-3">
                    <Icon size={16} style={{ color }} />
                    <span className="text-sm font-medium" style={{ color }}>{config.label}</span>
                  </div>
                  <p className="text-2xl font-bold text-white">{count}</p>
                  <div className="mt-2 h-1 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
                  </div>
                  <p className="text-xs text-white/30 mt-1">{pct}% dari total</p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Recent Members */}
        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-sm font-medium text-white/60 uppercase tracking-wider mb-4">Member Terbaru</h2>
          {members.length === 0 ? (
            <p className="text-white/30 text-sm text-center py-8">Belum ada member</p>
          ) : (
            <div className="space-y-3">
              {members.slice(0, 5).map(m => {
                const color = rankColors[m.rank]
                return (
                  <div key={m.id} className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white" style={{ background: `${color}30` }}>
                      {m.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{m.name}</p>
                      <p className="text-xs text-white/30">{m.memberId} · {m.phone}</p>
                    </div>
                    <span className="text-xs px-2 py-1 rounded-full font-medium" style={{ color, background: `${color}20` }}>
                      {RANK_CONFIG[m.rank].label}
                    </span>
                    <span className="text-xs text-white/30">{m.totalTransactions}×</span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}