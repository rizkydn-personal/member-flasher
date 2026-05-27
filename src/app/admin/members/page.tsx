'use client'
import { useEffect, useState, useCallback } from 'react'
import AdminLayout from '@/components/shared/AdminLayout'
import { getMembers, createMember, updateMember } from '@/lib/firestore'
import { Member, RANK_CONFIG, formatCurrency, formatDate, Rank } from '@/types'
import { Users, Plus, Search, X, Edit2, ChevronDown, Phone, MapPin, Calendar, CreditCard, MessageCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import clsx from 'clsx'
import { QRCodeSVG } from 'qrcode.react'

const rankColors: Record<Rank, string> = {
  bronze: '#CD7F32', silver: '#9CA3AF', gold: '#F59E0B', platinum: '#22D3EE'
}

const rankFilters: { label: string; value: Rank | 'all' }[] = [
  { label: 'Semua', value: 'all' },
  { label: 'Bronze', value: 'bronze' },
  { label: 'Silver', value: 'silver' },
  { label: 'Gold', value: 'gold' },
  { label: 'Platinum', value: 'platinum' },
]

const emptyForm = { name: '', phone: '', address: '' }

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [rankFilter, setRankFilter] = useState<Rank | 'all'>('all')
  const [showAdd, setShowAdd] = useState(false)
  const [editMember, setEditMember] = useState<Member | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [submitting, setSubmitting] = useState(false)
  const [selected, setSelected] = useState<Member | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const m = await getMembers()
    setMembers(m)
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = members.filter(m => {
    const matchRank = rankFilter === 'all' || m.rank === rankFilter
    const q = search.toLowerCase()
    const matchSearch = !q || m.name.toLowerCase().includes(q) || m.phone.includes(q) || m.memberId.toLowerCase().includes(q)
    return matchRank && matchSearch
  })

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await createMember(form)
      toast.success('Member berhasil ditambahkan!')
      setShowAdd(false)
      setForm(emptyForm)
      load()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Gagal menambah member')
    } finally { setSubmitting(false) }
  }

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editMember) return
    setSubmitting(true)
    try {
      await updateMember(editMember.id, form)
      toast.success('Data member diperbarui!')
      setEditMember(null)
      setForm(emptyForm)
      load()
    } catch {
      toast.error('Gagal memperbarui member')
    } finally { setSubmitting(false) }
  }

  const openEdit = (m: Member) => {
    setEditMember(m)
    setForm({ name: m.name, phone: m.phone, address: m.address })
  }

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-white">Members</h1>
            <p className="text-white/40 text-sm mt-1">{members.length} member terdaftar</p>
          </div>
          <button onClick={() => { setShowAdd(true); setForm(emptyForm) }}
            className="btn-gold px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2">
            <Plus size={16} /> Tambah Member
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Cari nama, HP, atau ID member..."
              className="input-dark w-full pl-9 pr-4 py-2.5 rounded-xl text-sm" />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {rankFilters.map(f => (
              <button key={f.value} onClick={() => setRankFilter(f.value)}
                className={clsx('px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all',
                  rankFilter === f.value
                    ? 'bg-[#C9922B]/20 text-[#C9922B] border border-[#C9922B]/30'
                    : 'bg-white/5 text-white/50 border border-white/8 hover:text-white'
                )}>
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Member List */}
        <div className="glass-card rounded-2xl overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="w-6 h-6 border-2 border-[#C9922B] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-white/30 text-sm">
              <Users size={32} className="mx-auto mb-3 opacity-30" />
              Tidak ada member ditemukan
            </div>
          ) : (
            <>
              {/* ── Mobile Card List (< md) ── */}
              <div className="md:hidden divide-y divide-white/5">
                {filtered.map(m => {
                  const color = rankColors[m.rank]
                  return (
                    <div key={m.id} className="flex items-center gap-3 px-4 py-3.5 hover:bg-white/3 transition-colors">
                      {/* Avatar */}
                      <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
                        style={{ background: `${color}30`, border: `1.5px solid ${color}40` }}>
                        {m.name.charAt(0).toUpperCase()}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-white text-sm truncate">{m.name}</p>
                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                          <span className="text-[10px] font-mono text-white/35">{m.memberId}</span>
                          <span className="text-white/20">·</span>
                          <span className="text-[10px] text-white/35">{m.phone}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold"
                            style={{ color, background: `${color}20` }}>
                            {RANK_CONFIG[m.rank].icon} {RANK_CONFIG[m.rank].label}
                          </span>
                          <span className="text-[10px] text-white/30">{m.totalTransactions}× servis</span>
                          <span className="text-[10px] text-white/30">{m.points} poin</span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col gap-1 shrink-0">
                        <button onClick={() => setSelected(m)}
                          className="p-1.5 rounded-lg text-white/30 hover:text-white hover:bg-white/8 transition-all">
                          <ChevronDown size={15} />
                        </button>
                        <button onClick={() => openEdit(m)}
                          className="p-1.5 rounded-lg text-white/30 hover:text-[#C9922B] hover:bg-[#C9922B]/10 transition-all">
                          <Edit2 size={15} />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* ── Desktop Table (md+) ── */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/8">
                      {['Member', 'ID', 'Rank', 'Transaksi', 'Poin', 'Total Spend', ''].map(h => (
                        <th key={h} className="text-left px-4 py-3 text-xs text-white/40 font-medium uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(m => {
                      const color = rankColors[m.rank]
                      return (
                        <tr key={m.id} className="border-b border-white/5 last:border-0 hover:bg-white/3 transition-colors">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
                                style={{ background: `${color}30` }}>
                                {m.name.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="font-medium text-white">{m.name}</p>
                                <p className="text-xs text-white/30">{m.phone}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-white/50 font-mono text-xs">{m.memberId}</td>
                          <td className="px-4 py-3">
                            <span className="text-xs px-2.5 py-1 rounded-full font-medium"
                              style={{ color, background: `${color}20` }}>
                              {RANK_CONFIG[m.rank].label}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-white/70">{m.totalTransactions}×</td>
                          <td className="px-4 py-3 text-white/70">{m.points}</td>
                          <td className="px-4 py-3 text-white/70">{formatCurrency(m.totalSpend)}</td>
                          <td className="px-4 py-3">
                            <div className="flex gap-1">
                              <button onClick={() => setSelected(m)}
                                className="p-1.5 rounded-lg text-white/30 hover:text-white hover:bg-white/8 transition-all">
                                <ChevronDown size={15} />
                              </button>
                              <button onClick={() => openEdit(m)}
                                className="p-1.5 rounded-lg text-white/30 hover:text-[#C9922B] hover:bg-[#C9922B]/10 transition-all">
                                <Edit2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {(showAdd || editMember) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass-card rounded-2xl p-6 w-full max-w-md animate-scale-in">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display font-bold text-white">{editMember ? 'Edit Member' : 'Tambah Member Baru'}</h2>
              <button onClick={() => { setShowAdd(false); setEditMember(null) }} className="text-white/30 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={editMember ? handleEdit : handleAdd} className="space-y-4">
              {[
                { key: 'name', label: 'Nama Lengkap', placeholder: 'Budi Santoso', type: 'text' },
                { key: 'phone', label: 'Nomor HP', placeholder: '08123456789', type: 'tel' },
                { key: 'address', label: 'Alamat (opsional)', placeholder: 'Jl. Merdeka No.1...', type: 'text' },
              ].map(({ key, label, placeholder, type }) => (
                <div key={key}>
                  <label className="block text-xs text-white/40 uppercase tracking-wider mb-2">{label}</label>
                  <input type={type} value={form[key as keyof typeof form]}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    placeholder={placeholder}
                    required={key !== 'address'}
                    className="input-dark w-full px-4 py-3 rounded-xl text-sm" />
                </div>
              ))}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowAdd(false); setEditMember(null) }}
                  className="flex-1 py-3 rounded-xl text-sm text-white/40 border border-white/10 hover:bg-white/5 transition-all">
                  Batal
                </button>
                <button type="submit" disabled={submitting}
                  className="flex-1 btn-gold py-3 rounded-xl text-sm font-semibold disabled:opacity-50">
                  {submitting ? 'Menyimpan...' : editMember ? 'Simpan Perubahan' : 'Tambah Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Member Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass-card rounded-2xl p-6 w-full max-w-sm animate-scale-in overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-white">Detail Member</h2>
              <button onClick={() => setSelected(null)} className="text-white/30 hover:text-white"><X size={18} /></button>
            </div>
            <div className="flex flex-col items-center mb-5">
              <div className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold text-white mb-3"
                style={{ background: `${rankColors[selected.rank]}30`, border: `2px solid ${rankColors[selected.rank]}40` }}>
                {selected.name.charAt(0).toUpperCase()}
              </div>
              <p className="font-semibold text-white text-lg">{selected.name}</p>
              <span className="text-xs px-3 py-1 rounded-full mt-1 font-medium"
                style={{ color: rankColors[selected.rank], background: `${rankColors[selected.rank]}20` }}>
                {RANK_CONFIG[selected.rank].icon} {RANK_CONFIG[selected.rank].label}
              </span>
            </div>
            <div className="space-y-3">
              {[
                { icon: CreditCard, label: 'ID Member', value: selected.memberId },
                { icon: Phone, label: 'Nomor HP', value: selected.phone },
                { icon: MapPin, label: 'Alamat', value: selected.address || '-' },
                { icon: Calendar, label: 'Bergabung', value: selected.joinedAt ? formatDate(selected.joinedAt instanceof Date ? selected.joinedAt : (selected.joinedAt as { toDate(): Date }).toDate()) : '-' },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-3 py-2 border-b border-white/5 last:border-0">
                  <Icon size={15} className="text-white/30 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-white/30">{label}</p>
                    <p className="text-sm text-white font-medium">{value}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-white/8">
              {[
                { label: 'Transaksi', value: selected.totalTransactions + '×' },
                { label: 'Poin', value: String(selected.points) },
                { label: 'Diskon', value: formatCurrency(selected.totalDiscountReceived) },
              ].map(({ label, value }) => (
                <div key={label} className="bg-white/5 rounded-xl p-3 text-center">
                  <p className="text-xs text-white/30">{label}</p>
                  <p className="text-sm font-semibold text-white mt-0.5">{value}</p>
                </div>
              ))}
            </div>

            {/* QR Code & Share URL */}
            <div className="mt-5 pt-5 border-t border-white/8 flex flex-col items-center">
              <p className="text-xs text-white/40 uppercase tracking-wider mb-3">QR Profil Member (No Auth)</p>
              <div className="bg-white p-3 rounded-2xl shadow-lg shadow-black/40">
                <QRCodeSVG value={typeof window !== 'undefined' ? `${window.location.origin}/member/public/${selected.id}` : ''} size={110} />
              </div>
              <p className="text-[10px] text-[#C9922B] font-mono mt-2 break-all text-center max-w-xs select-all bg-[#C9922B]/10 p-2 rounded-xl border border-[#C9922B]/20">
                {typeof window !== 'undefined' ? `${window.location.origin}/member/public/${selected.id}` : ''}
              </p>
              
              <button
                onClick={() => {
                  const url = `${window.location.origin}/member/public/${selected.id}`
                  const text = `Halo *${selected.name}*!\n\nBerikut adalah link kartu member digital Era Flasher Anda:\n🔗 ${url}\n\nNikmati diskon servis dan promo loyalitas dari Era Cellular! 🔧`
                  const waUrl = `https://wa.me/${selected.phone.replace(/^0/, '62').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(text)}`
                  window.open(waUrl, '_blank')
                }}
                className="w-full mt-4 flex items-center justify-center gap-2 py-3 rounded-xl bg-green-600/20 text-green-400 text-sm font-semibold border border-green-500/25 hover:bg-green-600/30 transition-all shadow-md"
              >
                <MessageCircle size={16} />
                Bagikan Kartu Member via WA
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}
