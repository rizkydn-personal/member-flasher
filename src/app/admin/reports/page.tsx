'use client'
import { useEffect, useState, useCallback } from 'react'
import AdminLayout from '@/components/shared/AdminLayout'
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { Transaction, Member, RANK_CONFIG, formatCurrency, Rank } from '@/types'
import { BarChart3, TrendingUp, Users, Receipt, Download } from 'lucide-react'

const rankColors: Record<Rank, string> = {
  bronze: '#CD7F32', silver: '#9CA3AF', gold: '#F59E0B', platinum: '#22D3EE'
}

export default function ReportsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    const [txSnap, mSnap] = await Promise.all([
      getDocs(query(collection(db, 'transactions'), orderBy('createdAt', 'desc'), limit(500))),
      getDocs(collection(db, 'members'))
    ])
    setTransactions(txSnap.docs.map(d => ({ id: d.id, ...d.data() } as Transaction)))
    setMembers(mSnap.docs.map(d => ({ id: d.id, ...d.data() } as Member)))
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  // Monthly grouping
  const monthlyData = transactions.reduce((acc, t) => {
    const d = t.createdAt instanceof Date ? t.createdAt : (t.createdAt as { toDate(): Date }).toDate()
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    if (!acc[key]) acc[key] = { revenue: 0, discount: 0, count: 0, label: d.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }) }
    acc[key].revenue += t.finalBill
    acc[key].discount += t.discountAmount
    acc[key].count += 1
    return acc
  }, {} as Record<string, { revenue: number; discount: number; count: number; label: string }>)

  const months = Object.entries(monthlyData).sort((a, b) => a[0].localeCompare(b[0])).slice(-6)
  const maxRevenue = Math.max(...months.map(([, v]) => v.revenue), 1)

  const totalRevenue = transactions.reduce((s, t) => s + t.finalBill, 0)
  const totalDiscount = transactions.reduce((s, t) => s + t.discountAmount, 0)
  const totalTransactions = transactions.length
  const avgTransaction = totalTransactions > 0 ? totalRevenue / totalTransactions : 0

  const byRank = {
    bronze: members.filter(m => m.rank === 'bronze').length,
    silver: members.filter(m => m.rank === 'silver').length,
    gold: members.filter(m => m.rank === 'gold').length,
    platinum: members.filter(m => m.rank === 'platinum').length,
  }

  // Top members by spend
  const topMembers = [...members].sort((a, b) => b.totalSpend - a.totalSpend).slice(0, 5)

  const exportCSV = () => {
    const rows = [
      ['Nama', 'ID Member', 'Rank', 'Transaksi', 'Total Spend', 'Total Diskon', 'Poin'],
      ...members.map(m => [m.name, m.memberId, RANK_CONFIG[m.rank].label, m.totalTransactions, m.totalSpend, m.totalDiscountReceived, m.points])
    ]
    const csv = rows.map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `era-flasher-members-${new Date().toISOString().split('T')[0]}.csv`
    a.click(); URL.revokeObjectURL(url)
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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-white">Laporan</h1>
            <p className="text-white/40 text-sm mt-1">Analitik & statistik bisnis</p>
          </div>
          <button onClick={exportCSV}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-white/8 text-white/60 hover:text-white hover:bg-white/12 border border-white/10 transition-all">
            <Download size={15} /> Export CSV
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Pendapatan', value: formatCurrency(totalRevenue), icon: TrendingUp, color: '#10B981' },
            { label: 'Total Transaksi', value: totalTransactions, icon: Receipt, color: '#C9922B' },
            { label: 'Total Member', value: members.length, icon: Users, color: '#3B82F6' },
            { label: 'Rata-rata / Transaksi', value: formatCurrency(avgTransaction), icon: BarChart3, color: '#8B5CF6' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="glass-card rounded-2xl p-5">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: `${color}20` }}>
                <Icon size={18} style={{ color }} />
              </div>
              <p className="text-xl font-bold text-white font-display">{value}</p>
              <p className="text-xs text-white/40 mt-1">{label}</p>
            </div>
          ))}
        </div>

        {/* Monthly Revenue Chart */}
        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-sm font-medium text-white/60 uppercase tracking-wider mb-5">Pendapatan 6 Bulan Terakhir</h2>
          {months.length === 0 ? (
            <p className="text-white/30 text-sm text-center py-8">Belum ada data transaksi</p>
          ) : (
            <div className="flex items-end gap-3 h-40">
              {months.map(([key, data]) => {
                const pct = (data.revenue / maxRevenue) * 100
                return (
                  <div key={key} className="flex-1 flex flex-col items-center gap-2">
                    <p className="text-xs text-white/50 font-medium">{formatCurrency(data.revenue).replace('Rp\u00a0', 'Rp').replace(/\.000$/, 'k')}</p>
                    <div className="w-full rounded-t-lg transition-all duration-700 relative group"
                      style={{ height: `${Math.max(pct, 4)}%`, background: 'linear-gradient(180deg, #C9922B 0%, #E8B84B 100%)' }}>
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-[#1E1E2A] text-white text-xs px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-all whitespace-nowrap border border-white/10 z-10 pointer-events-none">
                        {data.count} transaksi
                      </div>
                    </div>
                    <p className="text-xs text-white/30">{data.label}</p>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Rank Distribution */}
          <div className="glass-card rounded-2xl p-6">
            <h2 className="text-sm font-medium text-white/60 uppercase tracking-wider mb-4">Distribusi Rank</h2>
            <div className="space-y-3">
              {(Object.entries(byRank) as [Rank, number][]).map(([rank, count]) => {
                const color = rankColors[rank]
                const pct = members.length > 0 ? Math.round((count / members.length) * 100) : 0
                return (
                  <div key={rank}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium" style={{ color }}>{RANK_CONFIG[rank].icon} {RANK_CONFIG[rank].label}</span>
                      <span className="text-sm text-white/60">{count} member ({pct}%)</span>
                    </div>
                    <div className="h-2 bg-white/8 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, background: color }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Top Members */}
          <div className="glass-card rounded-2xl p-6">
            <h2 className="text-sm font-medium text-white/60 uppercase tracking-wider mb-4">Top 5 Member</h2>
            <div className="space-y-3">
              {topMembers.length === 0 ? (
                <p className="text-white/30 text-sm text-center py-4">Belum ada data</p>
              ) : topMembers.map((m, i) => {
                const color = rankColors[m.rank]
                return (
                  <div key={m.id} className="flex items-center gap-3">
                    <span className="w-6 text-xs text-white/30 font-mono text-center">{i + 1}</span>
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                      style={{ background: `${color}30` }}>
                      {m.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{m.name}</p>
                      <p className="text-xs text-white/30">{m.totalTransactions}× transaksi</p>
                    </div>
                    <p className="text-sm font-semibold text-white/80">{formatCurrency(m.totalSpend)}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Discount Summary */}
        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-sm font-medium text-white/60 uppercase tracking-wider mb-4">Ringkasan Diskon</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {(Object.entries(byRank) as [Rank, number][]).map(([rank]) => {
              const txByRank = transactions.filter(t => t.rankAfter === rank)
              const totalDisc = txByRank.reduce((s, t) => s + t.discountAmount, 0)
              const color = rankColors[rank]
              return (
                <div key={rank} className="rounded-xl p-4 border border-white/8" style={{ background: `${color}10` }}>
                  <p className="text-xs font-medium mb-2" style={{ color }}>{RANK_CONFIG[rank].icon} {RANK_CONFIG[rank].label}</p>
                  <p className="text-lg font-bold text-white font-display">{formatCurrency(totalDisc)}</p>
                  <p className="text-xs text-white/30 mt-1">{txByRank.length} transaksi · {RANK_CONFIG[rank].discountPercent}% diskon</p>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
