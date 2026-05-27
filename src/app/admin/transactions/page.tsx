'use client'
import { useEffect, useState, useCallback } from 'react'
import AdminLayout from '@/components/shared/AdminLayout'
import { collection, getDocs, query, orderBy, limit, where } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { Transaction, RANK_CONFIG, formatCurrency, formatDate, Rank } from '@/types'
import { Receipt, Search, ArrowUp, MessageCircle } from 'lucide-react'
import clsx from 'clsx'

const rankColors: Record<Rank, string> = {
  bronze: '#CD7F32', silver: '#9CA3AF', gold: '#F59E0B', platinum: '#22D3EE'
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    const snap = await getDocs(query(collection(db, 'transactions'), orderBy('createdAt', 'desc'), limit(200)))
    setTransactions(snap.docs.map(d => ({ id: d.id, ...d.data() } as Transaction)))
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = transactions.filter(t => {
    const q = search.toLowerCase()
    return !q || t.memberName.toLowerCase().includes(q) || t.memberPhone.includes(q) || t.deviceType.toLowerCase().includes(q)
  })

  const totalRevenue = filtered.reduce((s, t) => s + t.finalBill, 0)
  const totalDiscount = filtered.reduce((s, t) => s + t.discountAmount, 0)

  const buildWhatsApp = (t: Transaction) => {
    const rankConfig = RANK_CONFIG[t.rankAfter]
    const msg = `*Nota Servis Era Flasher* 🔧\n\nHalo *${t.memberName}*!\n\nTerima kasih telah mempercayakan servis HP Anda.\n\n📱 *Detail Servis:*\n• HP: ${t.deviceType}\n• Kerusakan: ${t.damageType}\n• Total Tagihan: ${formatCurrency(t.totalBill)}\n• Diskon (${rankConfig?.discountPercent || 0}%): -${formatCurrency(t.discountAmount)}\n• *Total Bayar: ${formatCurrency(t.finalBill)}*\n\n🏅 Rank: *${rankConfig?.label}*${t.rankedUp ? ' ⬆️ (Naik Rank!)' : ''}\n💰 Poin diperoleh: +${t.pointsEarned} poin\n\nSampai jumpa lagi! 🙏`
    return `https://wa.me/${t.memberPhone.replace(/^0/, '62').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(msg)}`
  }

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Transaksi</h1>
          <p className="text-white/40 text-sm mt-1">Histori semua transaksi servis</p>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Transaksi', value: filtered.length, color: '#C9922B' },
            { label: 'Total Pendapatan', value: formatCurrency(totalRevenue), color: '#10B981' },
            { label: 'Total Diskon', value: formatCurrency(totalDiscount), color: '#3B82F6' },
            { label: 'Rank Up', value: filtered.filter(t => t.rankedUp).length + ' member', color: '#8B5CF6' },
          ].map(({ label, value, color }) => (
            <div key={label} className="glass-card rounded-2xl p-4">
              <p className="text-xs text-white/40 uppercase tracking-wider">{label}</p>
              <p className="text-xl font-bold text-white mt-1 font-display">{value}</p>
              <div className="h-0.5 rounded-full mt-3" style={{ background: `${color}40` }} />
            </div>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Cari nama member, HP, atau jenis HP..."
            className="input-dark w-full pl-9 pr-4 py-2.5 rounded-xl text-sm" />
        </div>

        {/* Table */}
        <div className="glass-card rounded-2xl overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="w-6 h-6 border-2 border-[#C9922B] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-white/30 text-sm">
              <Receipt size={32} className="mx-auto mb-3 opacity-30" />
              Belum ada transaksi
            </div>
          ) : (
            <div>
              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/8">
                      {['Member', 'Perangkat', 'Tagihan', 'Diskon', 'Bayar', 'Poin', 'Rank', 'Tanggal', ''].map(h => (
                        <th key={h} className="text-left px-4 py-3 text-xs text-white/40 font-medium uppercase tracking-wider whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(t => {
                      const color = rankColors[t.rankAfter]
                      const date = t.createdAt ? formatDate(t.createdAt instanceof Date ? t.createdAt : (t.createdAt as { toDate(): Date }).toDate()) : '-'
                      return (
                        <tr key={t.id} className="border-b border-white/5 last:border-0 hover:bg-white/3 transition-colors">
                          <td className="px-4 py-3">
                            <p className="font-medium text-white whitespace-nowrap">{t.memberName}</p>
                            <p className="text-xs text-white/30">{t.memberPhone}</p>
                          </td>
                          <td className="px-4 py-3">
                            <p className="text-white/80 whitespace-nowrap">{t.deviceType}</p>
                            <p className="text-xs text-white/30 max-w-[120px] truncate">{t.damageType}</p>
                          </td>
                          <td className="px-4 py-3 text-white/60 whitespace-nowrap">{formatCurrency(t.totalBill)}</td>
                          <td className="px-4 py-3 text-green-400 whitespace-nowrap">-{formatCurrency(t.discountAmount)}</td>
                          <td className="px-4 py-3 font-medium text-white whitespace-nowrap">{formatCurrency(t.finalBill)}</td>
                          <td className="px-4 py-3 text-[#C9922B]">+{t.pointsEarned}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1">
                              <span className="text-xs px-2 py-0.5 rounded-full whitespace-nowrap font-medium"
                                style={{ color, background: `${color}20` }}>
                                {RANK_CONFIG[t.rankAfter].label}
                              </span>
                              {t.rankedUp && <ArrowUp size={12} className="text-green-400" />}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-white/40 text-xs whitespace-nowrap">{date}</td>
                          <td className="px-4 py-3">
                            <a href={buildWhatsApp(t)} target="_blank" rel="noopener noreferrer"
                              className="p-1.5 rounded-lg text-white/30 hover:text-green-400 hover:bg-green-500/10 transition-all inline-flex">
                              <MessageCircle size={15} />
                            </a>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card List View */}
              <div className="block md:hidden divide-y divide-white/5">
                {filtered.map(t => {
                  const color = rankColors[t.rankAfter]
                  const date = t.createdAt ? formatDate(t.createdAt instanceof Date ? t.createdAt : (t.createdAt as { toDate(): Date }).toDate()) : '-'
                  return (
                    <div key={t.id} className="p-4 space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-semibold text-white text-sm">{t.memberName}</p>
                          <p className="text-xs text-white/40">{t.memberPhone}</p>
                        </div>
                        <div className="flex flex-col items-end">
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                              style={{ color, background: `${color}20` }}>
                              {RANK_CONFIG[t.rankAfter].label}
                            </span>
                            {t.rankedUp && <ArrowUp size={10} className="text-green-400" />}
                          </div>
                          <p className="text-[10px] text-white/30 mt-1">{date}</p>
                        </div>
                      </div>

                      <div className="bg-white/3 border border-white/5 rounded-xl p-3 grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <p className="text-white/40">Perangkat</p>
                          <p className="font-medium text-white/80 mt-0.5 truncate">{t.deviceType}</p>
                          <p className="text-[10px] text-white/30 truncate">{t.damageType}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-white/40">Bayar (Tagihan)</p>
                          <p className="font-bold text-[#C9922B] mt-0.5">{formatCurrency(t.finalBill)}</p>
                          <p className="text-[10px] text-white/35 mt-0.5">Tagihan: {formatCurrency(t.totalBill)}</p>
                        </div>
                        <div className="mt-1 pt-1 border-t border-white/5 col-span-2 flex justify-between items-center text-[10px]">
                          <span className="text-green-400">Diskon: -{formatCurrency(t.discountAmount)}</span>
                          <span className="text-[#C9922B] font-medium">+{t.pointsEarned} Poin</span>
                        </div>
                      </div>

                      <div className="flex justify-end pt-1">
                        <a href={buildWhatsApp(t)} target="_blank" rel="noopener noreferrer"
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-green-600/20 text-green-400 text-xs font-semibold border border-green-500/10 hover:bg-green-600/30 transition-all">
                          <MessageCircle size={13} />
                          Kirim Nota WA
                        </a>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
