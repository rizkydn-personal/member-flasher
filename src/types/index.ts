export type Rank = 'bronze' | 'silver' | 'gold' | 'platinum'
export type AdminRole = 'super_admin' | 'kasir' | 'staff'
export type RedeemStatus = 'pending' | 'processing' | 'completed' | 'rejected'

export interface Member {
  id: string
  name: string
  phone: string
  address: string
  memberId: string // e.g. EF-0001
  rank: Rank
  points: number
  totalTransactions: number
  totalDiscountReceived: number
  totalSpend: number
  qrData: string
  joinedAt: Date
  updatedAt: Date
}

export interface Transaction {
  id: string
  memberId: string
  memberName: string
  memberPhone: string
  memberRank: Rank
  deviceType: string
  damageType: string
  totalBill: number
  discountPercent: number
  discountAmount: number
  finalBill: number
  pointsEarned: number
  rankBefore: Rank
  rankAfter: Rank
  rankedUp: boolean
  notes?: string
  adminId: string
  adminName: string
  createdAt: Date
}

export interface RedeemItem {
  id: string
  name: string
  description?: string
  pointsRequired: number
  stock: number
  isActive: boolean
  createdAt: Date
}

export interface RedeemClaim {
  id: string
  memberId: string
  memberName: string
  memberPhone: string
  itemId: string
  itemName: string
  pointsUsed: number
  status: RedeemStatus
  notes?: string
  processedBy?: string
  createdAt: Date
  updatedAt: Date
}

export interface AdminUser {
  id: string
  email: string
  name: string
  role: AdminRole
  isActive: boolean
  lastLogin?: Date
  createdAt: Date
}

export interface AuditLog {
  id: string
  adminId: string
  adminName: string
  action: string
  target: string
  targetId: string
  details: Record<string, unknown>
  createdAt: Date
}

export const RANK_CONFIG: Record<Rank, {
  label: string
  minTransactions: number
  maxTransactions: number | null
  discountPercent: number
  pointsPerTransaction: number
  color: string
  bgColor: string
  borderColor: string
  gradient: string
  perks: string[]
  icon: string
}> = {
  bronze: {
    label: 'Bronze',
    minTransactions: 0,
    maxTransactions: 1,
    discountPercent: 0,
    pointsPerTransaction: 1,
    color: '#CD7F32',
    bgColor: 'rgba(205,127,50,0.1)',
    borderColor: 'rgba(205,127,50,0.3)',
    gradient: 'linear-gradient(135deg, #CD7F32, #A0522D)',
    perks: ['+1 poin/transaksi', 'Member aktif', 'QR Member', 'Histori servis tersimpan'],
    icon: '🥉',
  },
  silver: {
    label: 'Silver',
    minTransactions: 2,
    maxTransactions: 10,
    discountPercent: 10,
    pointsPerTransaction: 2,
    color: '#9CA3AF',
    bgColor: 'rgba(156,163,175,0.1)',
    borderColor: 'rgba(156,163,175,0.3)',
    gradient: 'linear-gradient(135deg, #9CA3AF, #6B7280)',
    perks: ['Diskon 10%', '+2 poin/transaksi', 'Cek HP gratis', 'Garansi servis'],
    icon: '🥈',
  },
  gold: {
    label: 'Gold',
    minTransactions: 11,
    maxTransactions: 30,
    discountPercent: 12,
    pointsPerTransaction: 3,
    color: '#F59E0B',
    bgColor: 'rgba(245,158,11,0.1)',
    borderColor: 'rgba(245,158,11,0.3)',
    gradient: 'linear-gradient(135deg, #F59E0B, #D97706)',
    perks: ['Diskon 12%', '+3 poin/transaksi', 'Prioritas antrian', 'Bonus spare part'],
    icon: '🥇',
  },
  platinum: {
    label: 'Platinum',
    minTransactions: 31,
    maxTransactions: null,
    discountPercent: 15,
    pointsPerTransaction: 4,
    color: '#22D3EE',
    bgColor: 'rgba(34,211,238,0.1)',
    borderColor: 'rgba(34,211,238,0.3)',
    gradient: 'linear-gradient(135deg, #22D3EE, #0891B2)',
    perks: ['Diskon 15%', '+4 poin/transaksi', 'Antar jemput', 'Garansi diperpanjang'],
    icon: '💎',
  },
}

export function getRankFromTransactions(count: number): Rank {
  if (count <= 1) return 'bronze'
  if (count <= 10) return 'silver'
  if (count <= 30) return 'gold'
  return 'platinum'
}

export function getRankProgress(transactions: number, rank: Rank): number {
  const config = RANK_CONFIG[rank]
  if (!config.maxTransactions) return 100
  const range = config.maxTransactions - config.minTransactions
  const progress = transactions - config.minTransactions
  return Math.min(Math.round((progress / range) * 100), 100)
}

export function getNextRank(rank: Rank): Rank | null {
  const ranks: Rank[] = ['bronze', 'silver', 'gold', 'platinum']
  const idx = ranks.indexOf(rank)
  return idx < ranks.length - 1 ? ranks[idx + 1] : null
}

export function generateMemberId(sequence: number): string {
  return `EF-${String(sequence).padStart(4, '0')}`
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function maskPhoneNumber(phone: string): string {
  if (!phone) return '-'
  if (phone.length <= 7) return phone
  const prefix = phone.slice(0, 4)
  const suffix = phone.slice(-3)
  const middle = '*'.repeat(phone.length - 7)
  return `${prefix}${middle}${suffix}`
}