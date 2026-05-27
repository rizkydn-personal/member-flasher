'use client'
import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import MemberLayout from '@/components/shared/MemberLayout'
import { useMemberAuth } from '@/lib/member-auth-context'
import { getRedeemItems, createRedeemClaim } from '@/lib/firestore'
import { RedeemItem, maskPhoneNumber } from '@/types'
import { Gift, Coins, CheckCircle, X } from 'lucide-react'
import toast from 'react-hot-toast'
import clsx from 'clsx'

export default function MemberRedeemPage() {
  const { member, loading, refresh } = useMemberAuth()
  const router = useRouter()
  const [items, setItems] = useState<RedeemItem[]>([])
  const [itemsLoading, setItemsLoading] = useState(true)
  const [confirmItem, setConfirmItem] = useState<RedeemItem | null>(null)
  const [claiming, setClaiming] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)
  const [verifyPhoneInput, setVerifyPhoneInput] = useState('')

  useEffect(() => {
    if (!loading && !member) router.push('/member/login')
  }, [member, loading, router])

  const load = useCallback(async () => {
    setItemsLoading(true)
    const data = await getRedeemItems()
    setItems(data)
    setItemsLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const handleClaim = async () => {
    if (!confirmItem || !member) return

    if (verifyPhoneInput.trim() !== member.phone) {
      toast.error('Nomor HP verifikasi tidak cocok dengan yang terdaftar!')
      return
    }

    setClaiming(true)
    try {
      await createRedeemClaim(member.id, member.name, member.phone, confirmItem)
      setSuccess(confirmItem.name)
      setConfirmItem(null)
      setVerifyPhoneInput('')
      await refresh()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Gagal klaim hadiah')
    } finally { setClaiming(false) }
  }

  if (!member) return null

  return (
    <MemberLayout>
      <div className="space-y-5 max-w-lg mx-auto lg:max-w-none">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Tukar Poin</h1>
          <p className="text-white/40 text-sm mt-1">Poin kamu: <span className="text-[#C9922B] font-semibold">{member.points} poin</span></p>
        </div>

        {/* Success Banner */}
        {success && (
          <div className="glass-card rounded-2xl p-4 border border-green-500/20 flex items-center gap-3">
            <CheckCircle size={20} className="text-green-400 shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium text-white">Klaim berhasil dikirim!</p>
              <p className="text-xs text-white/40">Admin akan memproses penukaran <span className="text-[#C9922B]">{success}</span> segera.</p>
            </div>
            <button onClick={() => setSuccess(null)} className="text-white/30 hover:text-white"><X size={16} /></button>
          </div>
        )}

        {itemsLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="w-6 h-6 border-2 border-[#C9922B] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <div className="glass-card rounded-2xl p-8 text-center">
            <Gift size={36} className="mx-auto mb-3 text-white/20" />
            <p className="text-white/40 text-sm">Belum ada hadiah tersedia</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {items.map(item => {
              const canClaim = member.points >= item.pointsRequired && item.stock > 0
              return (
                <div key={item.id} className={clsx('glass-card rounded-2xl overflow-hidden', !canClaim && 'opacity-60')}>
                  <div className="w-full h-36 bg-white/5 flex items-center justify-center">
                    <Gift size={36} className="text-white/20" />
                  </div>
                  <div className="p-4">
                    <p className="font-medium text-white">{item.name}</p>
                    {item.description && <p className="text-xs text-white/40 mt-1">{item.description}</p>}
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-1.5">
                        <Coins size={14} className="text-[#C9922B]" />
                        <span className="text-sm font-bold text-[#C9922B]">{item.pointsRequired} poin</span>
                      </div>
                      <span className="text-xs text-white/30">Stok: {item.stock}</span>
                    </div>
                    <button
                      onClick={() => canClaim && setConfirmItem(item)}
                      disabled={!canClaim}
                      className={clsx('w-full mt-3 py-2.5 rounded-xl text-sm font-semibold transition-all',
                         canClaim
                          ? 'btn-gold cursor-pointer'
                          : 'bg-white/5 text-white/30 cursor-not-allowed'
                      )}>
                      {item.stock === 0 ? 'Stok Habis' : !canClaim ? `Kurang ${item.pointsRequired - member.points} poin` : 'Tukar Sekarang'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Confirm Modal */}
      {confirmItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass-card rounded-2xl p-6 w-full max-w-sm animate-scale-in">
            <div className="text-center mb-5">
              <div className="w-14 h-14 rounded-2xl bg-[#C9922B]/20 flex items-center justify-center mx-auto mb-3">
                <Gift size={28} className="text-[#C9922B]" />
              </div>
              <h2 className="font-display font-bold text-white">Konfirmasi Penukaran</h2>
              <p className="text-white/40 text-sm mt-1">Tukar poin untuk mendapatkan hadiah ini?</p>
            </div>
            <div className="bg-white/5 rounded-xl p-4 mb-4">
              <p className="font-medium text-white">{confirmItem.name}</p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-sm text-[#C9922B] font-semibold">{confirmItem.pointsRequired} poin</span>
                <span className="text-xs text-white/40">Sisa: {member.points - confirmItem.pointsRequired} poin</span>
              </div>
            </div>

            {/* Phone Verification Field */}
            <div className="mb-5 space-y-2 text-left">
              <label className="block text-xs text-white/55 font-medium uppercase tracking-wider">
                Verifikasi Nomor HP
              </label>
              <p className="text-[11px] text-white/40 leading-relaxed">
                Klaim memerlukan verifikasi. Masukkan nomor HP terdaftar Anda: <span className="text-white font-mono">{maskPhoneNumber(member.phone)}</span>
              </p>
              <input
                type="tel"
                value={verifyPhoneInput}
                onChange={e => setVerifyPhoneInput(e.target.value)}
                placeholder="Contoh: 0852XXXXXXXX"
                className="input-dark w-full px-4 py-2.5 rounded-xl text-sm"
                required
              />
            </div>

            <div className="flex gap-3">
              <button onClick={() => { setConfirmItem(null); setVerifyPhoneInput('') }}
                className="flex-1 py-3 rounded-xl text-sm text-white/40 border border-white/10 hover:bg-white/5 transition-all">
                Batal
              </button>
              <button 
                onClick={handleClaim} 
                disabled={claiming || !verifyPhoneInput.trim()}
                className="flex-1 btn-gold py-3 rounded-xl text-sm font-semibold disabled:opacity-50">
                {claiming ? 'Memproses...' : 'Ya, Tukar!'}
              </button>
            </div>
          </div>
        </div>
      )}
    </MemberLayout>
  )
}
