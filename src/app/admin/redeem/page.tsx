'use client'
import { useEffect, useState, useCallback } from 'react'
import AdminLayout from '@/components/shared/AdminLayout'
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, orderBy, serverTimestamp, runTransaction, increment } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { RedeemItem, RedeemClaim, formatDate } from '@/types'
import { Gift, Plus, X, Package, CheckCircle, Clock, XCircle, RefreshCw, Edit, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import clsx from 'clsx'
import { subscribeToRedeemClaims } from '@/lib/firestore'

const emptyItem = { name: '', description: '', pointsRequired: '', stock: '' }

export default function RedeemPage() {
  const [items, setItems] = useState<RedeemItem[]>([])
  const [claims, setClaims] = useState<RedeemClaim[]>([])
  const [loadingItems, setLoadingItems] = useState(true)
  const [tab, setTab] = useState<'items' | 'claims'>('claims')
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState(emptyItem)
  const [submitting, setSubmitting] = useState(false)
  const [claimFilter, setClaimFilter] = useState<'all' | 'pending' | 'processing' | 'completed' | 'rejected'>('pending')
  const [showEdit, setShowEdit] = useState(false)
  const [editingItem, setEditingItem] = useState<RedeemItem | null>(null)
  const [editForm, setEditForm] = useState(emptyItem)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deletingItem, setDeletingItem] = useState<RedeemItem | null>(null)

  const loadItems = useCallback(async () => {
    setLoadingItems(true)
    const snap = await getDocs(query(collection(db, 'redeemItems'), orderBy('createdAt', 'desc')))
    setItems(snap.docs.map(d => ({ id: d.id, ...d.data() } as RedeemItem)))
    setLoadingItems(false)
  }, [])

  useEffect(() => { loadItems() }, [loadItems])

  useEffect(() => {
    const unsub = subscribeToRedeemClaims(setClaims)
    return unsub
  }, [])

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await addDoc(collection(db, 'redeemItems'), {
        name: form.name,
        description: form.description,
        pointsRequired: Number(form.pointsRequired),
        stock: Number(form.stock),
        isActive: true,
        createdAt: serverTimestamp(),
      })
      toast.success('Hadiah berhasil ditambahkan!')
      setShowAdd(false)
      setForm(emptyItem)
      loadItems()
    } catch { toast.error('Gagal menambah hadiah') }
    finally { setSubmitting(false) }
  }

  const handleToggleItem = async (item: RedeemItem) => {
    try {
      await updateDoc(doc(db, 'redeemItems', item.id), { isActive: !item.isActive })
      loadItems()
    } catch { toast.error('Gagal memperbarui hadiah') }
  }

  const handleEditClick = (item: RedeemItem) => {
    setEditingItem(item)
    setEditForm({
      name: item.name,
      description: item.description || '',
      pointsRequired: String(item.pointsRequired),
      stock: String(item.stock),
    })
    setShowEdit(true)
  }

  const handleEditItem = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingItem) return
    setSubmitting(true)
    try {
      await updateDoc(doc(db, 'redeemItems', editingItem.id), {
        name: editForm.name,
        description: editForm.description,
        pointsRequired: Number(editForm.pointsRequired),
        stock: Number(editForm.stock),
      })
      toast.success('Hadiah berhasil diperbarui!')
      setShowEdit(false)
      setEditingItem(null)
      loadItems()
    } catch {
      toast.error('Gagal memperbarui hadiah')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteClick = (item: RedeemItem) => {
    setDeletingItem(item)
    setShowDeleteConfirm(true)
  }

  const handleDeleteConfirm = async () => {
    if (!deletingItem) return
    setSubmitting(true)
    try {
      await deleteDoc(doc(db, 'redeemItems', deletingItem.id))
      toast.success('Hadiah berhasil dihapus!')
      setShowDeleteConfirm(false)
      setDeletingItem(null)
      loadItems()
    } catch {
      toast.error('Gagal menghapus hadiah')
    } finally {
      setSubmitting(false)
    }
  }

  const handleClaimStatus = async (claim: RedeemClaim, status: 'processing' | 'completed' | 'rejected') => {
    try {
      await runTransaction(db, async (tx) => {
        const claimRef = doc(db, 'redeemClaims', claim.id)
        
        if (status === 'completed') {
          const itemRef = doc(db, 'redeemItems', claim.itemId)
          const itemSnap = await tx.get(itemRef)
          if (itemSnap.exists()) {
            const currentStock = itemSnap.data().stock || 0
            if (currentStock <= 0) {
              throw new Error('Stok hadiah sudah habis!')
            }
            tx.update(itemRef, { stock: increment(-1) })
          }
        } else if (status === 'rejected') {
          const memberRef = doc(db, 'members', claim.memberId)
          tx.update(memberRef, {
            points: increment(claim.pointsUsed),
            updatedAt: serverTimestamp()
          })
        }

        tx.update(claimRef, { status, updatedAt: serverTimestamp() })
      })

      toast.success(`Klaim ${status === 'completed' ? 'diselesaikan' : status === 'rejected' ? 'ditolak' : 'diproses'}!`)
    } catch (err: any) {
      console.error('Error updating claim status:', err)
      toast.error(err instanceof Error ? err.message : 'Gagal memperbarui status')
    }
  }

  const statusBadge = (status: string) => {
    const map: Record<string, { color: string; icon: typeof Clock; label: string }> = {
      pending: { color: '#F59E0B', icon: Clock, label: 'Pending' },
      processing: { color: '#3B82F6', icon: RefreshCw, label: 'Diproses' },
      completed: { color: '#10B981', icon: CheckCircle, label: 'Selesai' },
      rejected: { color: '#EF4444', icon: XCircle, label: 'Ditolak' },
    }
    const s = map[status] || map.pending
    const Icon = s.icon
    return (
      <span className="flex items-center gap-1 text-xs px-2 py-1 rounded-full font-medium"
        style={{ color: s.color, background: `${s.color}20` }}>
        <Icon size={11} /> {s.label}
      </span>
    )
  }

  const pendingCount = claims.filter(c => c.status === 'pending').length
  const filteredClaims = claims.filter(c => claimFilter === 'all' || c.status === claimFilter)

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-white">Penukaran Poin</h1>
            <p className="text-white/40 text-sm mt-1">{pendingCount} klaim pending</p>
          </div>
          {tab === 'items' && (
            <button onClick={() => setShowAdd(true)}
              className="btn-gold px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2">
              <Plus size={16} /> Tambah Hadiah
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="max-w-full overflow-hidden">
          <div className="flex gap-2 p-1 glass-card rounded-xl w-fit overflow-x-auto scrollbar-none">
            {[{ key: 'claims', label: 'Klaim Masuk', count: pendingCount }, { key: 'items', label: 'Katalog Hadiah' }].map(t => (
              <button key={t.key} onClick={() => setTab(t.key as 'claims' | 'items')}
                className={clsx('px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 shrink-0',
                  tab === t.key ? 'bg-[#C9922B] text-black' : 'text-white/50 hover:text-white')}>
                {t.label}
                {t.count !== undefined && t.count > 0 && (
                  <span className={clsx('text-xs px-1.5 py-0.5 rounded-full', tab === t.key ? 'bg-black/20 text-black' : 'bg-red-500 text-white')}>{t.count}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Claims Tab */}
        {tab === 'claims' && (
          <div className="space-y-4 max-w-full overflow-hidden">
            {/* Status Filters */}
            <div className="max-w-full overflow-hidden">
              <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-none">
                {[
                  { key: 'all', label: 'Semua' },
                  { key: 'pending', label: 'Pending' },
                  { key: 'processing', label: 'Diproses' },
                  { key: 'completed', label: 'Selesai' },
                  { key: 'rejected', label: 'Ditolak' }
                ].map(f => {
                  const count = f.key === 'all' ? claims.length : claims.filter(c => c.status === f.key).length
                  return (
                    <button key={f.key} onClick={() => setClaimFilter(f.key as any)}
                      className={clsx('px-3.5 py-2 rounded-xl text-xs font-medium border transition-all shrink-0 flex items-center gap-1.5',
                        claimFilter === f.key
                          ? 'bg-white/10 text-white border-white/20'
                          : 'text-white/40 border-white/5 hover:text-white/60 hover:bg-white/5'
                      )}>
                      {f.label}
                      {count > 0 && <span className="bg-white/10 px-1.5 py-0.5 rounded-full text-[10px]">{count}</span>}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="glass-card rounded-2xl overflow-hidden">
              {filteredClaims.length === 0 ? (
                <div className="text-center py-12 text-white/30 text-sm">
                  <Gift size={32} className="mx-auto mb-3 opacity-30" />
                  Tidak ada klaim {claimFilter !== 'all' ? claimFilter : ''}
                </div>
              ) : (
                <div className="divide-y divide-white/5">
                  {filteredClaims.map(claim => {
                    const date = claim.createdAt ? formatDate(claim.createdAt instanceof Date ? claim.createdAt : (claim.createdAt as { toDate(): Date }).toDate()) : '-'
                    return (
                      <div key={claim.id} className="p-4 hover:bg-white/3 transition-colors">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
                          <div className="flex items-start gap-3 flex-1 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-[#C9922B]/20 flex items-center justify-center shrink-0">
                              <Gift size={18} className="text-[#C9922B]" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="font-medium text-white text-sm">{claim.memberName}</p>
                                {statusBadge(claim.status)}
                              </div>
                              <p className="text-xs text-white/60 mt-0.5">Ingin menukar: <span className="text-[#C9922B] font-semibold">{claim.itemName}</span></p>
                              <p className="text-[11px] text-white/35 mt-0.5">{claim.memberPhone} · {claim.pointsUsed} poin · {date}</p>
                            </div>
                          </div>
                          
                          {/* Action Buttons */}
                          {(claim.status === 'pending' || claim.status === 'processing') && (
                            <div className="flex items-center gap-2 w-full sm:w-auto sm:shrink-0 justify-end pt-3 sm:pt-0 border-t border-white/5 sm:border-t-0">
                              {claim.status === 'pending' && (
                                <>
                                  <button onClick={() => handleClaimStatus(claim, 'processing')}
                                    className="flex-1 sm:flex-none text-center text-xs px-3 py-2 rounded-xl bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-all font-semibold">
                                    Proses
                                  </button>
                                  <button onClick={() => handleClaimStatus(claim, 'completed')}
                                    className="flex-1 sm:flex-none text-center text-xs px-3 py-2 rounded-xl bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-all font-semibold">
                                    Selesai
                                  </button>
                                  <button onClick={() => handleClaimStatus(claim, 'rejected')}
                                    className="p-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all flex items-center justify-center"
                                    title="Tolak">
                                    <XCircle size={15} />
                                  </button>
                                </>
                              )}
                              {claim.status === 'processing' && (
                                <>
                                  <button onClick={() => handleClaimStatus(claim, 'completed')}
                                    className="flex-1 sm:flex-none text-center text-xs px-4 py-2 rounded-xl bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-all font-semibold">
                                    Selesai
                                  </button>
                                  <button onClick={() => handleClaimStatus(claim, 'rejected')}
                                    className="p-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all flex items-center justify-center"
                                    title="Tolak">
                                    <XCircle size={15} />
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Items Tab */}
        {tab === 'items' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {loadingItems ? (
              <div className="col-span-full flex items-center justify-center h-24">
                <div className="w-6 h-6 border-2 border-[#C9922B] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : items.length === 0 ? (
              <div className="col-span-full text-center py-12 text-white/30 text-sm">
                <Package size={32} className="mx-auto mb-3 opacity-30" />
                Belum ada hadiah
              </div>
            ) : items.map(item => (
              <div key={item.id} className={clsx('glass-card rounded-2xl p-4 flex flex-col justify-between', !item.isActive && 'opacity-60')}>
                <div>
                  <div className="w-full h-32 rounded-xl bg-white/5 flex items-center justify-center mb-3 relative group">
                    <Gift size={32} className="text-white/20" />
                    {!item.isActive && (
                      <span className="absolute top-2 right-2 bg-red-500/20 border border-red-500/30 text-red-400 text-[10px] px-2 py-0.5 rounded-full font-medium">
                        Nonaktif
                      </span>
                    )}
                  </div>
                  <p className="font-medium text-white">{item.name}</p>
                  {item.description && <p className="text-xs text-white/45 mt-1">{item.description}</p>}
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-sm font-bold text-[#C9922B]">{item.pointsRequired} poin</span>
                    <span className="text-xs text-white/40">Stok: {item.stock}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-4 pt-3 border-t border-white/5">
                  <button onClick={() => handleToggleItem(item)}
                    className={clsx('flex-1 py-2 rounded-xl text-xs font-medium transition-all',
                      item.isActive
                        ? 'bg-amber-500/10 text-amber-400 hover:bg-amber-500/20'
                        : 'bg-green-500/10 text-green-400 hover:bg-green-500/20')}
                    title={item.isActive ? 'Nonaktifkan Hadiah' : 'Aktifkan Hadiah'}>
                    {item.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                  <button onClick={() => handleEditClick(item)}
                    className="p-2 rounded-xl bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-all flex items-center justify-center"
                    title="Edit Hadiah">
                    <Edit size={14} />
                  </button>
                  <button onClick={() => handleDeleteClick(item)}
                    className="p-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all flex items-center justify-center"
                    title="Hapus Hadiah">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Item Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass-card rounded-2xl p-6 w-full max-w-md animate-scale-in">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display font-bold text-white">Tambah Hadiah</h2>
              <button onClick={() => setShowAdd(false)} className="text-white/30 hover:text-white"><X size={18} /></button>
            </div>
            <form onSubmit={handleAddItem} className="space-y-4">
              {[
                { key: 'name', label: 'Nama Hadiah', placeholder: 'Aksesoris HP, Voucher, ...', type: 'text', required: true },
                { key: 'description', label: 'Deskripsi', placeholder: 'Deskripsi singkat...', type: 'text', required: false },
                { key: 'pointsRequired', label: 'Poin Dibutuhkan', placeholder: '100', type: 'number', required: true },
                { key: 'stock', label: 'Jumlah Stok', placeholder: '10', type: 'number', required: true },
              ].map(({ key, label, placeholder, type, required }) => (
                <div key={key}>
                  <label className="block text-xs text-white/40 uppercase tracking-wider mb-2">{label}</label>
                  <input type={type} value={form[key as keyof typeof form]}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    placeholder={placeholder} required={required}
                    className="input-dark w-full px-4 py-3 rounded-xl text-sm" />
                </div>
              ))}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowAdd(false)}
                  className="flex-1 py-3 rounded-xl text-sm text-white/40 border border-white/10 hover:bg-white/5 transition-all">
                  Batal
                </button>
                <button type="submit" disabled={submitting}
                  className="flex-1 btn-gold py-3 rounded-xl text-sm font-semibold disabled:opacity-50">
                  {submitting ? 'Menyimpan...' : 'Tambah Hadiah'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Item Modal */}
      {showEdit && editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass-card rounded-2xl p-6 w-full max-w-md animate-scale-in">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display font-bold text-white">Edit Hadiah</h2>
              <button onClick={() => { setShowEdit(false); setEditingItem(null); }} className="text-white/30 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleEditItem} className="space-y-4">
              {[
                { key: 'name', label: 'Nama Hadiah', placeholder: 'Aksesoris HP, Voucher, ...', type: 'text', required: true },
                { key: 'description', label: 'Deskripsi', placeholder: 'Deskripsi singkat...', type: 'text', required: false },
                { key: 'pointsRequired', label: 'Poin Dibutuhkan', placeholder: '100', type: 'number', required: true },
                { key: 'stock', label: 'Jumlah Stok', placeholder: '10', type: 'number', required: true },
              ].map(({ key, label, placeholder, type, required }) => (
                <div key={key}>
                  <label className="block text-xs text-white/40 uppercase tracking-wider mb-2">{label}</label>
                  <input type={type} value={editForm[key as keyof typeof editForm]}
                    onChange={e => setEditForm(f => ({ ...f, [key]: e.target.value }))}
                    placeholder={placeholder} required={required}
                    className="input-dark w-full px-4 py-3 rounded-xl text-sm" />
                </div>
              ))}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowEdit(false); setEditingItem(null); }}
                  className="flex-1 py-3 rounded-xl text-sm text-white/40 border border-white/10 hover:bg-white/5 transition-all">
                  Batal
                </button>
                <button type="submit" disabled={submitting}
                  className="flex-1 btn-gold py-3 rounded-xl text-sm font-semibold disabled:opacity-50">
                  {submitting ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && deletingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass-card rounded-2xl p-6 w-full max-w-sm animate-scale-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-white text-lg">Hapus Hadiah</h2>
              <button onClick={() => setShowDeleteConfirm(false)} className="text-white/30 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <p className="text-sm text-white/70 mb-6 font-sans">
              Apakah Anda yakin ingin menghapus hadiah <span className="text-[#C9922B] font-semibold">"{deletingItem.name}"</span>? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex gap-3">
              <button type="button" onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2.5 rounded-xl text-sm text-white/40 border border-white/10 hover:bg-white/5 transition-all">
                Batal
              </button>
              <button type="button" onClick={handleDeleteConfirm} disabled={submitting}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-red-500 text-white hover:bg-red-600 transition-all disabled:opacity-50">
                {submitting ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}
