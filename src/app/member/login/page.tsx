'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useMemberAuth } from '@/lib/member-auth-context'
import toast from 'react-hot-toast'
import { Zap, ScanLine } from 'lucide-react'

export default function MemberLoginPage() {
  const { loginByMemberId, loading } = useMemberAuth()
  const router = useRouter()
  const [memberId, setMemberId] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const ok = await loginByMemberId(memberId.trim())
    if (ok) {
      toast.success('Selamat datang!')
      router.push('/member/dashboard')
    } else {
      toast.error('ID Member tidak ditemukan')
    }
  }

  return (
    <div className="min-h-screen bg-[#0A0A0F] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-15"
          style={{ background: 'radial-gradient(circle, #C9922B 0%, transparent 70%)' }} />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #1E2EC4 0%, transparent 70%)' }} />
      </div>
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#C9922B] to-[#E8B84B] flex items-center justify-center mb-4">
            <Zap size={28} className="text-black" />
          </div>
          <h1 className="font-display text-2xl font-bold gold-text">Era Flasher</h1>
          <p className="text-white/40 text-sm mt-1">Area Member</p>
        </div>
        <div className="glass-card rounded-3xl p-8">
          <h2 className="font-display text-xl font-bold text-white mb-1">Masuk sebagai Member</h2>
          <p className="text-white/40 text-sm mb-6">Masukkan ID Member kamu (contoh: EF-0001)</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-white/50 mb-2 font-medium uppercase tracking-wider">ID Member</label>
              <div className="relative">
                <ScanLine size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  value={memberId}
                  onChange={e => setMemberId(e.target.value)}
                  placeholder="EF-0001"
                  required
                  className="input-dark w-full pl-9 pr-4 py-3 rounded-xl text-sm uppercase"
                />
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="btn-gold w-full py-3 rounded-xl text-sm font-semibold disabled:opacity-50">
              {loading ? 'Mencari...' : 'Masuk ke Area Member'}
            </button>
          </form>
        </div>
        <p className="text-center text-white/20 text-xs mt-6">Era Cellular · Service HP Professional</p>
      </div>
    </div>
  )
}
