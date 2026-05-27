'use client'
import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import MemberLayout from '@/components/shared/MemberLayout'
import { useMemberAuth } from '@/lib/member-auth-context'
import { getMemberTransactions } from '@/lib/firestore'
import { Transaction, RANK_CONFIG, formatCurrency, formatDate, Rank } from '@/types'
import { History, ArrowUp, Smartphone } from 'lucide-react'

const rankColors: Record<Rank, string> = {
  bronze: '#CD7F32', silver: '#9CA3AF', gold: '#F59E0B', platinum: '#22D3EE'
}

export default function MemberHistoryPage() {
  const { member, loading } = useMemberAuth()
  const router = useRouter()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [txLoading, setTxLoading] = useState(true)
  const [txError, setTxError] = useState(false)

  useEffect(() => {
    if (!loading && !member) router.push('/member/login')
  }, [member, loading, router])

  const load = useCallback(async () => {
    if (!member) return
    setTxLoading(true)
    setTxError(false)
    try {
      const txs = await getMemberTransactions(member.id)
      setTransactions(txs)
    } catch (err) {
      console.error('Error loading transactions:', err)
      setTxError(true)
    } finally {
      setTxLoading(false)
    }
  }, [member])

  useEffect(() => { load() }, [load])

  if (!member) return null

  return (
    <MemberLayout>
      <div className="space-y-5 max-w-lg mx-auto lg:max-w-none">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Histori Servis</h1>
          <p className="text-white/40 text-sm mt-1">{transactions.length} transaksi tercatat</p>
        </div>

        {txLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="w-6 h-6 border-2 border-[#C9922B] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : txError ? (
          <div className="glass-card rounded-2xl p-8 text-center">
            <History size={36} className="mx-auto mb-3 text-red-400/40" />
            <p className="text-white/60 text-sm font-medium">Gagal memuat histori servis</p>
            <p className="text-white/30 text-xs mt-1">Pastikan koneksi internet stabil</p>
            <button onClick={load}
              className="mt-4 px-4 py-2 rounded-xl text-xs font-medium bg-[#C9922B]/20 text-[#C9922B] hover:bg-[#C9922B]/30 transition-all">
              Coba Lagi
            </button>
          </div>
        ) : transactions.length === 0 ? (
          <div className="glass-card rounded-2xl p-8 text-center">
            <History size={36} className="mx-auto mb-3 text-white/20" />
            <p className="text-white/40 text-sm">Belum ada histori servis</p>
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.map(t => {
              const color = rankColors[t.rankAfter]
              const date = t.createdAt ? formatDate(t.createdAt instanceof Date ? t.createdAt : (t.createdAt as { toDate(): Date }).toDate()) : '-'
              return (
                <div key={t.id} className="glass-card rounded-2xl p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{ background: `${color}20` }}>
                      <Smartphone size={18} style={{ color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium text-white">{t.deviceType}</p>
                        {t.rankedUp && (
                          <span className="flex items-center gap-1 text-xs text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full">
                            <ArrowUp size={10} /> Rank Up!
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-white/40 mt-0.5 truncate">{t.damageType}</p>
                      {t.notes && <p className="text-xs text-white/30 mt-0.5 italic">{t.notes}</p>}
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-semibold text-white">{formatCurrency(t.finalBill)}</p>
                      <p className="text-xs text-green-400">-{formatCurrency(t.discountAmount)}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
                    <div className="flex items-center gap-3">
                      <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                        style={{ color, background: `${color}20` }}>
                        {RANK_CONFIG[t.rankAfter].label}
                      </span>
                      {t.pointsEarned > 0 && (
                        <span className="text-xs text-[#C9922B]">+{t.pointsEarned} poin</span>
                      )}
                    </div>
                    <p className="text-xs text-white/30">{date}</p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </MemberLayout>
  )
}
