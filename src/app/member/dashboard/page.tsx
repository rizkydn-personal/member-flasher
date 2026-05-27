'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import MemberLayout from '@/components/shared/MemberLayout'
import { useMemberAuth } from '@/lib/member-auth-context'
import { RANK_CONFIG, formatCurrency, getRankProgress, getNextRank } from '@/types'
import { QRCodeSVG } from 'qrcode.react'
import { Coins, Receipt, TrendingDown, Crown } from 'lucide-react'

export default function MemberDashboardPage() {
  const { member, loading } = useMemberAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !member) router.push('/member/login')
  }, [member, loading, router])

  if (!member) return null

  const rankConfig = RANK_CONFIG[member.rank]
  const nextRank = getNextRank(member.rank)
  const nextRankConfig = nextRank ? RANK_CONFIG[nextRank] : null
  const progress = getRankProgress(member.totalTransactions, member.rank)
  const txToNext = nextRankConfig ? nextRankConfig.minTransactions - member.totalTransactions : 0

  return (
    <MemberLayout>
      <div className="space-y-5 max-w-lg mx-auto lg:max-w-none">
        {/* Member Card */}
        <div className="rounded-2xl p-5 relative overflow-hidden"
          style={{ background: rankConfig.gradient }}>
          <div className="absolute inset-0 opacity-10"
            style={{ backgroundImage: 'radial-gradient(circle at 80% 20%, white 0%, transparent 60%)' }} />
          <div className="relative z-10">
            <div className="flex items-start justify-between mb-6">
              <div>
                <p className="text-black/60 text-xs font-medium uppercase tracking-wider">Member Card</p>
                <p className="text-black font-display font-bold text-xl mt-0.5">{member.name}</p>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-black/70 bg-black/10 px-2.5 py-1 rounded-full">
                  {rankConfig.icon} {rankConfig.label}
                </span>
              </div>
            </div>
            <p className="text-black/50 text-xs font-mono mb-1">{member.memberId}</p>
            <div className="flex items-end justify-between mt-4">
              <div>
                <p className="text-black/60 text-xs">Poin Aktif</p>
                <p className="text-black font-display font-bold text-2xl">{member.points}</p>
              </div>
              <div className="bg-white/90 rounded-xl p-2">
                <QRCodeSVG value={member.qrData || member.memberId} size={56} />
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total Transaksi', value: member.totalTransactions + '×', icon: Receipt, color: '#C9922B' },
            { label: 'Saldo Poin', value: String(member.points), icon: Coins, color: '#8B5CF6' },
            { label: 'Total Diskon', value: formatCurrency(member.totalDiscountReceived), icon: TrendingDown, color: '#10B981' },
            { label: 'Total Spend', value: formatCurrency(member.totalSpend), icon: Crown, color: '#3B82F6' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="glass-card rounded-2xl p-4">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center mb-2" style={{ background: `${color}20` }}>
                <Icon size={16} style={{ color }} />
              </div>
              <p className="text-base font-bold text-white font-display">{value}</p>
              <p className="text-xs text-white/40 mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Rank Progress */}
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs text-white/40 uppercase tracking-wider">Rank Progress</p>
              <p className="text-white font-medium mt-0.5">
                <span style={{ color: rankConfig.color }}>{rankConfig.icon} {rankConfig.label}</span>
                {nextRankConfig && <span className="text-white/40"> → {nextRankConfig.icon} {nextRankConfig.label}</span>}
              </p>
            </div>
            <span className="text-2xl font-bold font-display text-white">{progress}%</span>
          </div>
          <div className="h-2.5 bg-white/8 rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all duration-1000"
              style={{ width: `${progress}%`, background: rankConfig.gradient }} />
          </div>
          {nextRankConfig && txToNext > 0 && (
            <p className="text-xs text-white/30 mt-2">
              {txToNext} transaksi lagi untuk naik ke <span style={{ color: RANK_CONFIG[nextRank!].color }}>{nextRankConfig.label}</span>
            </p>
          )}
          {!nextRank && <p className="text-xs text-[#22D3EE] mt-2">💎 Kamu sudah mencapai rank tertinggi!</p>}
        </div>

        {/* Perks */}
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs text-white/40 uppercase tracking-wider mb-3">Keuntungan Rank {rankConfig.label}</p>
          <div className="grid grid-cols-1 gap-2">
            {rankConfig.perks.map((perk, i) => (
              <div key={i} className="flex items-center gap-2.5 py-1.5">
                <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: rankConfig.color }} />
                <p className="text-sm text-white/70">{perk}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </MemberLayout>
  )
}
