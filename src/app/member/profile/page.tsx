'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import MemberLayout from '@/components/shared/MemberLayout'
import { useMemberAuth } from '@/lib/member-auth-context'
import { updateMember } from '@/lib/firestore'
import { RANK_CONFIG, formatCurrency, formatDate, getRankProgress, getNextRank, maskPhoneNumber } from '@/types'
import { QRCodeSVG } from 'qrcode.react'
import { Share2 } from 'lucide-react'
import toast from 'react-hot-toast'

export default function MemberProfilePage() {
  const { member, loading } = useMemberAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !member) router.push('/member/login')
  }, [member, loading, router])

  if (!member) return null

  const rankConfig = RANK_CONFIG[member.rank]
  const nextRank = getNextRank(member.rank)
  const progress = getRankProgress(member.totalTransactions, member.rank)

  const handleShare = () => {
    const text = `Saya adalah Member Era Flasher!\nID: ${member.memberId}\nRank: ${rankConfig.label}\nTotal Transaksi: ${member.totalTransactions}×\n\nService HP Terpercaya 🔧`
    if (navigator.share) {
      navigator.share({ title: 'Era Flasher Member', text })
    } else {
      navigator.clipboard.writeText(text)
      toast.success('Info member disalin!')
    }
  }

  return (
    <MemberLayout>
      <div className="space-y-5 max-w-lg mx-auto">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-display font-bold text-white">Profil</h1>
          <div className="flex gap-2">
            <button onClick={handleShare}
              className="p-2.5 rounded-xl text-white/40 hover:text-white hover:bg-white/8 border border-white/10 transition-all">
              <Share2 size={16} />
            </button>
          </div>
        </div>

        {/* Profile Shape Card */}
        <div className="glass-card rounded-2xl overflow-hidden">
          {/* Hexagonal shape header */}
          <div className="h-24 relative" style={{ background: rankConfig.gradient }}>
            <div className="absolute inset-0 opacity-20"
              style={{ backgroundImage: 'radial-gradient(circle at 30% 50%, white 0%, transparent 60%)' }} />
            <div className="absolute -bottom-8 left-1/2 -translate-x-1/2">
              <div className="w-16 h-16 rounded-full border-4 border-[#0F0F17] flex items-center justify-center text-2xl font-bold text-white"
                style={{ background: rankConfig.gradient }}>
                {member.name.charAt(0).toUpperCase()}
              </div>
            </div>
          </div>

          <div className="pt-12 pb-5 px-5 text-center">
            <p className="text-lg font-display font-bold text-white">{member.name}</p>
            <p className="text-white/40 text-sm mt-0.5 font-mono">{member.memberId}</p>
            <span className="inline-block mt-2 text-xs px-3 py-1 rounded-full font-medium"
              style={{ color: rankConfig.color, background: `${rankConfig.color}20` }}>
              {rankConfig.icon} {rankConfig.label}
            </span>
          </div>

          {/* Rank progress bar */}
          <div className="px-5 pb-5">
            <div className="flex justify-between text-xs text-white/30 mb-1.5">
              <span>{rankConfig.label}</span>
              {nextRank && <span>{RANK_CONFIG[nextRank].label}</span>}
            </div>
            <div className="h-2 bg-white/8 rounded-full overflow-hidden">
              <div className="h-full rounded-full" style={{ width: `${progress}%`, background: rankConfig.gradient }} />
            </div>
          </div>
        </div>

        {/* Info Fields */}
        <div className="glass-card rounded-2xl p-5 space-y-4">
          <p className="text-xs text-white/40 uppercase tracking-wider">Informasi Akun</p>
          <div className="flex items-start justify-between gap-3 py-1.5 border-b border-white/5">
            <p className="text-xs text-white/40 shrink-0 w-24 pt-0.5">Nomor HP</p>
            <p className="text-sm text-white text-right">{maskPhoneNumber(member.phone)}</p>
          </div>
          <div className="flex items-start justify-between gap-3 py-1.5 border-b border-white/5">
            <p className="text-xs text-white/40 shrink-0 w-24 pt-0.5">Alamat</p>
            <p className="text-sm text-white text-right">{member.address || '-'}</p>
          </div>
          {[
            { label: 'ID Member', value: member.memberId },
            { label: 'Bergabung', value: member.joinedAt ? formatDate(member.joinedAt instanceof Date ? member.joinedAt : (member.joinedAt as { toDate(): Date }).toDate()) : '-' },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center justify-between py-1.5 border-b border-white/5 last:border-0">
              <p className="text-xs text-white/40">{label}</p>
              <p className="text-sm text-white font-mono">{value}</p>
            </div>
          ))}
        </div>

        {/* QR Code */}
        <div className="glass-card rounded-2xl p-5 flex flex-col items-center">
          <p className="text-xs text-white/40 uppercase tracking-wider mb-4">QR Code Member</p>
          <div className="bg-white p-4 rounded-2xl">
            <QRCodeSVG value={member.qrData || member.memberId} size={140} />
          </div>
          <p className="text-xs text-white/30 mt-3">{member.memberId}</p>
          <p className="text-xs text-white/20 mt-1 text-center">Tunjukkan QR ini ke kasir saat servis</p>
        </div>

        {/* Stats Summary */}
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs text-white/40 uppercase tracking-wider mb-3">Statistik Member</p>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Total Transaksi', value: member.totalTransactions + '×' },
              { label: 'Saldo Poin', value: String(member.points) },
              { label: 'Total Diskon', value: formatCurrency(member.totalDiscountReceived) },
              { label: 'Total Spend', value: formatCurrency(member.totalSpend) },
            ].map(({ label, value }) => (
              <div key={label} className="bg-white/5 rounded-xl p-3">
                <p className="text-xs text-white/30">{label}</p>
                <p className="text-sm font-semibold text-white mt-0.5">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </MemberLayout>
  )
}
