'use client'
import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import MemberLayout from '@/components/shared/MemberLayout'
import { useMemberAuth } from '@/lib/member-auth-context'
import { getMemberRedeemClaims } from '@/lib/firestore'
import { RedeemClaim, formatDate } from '@/types'
import { Gift, Clock, CheckCircle2, XCircle, RefreshCw } from 'lucide-react'

export default function MemberRedeemHistoryPage() {
  const { member, loading } = useMemberAuth()
  const router = useRouter()
  const [claims, setClaims] = useState<RedeemClaim[]>([])
  const [claimsLoading, setClaimsLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!loading && !member) router.push('/member/login')
  }, [member, loading, router])

  const load = useCallback(async () => {
    if (!member) return
    setClaimsLoading(true)
    setError(false)
    try {
      const data = await getMemberRedeemClaims(member.id)
      setClaims(data)
    } catch (err) {
      console.error('Error loading claims history:', err)
      setError(true)
    } finally {
      setClaimsLoading(false)
    }
  }, [member])

  useEffect(() => { load() }, [load])

  if (!member) return null

  const statusBadge = (status: string) => {
    const map: Record<string, { color: string; icon: typeof Clock; label: string }> = {
      pending: { color: '#F59E0B', icon: Clock, label: 'Pending' },
      processing: { color: '#3B82F6', icon: RefreshCw, label: 'Diproses' },
      completed: { color: '#10B981', icon: CheckCircle2, label: 'Selesai' },
      rejected: { color: '#EF4444', icon: XCircle, label: 'Ditolak' },
    }
    const s = map[status] || map.pending
    const Icon = s.icon
    return (
      <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium"
        style={{ color: s.color, background: `${s.color}20` }}>
        <Icon size={11} className={status === 'processing' ? 'animate-spin' : ''} /> {s.label}
      </span>
    )
  }

  return (
    <MemberLayout>
      <div className="space-y-5 max-w-lg mx-auto lg:max-w-none">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-white">Histori Penukaran Poin</h1>
            <p className="text-white/40 text-sm mt-1">{claims.length} penukaran tercatat</p>
          </div>
          <button onClick={load} disabled={claimsLoading}
            className="p-2.5 rounded-xl text-white/40 hover:text-white hover:bg-white/8 border border-white/10 transition-all disabled:opacity-50">
            <RefreshCw size={16} className={claimsLoading ? 'animate-spin' : ''} />
          </button>
        </div>

        {claimsLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="w-6 h-6 border-2 border-[#C9922B] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : error ? (
          <div className="glass-card rounded-2xl p-8 text-center">
            <Gift size={36} className="mx-auto mb-3 text-red-400/40" />
            <p className="text-white/60 text-sm font-medium">Gagal memuat histori penukaran</p>
            <button onClick={load}
              className="mt-4 px-4 py-2 rounded-xl text-xs font-medium bg-[#C9922B]/20 text-[#C9922B] hover:bg-[#C9922B]/30 transition-all">
              Coba Lagi
            </button>
          </div>
        ) : claims.length === 0 ? (
          <div className="glass-card rounded-2xl p-8 text-center">
            <Gift size={36} className="mx-auto mb-3 text-white/20" />
            <p className="text-white/40 text-sm">Belum ada riwayat penukaran poin</p>
          </div>
        ) : (
          <div className="space-y-3">
            {claims.map(claim => {
              const date = claim.createdAt ? formatDate(claim.createdAt instanceof Date ? claim.createdAt : (claim.createdAt as { toDate(): Date }).toDate()) : '-'
              return (
                <div key={claim.id} className="glass-card rounded-2xl p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#C9922B]/20 flex items-center justify-center shrink-0">
                      <Gift size={18} className="text-[#C9922B]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white truncate">{claim.itemName}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        {statusBadge(claim.status)}
                        <span className="text-xs text-white/30 font-mono">{date}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-[#C9922B] font-display">-{claim.pointsUsed} Poin</p>
                    </div>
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
