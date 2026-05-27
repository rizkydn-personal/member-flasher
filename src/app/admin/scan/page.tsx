'use client'
import { useState } from 'react'
import AdminLayout from '@/components/shared/AdminLayout'
import { searchMembers, createTransaction } from '@/lib/firestore'
import { Member, RANK_CONFIG, formatCurrency, getRankFromTransactions } from '@/types'
import { Search, CheckCircle, MessageCircle, X } from 'lucide-react'
import { useAuth } from '@/lib/auth-context'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const rankColors: Record<string, string> = {
  bronze: '#CD7F32', silver: '#9CA3AF', gold: '#F59E0B', platinum: '#22D3EE'
}

export default function ScanPage() {
  const { user } = useAuth()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Member[]>([])
  const [selected, setSelected] = useState<Member | null>(null)
  const [searching, setSearching] = useState(false)

  const [form, setForm] = useState({ deviceType: '', damageType: '', totalBill: '', notes: '' })
  const [txResult, setTxResult] = useState<null | {
    rankedUp: boolean; rankAfter: string; discountAmt: number; finalBill: number;
    pointsEarned: number; member: Member; txData: typeof form
  }>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    setSearching(true)
    try {
      const r = await searchMembers(query)
      setResults(r)
      if (r.length === 0) toast.error('Member tidak ditemukan')
    } catch { toast.error('Gagal mencari member') }
    finally { setSearching(false) }
  }

  const handleSubmitTx = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selected || !user) return
    setSubmitting(true)
    try {
      const result = await createTransaction(
        selected.id,
        { ...form, totalBill: Number(form.totalBill) },
        user.uid, user.email || 'Admin'
      )
      setTxResult({ ...result, member: selected, txData: form })
      setSelected(null); setResults([]); setQuery(''); setForm({ deviceType: '', damageType: '', totalBill: '', notes: '' })
      toast.success('Transaksi berhasil!')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Gagal menyimpan transaksi')
    } finally { setSubmitting(false) }
  }

  const buildWhatsApp = () => {
    if (!txResult) return '#'
    const { member, txData, discountAmt, finalBill, rankAfter, pointsEarned, rankedUp } = txResult
    const rankConfig = RANK_CONFIG[rankAfter as keyof typeof RANK_CONFIG]
    const msg = `*Nota Servis Era Flasher* 🔧\n\nHalo *${member.name}*!\n\nTerima kasih telah mempercayakan servis HP Anda kepada kami.\n\n📱 *Detail Servis:*\n• HP: ${txData.deviceType}\n• Kerusakan: ${txData.damageType}\n• Total Tagihan: ${formatCurrency(Number(txData.totalBill))}\n• Diskon (${rankConfig?.discountPercent || 0}%): -${formatCurrency(discountAmt)}\n• *Total Bayar: ${formatCurrency(finalBill)}*\n\n🏅 Rank: *${rankConfig?.label}*${rankedUp ? ' ⬆️ (Naik Rank!)' : ''}\n💰 Poin diperoleh: +${pointsEarned} poin\n\nSampai jumpa lagi! 🙏`
    return `https://wa.me/${member.phone.replace(/^0/, '62').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(msg)}`
  }

  return (
    <AdminLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Scan Member</h1>
          <p className="text-white/40 text-sm mt-1">Cari member via ID, nomor HP, atau scan QR</p>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="glass-card rounded-2xl p-5">
          <label className="block text-xs text-white/40 uppercase tracking-wider mb-2">Cari Member</label>
          <div className="flex gap-2">
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="ID Member (EF-0001), nomor HP..."
              className="input-dark flex-1 px-4 py-3 rounded-xl text-sm"
            />
            <button type="submit" disabled={searching}
              className="btn-gold px-5 py-3 rounded-xl text-sm font-medium flex items-center gap-2 disabled:opacity-50">
              <Search size={16} />
              {searching ? 'Mencari...' : 'Cari'}
            </button>
          </div>
        </form>

        {/* Results */}
        {results.length > 0 && !selected && (
          <div className="glass-card rounded-2xl p-5">
            <p className="text-xs text-white/40 uppercase tracking-wider mb-3">Hasil Pencarian</p>
            <div className="space-y-2">
              {results.map(m => {
                const color = rankColors[m.rank]
                const rankAfterNext = getRankFromTransactions(m.totalTransactions + 1)
                const nextConfig = RANK_CONFIG[rankAfterNext]
                return (
                  <button key={m.id} onClick={() => setSelected(m)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 border border-white/8 text-left transition-all">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white" style={{ background: `${color}30` }}>
                      {m.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white">{m.name}</p>
                      <p className="text-xs text-white/30">{m.memberId} · {m.phone}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs px-2 py-1 rounded-full font-medium" style={{ color, background: `${color}20` }}>
                        {RANK_CONFIG[m.rank].label}
                      </span>
                      <p className="text-xs text-white/30 mt-1">{nextConfig.discountPercent}% diskon aktif</p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Selected member + form */}
        {selected && (
          <div className="space-y-4">
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between mb-1">
                <p className="text-xs text-white/40 uppercase tracking-wider">Member Dipilih</p>
                <button onClick={() => setSelected(null)} className="text-white/30 hover:text-white">
                  <X size={16} />
                </button>
              </div>
              <div className="flex items-center gap-3 mt-3">
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold text-white"
                  style={{ background: `${rankColors[selected.rank]}30` }}>
                  {selected.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-white">{selected.name}</p>
                  <p className="text-xs text-white/40">{selected.memberId} · {selected.phone}</p>
                </div>
                <div className="ml-auto text-right">
                  <span className="text-sm font-semibold" style={{ color: rankColors[selected.rank] }}>
                    {RANK_CONFIG[selected.rank].label}
                  </span>
                  <p className="text-xs text-white/30">{selected.totalTransactions} transaksi</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-white/8">
                <div><p className="text-xs text-white/30">Poin</p><p className="text-sm font-semibold text-white">{selected.points}</p></div>
                <div><p className="text-xs text-white/30">Total Diskon</p><p className="text-sm font-semibold text-white">{formatCurrency(selected.totalDiscountReceived)}</p></div>
                <div><p className="text-xs text-white/30">Diskon Aktif</p>
                  <p className="text-sm font-semibold" style={{ color: rankColors[selected.rank] }}>
                    {RANK_CONFIG[getRankFromTransactions(selected.totalTransactions + 1)].discountPercent}%
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmitTx} className="glass-card rounded-2xl p-5 space-y-4">
              <p className="text-sm font-medium text-white">Detail Servis</p>
              {[
                { key: 'deviceType', label: 'Jenis HP', placeholder: 'Samsung Galaxy A54, iPhone 13...' },
                { key: 'damageType', label: 'Jenis Kerusakan', placeholder: 'Ganti LCD, baterai, dll...' },
              ].map(({ key, label, placeholder }) => (
                <div key={key}>
                  <label className="block text-xs text-white/40 uppercase tracking-wider mb-2">{label}</label>
                  <input
                    value={form[key as keyof typeof form]}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    placeholder={placeholder} required
                    className="input-dark w-full px-4 py-3 rounded-xl text-sm"
                  />
                </div>
              ))}
              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider mb-2">Total Tagihan (Rp)</label>
                <input
                  type="number" min="0" value={form.totalBill}
                  onChange={e => setForm(f => ({ ...f, totalBill: e.target.value }))}
                  placeholder="150000" required
                  className="input-dark w-full px-4 py-3 rounded-xl text-sm"
                />
                {form.totalBill && (() => {
                  const bill = Number(form.totalBill)
                  const rankAfter = getRankFromTransactions(selected.totalTransactions + 1)
                  const pct = RANK_CONFIG[rankAfter].discountPercent
                  const disc = Math.round(bill * pct / 100)
                  return (
                    <p className="text-xs mt-2" style={{ color: rankColors[selected.rank] }}>
                      Diskon {pct}% = -{formatCurrency(disc)} → Bayar: {formatCurrency(bill - disc)}
                    </p>
                  )
                })()}
              </div>
              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider mb-2">Catatan (opsional)</label>
                <input value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                  placeholder="Catatan tambahan..."
                  className="input-dark w-full px-4 py-3 rounded-xl text-sm" />
              </div>
              <button type="submit" disabled={submitting}
                className="btn-gold w-full py-3 rounded-xl text-sm font-semibold disabled:opacity-50">
                {submitting ? 'Menyimpan...' : 'Konfirmasi & Simpan Transaksi'}
              </button>
            </form>
          </div>
        )}

        {/* Transaction result */}
        {txResult && (
          <div className="glass-card rounded-2xl p-6 border border-green-500/20">
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle size={24} className="text-green-400" />
              <div>
                <p className="font-semibold text-white">Transaksi Berhasil!</p>
                {txResult.rankedUp && (
                  <p className="text-xs text-[#C9922B]">🎉 Member naik rank ke {RANK_CONFIG[txResult.rankAfter as keyof typeof RANK_CONFIG].label}!</p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              {[
                { label: 'Diskon', value: `-${formatCurrency(txResult.discountAmt)}` },
                { label: 'Total Bayar', value: formatCurrency(txResult.finalBill) },
                { label: 'Poin Diperoleh', value: `+${txResult.pointsEarned} poin` },
                { label: 'Rank', value: RANK_CONFIG[txResult.rankAfter as keyof typeof RANK_CONFIG].label },
              ].map(({ label, value }) => (
                <div key={label} className="bg-white/5 rounded-xl p-3">
                  <p className="text-xs text-white/40">{label}</p>
                  <p className="text-sm font-semibold text-white mt-0.5">{value}</p>
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <a href={buildWhatsApp()} target="_blank" rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-green-600/20 text-green-400 text-sm font-medium hover:bg-green-600/30 transition-colors border border-green-500/20">
                <MessageCircle size={16} />
                Share via WhatsApp
              </a>
              <button onClick={() => setTxResult(null)}
                className="px-4 py-3 rounded-xl text-white/40 text-sm hover:bg-white/5 transition-colors">
                Tutup
              </button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}