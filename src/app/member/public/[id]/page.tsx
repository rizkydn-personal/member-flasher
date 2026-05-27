'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { getMember } from '@/lib/firestore'
import { Member, RANK_CONFIG, formatDate, maskPhoneNumber } from '@/types'
import { CreditCard, Phone, MapPin, Calendar, Zap, ArrowRight, AlertCircle } from 'lucide-react'
import Link from 'next/link'

export default function PublicMemberProfilePage() {
  const params = useParams()
  const id = params.id as string

  const [member, setMember] = useState<Member | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!id) return
    getMember(id)
      .then(m => {
        if (!m) setNotFound(true)
        else setMember(m)
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false))
  }, [id])

  // ── Loading ──────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0F] flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full opacity-20"
            style={{ background: 'radial-gradient(circle, #C9922B 0%, transparent 70%)' }} />
        </div>
        <div className="relative flex flex-col items-center z-10">
          <div className="relative mb-6 flex items-center justify-center">
            <div className="absolute w-20 h-20 bg-[#C9922B]/20 blur-xl rounded-full animate-pulse" />
            <div className="w-16 h-16 border-2 border-[#C9922B]/20 border-t-[#C9922B] rounded-full animate-spin" />
            <div className="absolute w-10 h-10 rounded-xl bg-gradient-to-br from-[#C9922B] to-[#E8B84B] flex items-center justify-center">
              <Zap size={18} className="text-black" />
            </div>
          </div>
          <p className="font-display text-sm font-semibold text-white tracking-widest uppercase">Era Flasher</p>
          <p className="text-white/30 text-xs mt-1">Memuat kartu member...</p>
        </div>
      </div>
    )
  }

  // ── Not Found ─────────────────────────────────────────────────────────────
  if (notFound || !member) {
    return (
      <div className="min-h-screen bg-[#0A0A0F] flex flex-col items-center justify-center p-4">
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-4">
          <AlertCircle size={28} className="text-red-400" />
        </div>
        <p className="text-white font-semibold text-lg">Member Tidak Ditemukan</p>
        <p className="text-white/30 text-sm mt-1 text-center">Link kartu member ini sudah tidak valid atau sudah dihapus.</p>
        <Link href="/member/login"
          className="mt-6 flex items-center gap-2 px-5 py-3 rounded-xl bg-white/5 text-white/70 hover:text-white text-sm border border-white/10 transition-all">
          Ke Area Member <ArrowRight size={15} />
        </Link>
      </div>
    )
  }

  const rankConfig = RANK_CONFIG[member.rank]

  return (
    <div className="min-h-screen bg-[#0A0A0F] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background glow layers */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #C9922B 0%, transparent 70%)' }} />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full opacity-15"
          style={{ background: 'radial-gradient(circle, #1E2EC4 0%, transparent 70%)' }} />
      </div>

      <div className="w-full max-w-md relative z-10 space-y-6 animate-scale-in">

        {/* Brand Header */}
        <div className="flex flex-col items-center mb-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#C9922B] to-[#E8B84B] flex items-center justify-center mb-2 shadow-lg shadow-[#C9922B]/20">
            <Zap size={22} className="text-black" />
          </div>
          <h1 className="font-display text-xl font-bold text-white tracking-widest uppercase">Era Flasher</h1>
          <p className="text-white/30 text-xs tracking-wider uppercase mt-0.5">Kartu Member Digital</p>
        </div>

        {/* Virtual Member Card */}
        <div className="glass-card rounded-3xl overflow-hidden border border-white/8 relative transition-all duration-300 hover:border-white/15">
          {/* Rank gradient header band */}
          <div className="h-28 relative flex items-end px-6 pb-4" style={{ background: rankConfig.gradient }}>
            <div className="absolute inset-0 opacity-15"
              style={{ backgroundImage: 'radial-gradient(circle at 20% 40%, white 0%, transparent 60%)' }} />
            <div className="flex items-center gap-3 relative z-10">
              <div className="w-16 h-16 rounded-full border-4 border-[#0F0F17] flex items-center justify-center text-2xl font-bold text-white shadow-lg"
                style={{ background: rankConfig.gradient }}>
                {member.name.charAt(0).toUpperCase()}
              </div>
              <div className="mb-1">
                <span className="text-[10px] font-bold uppercase tracking-widest text-black bg-white/80 px-2 py-0.5 rounded-full">
                  Verified Member
                </span>
              </div>
            </div>
          </div>

          <div className="p-6 pt-5 space-y-5">
            {/* Name & Rank */}
            <div>
              <p className="text-xl font-display font-bold text-white leading-none">{member.name}</p>
              <p className="text-xs text-white/40 font-mono mt-1">{member.memberId}</p>
              <span className="inline-flex items-center gap-1.5 mt-3 text-xs px-3 py-1 rounded-full font-semibold border border-white/10"
                style={{ color: rankConfig.color, background: `${rankConfig.color}15` }}>
                {rankConfig.icon} {rankConfig.label}
              </span>
            </div>

            {/* Info fields */}
            <div className="space-y-3 pt-3 border-t border-white/8">
              {[
                { icon: CreditCard, label: 'ID Member', value: member.memberId },
                { icon: Phone, label: 'Nomor HP', value: maskPhoneNumber(member.phone) },
                { icon: MapPin, label: 'Alamat', value: member.address || 'Era Cellular Partner' },
                { icon: Calendar, label: 'Member Sejak', value: member.joinedAt ? formatDate(member.joinedAt instanceof Date ? member.joinedAt : (member.joinedAt as { toDate(): Date }).toDate()) : '-' },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-3 py-1 border-b border-white/5 last:border-0 last:pb-0">
                  <Icon size={14} className="text-white/30 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[10px] text-white/30 uppercase tracking-wider">{label}</p>
                    <p className="text-xs text-white/85 font-medium">{value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/8">
              {[
                { label: 'Total Servis', value: member.totalTransactions + ' Kali' },
                { label: 'Poin Loyalitas', value: member.points + ' Poin' },
              ].map(({ label, value }) => (
                <div key={label} className="bg-white/3 border border-white/5 rounded-2xl p-3 text-center">
                  <p className="text-[10px] text-white/30 uppercase tracking-wider">{label}</p>
                  <p className="text-sm font-bold text-white mt-1">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Go to Member Area */}
        <Link href="/member/login"
          className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-white/5 text-white/70 hover:text-white hover:bg-white/8 text-sm font-semibold border border-white/10 transition-all shadow-md group">
          Masuk ke Area Member
          <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
        </Link>

        <p className="text-center text-white/15 text-[10px]">
          Era Cellular · Service HP Professional & Authorized Partner
        </p>
      </div>
    </div>
  )
}
