import {
  collection, doc, getDoc, getDocs, addDoc, updateDoc, deleteDoc,
  query, where, orderBy, limit, onSnapshot, serverTimestamp,
  runTransaction, increment, Timestamp, QueryConstraint, writeBatch
} from 'firebase/firestore'
import { db } from './firebase'
import { Member, Transaction, RedeemItem, RedeemClaim, AuditLog, AdminUser, Rank, getRankFromTransactions, RANK_CONFIG, generateMemberId } from '@/types'

// ── Members ────────────────────────────────────────────────────────────────

export async function createMember(data: Omit<Member, 'id' | 'memberId' | 'rank' | 'points' | 'totalTransactions' | 'totalDiscountReceived' | 'totalSpend' | 'qrData' | 'joinedAt' | 'updatedAt'>) {
  const counterRef = doc(db, 'counters', 'members')
  let memberId = ''

  await runTransaction(db, async (tx) => {
    const counterDoc = await tx.get(counterRef)
    const seq = (counterDoc.exists() ? counterDoc.data().count : 0) + 1
    tx.set(counterRef, { count: seq }, { merge: true })
    memberId = generateMemberId(seq)
  })

  const memberData = {
    ...data,
    memberId,
    rank: 'bronze' as Rank,
    points: 0,
    totalTransactions: 0,
    totalDiscountReceived: 0,
    totalSpend: 0,
    qrData: memberId,
    joinedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }

  const ref = await addDoc(collection(db, 'members'), memberData)
  return { id: ref.id, memberId }
}

export async function getMember(id: string): Promise<Member | null> {
  const snap = await getDoc(doc(db, 'members', id))
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() } as Member
}

export async function searchMembers(query_: string): Promise<Member[]> {
  const q = query_.trim().toUpperCase()
  const results: Member[] = []

  // search by memberId
  const byId = await getDocs(query(collection(db, 'members'), where('memberId', '==', q)))
  byId.forEach(d => results.push({ id: d.id, ...d.data() } as Member))

  if (results.length) return results

  // search by phone (prefix)
  const byPhone = await getDocs(query(
    collection(db, 'members'),
    where('phone', '>=', query_),
    where('phone', '<=', query_ + '\uf8ff'),
    limit(10)
  ))
  byPhone.forEach(d => results.push({ id: d.id, ...d.data() } as Member))

  return results
}

export async function getMembers(constraints: QueryConstraint[] = []): Promise<Member[]> {
  const snap = await getDocs(query(collection(db, 'members'), ...constraints))
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Member))
}

export async function updateMember(id: string, data: Partial<Member>) {
  await updateDoc(doc(db, 'members', id), { ...data, updatedAt: serverTimestamp() })
}

// ── Transactions ────────────────────────────────────────────────────────────

export async function createTransaction(
  memberId: string,
  txData: { deviceType: string; damageType: string; totalBill: number; notes?: string },
  adminId: string,
  adminName: string
) {
  const memberRef = doc(db, 'members', memberId)

  return runTransaction(db, async (tx) => {
    const memberDoc = await tx.get(memberRef)
    if (!memberDoc.exists()) throw new Error('Member not found')

    const member = { id: memberDoc.id, ...memberDoc.data() } as Member
    const newTxCount = member.totalTransactions + 1
    const rankBefore = member.rank
    const rankAfter = getRankFromTransactions(newTxCount)
    const discountPct = RANK_CONFIG[rankAfter].discountPercent
    const discountAmt = Math.round(txData.totalBill * discountPct / 100)
    const finalBill = txData.totalBill - discountAmt
    const pointsEarned = RANK_CONFIG[rankAfter].pointsPerTransaction
    const rankedUp = rankAfter !== rankBefore

    const transactionData = {
      memberId,
      memberName: member.name,
      memberPhone: member.phone,
      memberRank: rankAfter,
      deviceType: txData.deviceType,
      damageType: txData.damageType,
      totalBill: txData.totalBill,
      discountPercent: discountPct,
      discountAmount: discountAmt,
      finalBill,
      pointsEarned,
      rankBefore,
      rankAfter,
      rankedUp,
      notes: txData.notes || '',
      adminId,
      adminName,
      createdAt: serverTimestamp(),
    }

    const txRef = doc(collection(db, 'transactions'))
    tx.set(txRef, transactionData)

    tx.update(memberRef, {
      totalTransactions: increment(1),
      totalDiscountReceived: increment(discountAmt),
      totalSpend: increment(finalBill),
      points: increment(pointsEarned),
      rank: rankAfter,
      updatedAt: serverTimestamp(),
    })

    return { id: txRef.id, transactionData, rankedUp, rankAfter, discountAmt, finalBill, pointsEarned }
  })
}

export async function getMemberTransactions(memberId: string): Promise<Transaction[]> {
  const snap = await getDocs(query(
    collection(db, 'transactions'),
    where('memberId', '==', memberId)
  ))
  const results = snap.docs.map(d => ({ id: d.id, ...d.data() } as Transaction))
  // Sort client-side to avoid requiring a Firestore composite index
  results.sort((a, b) => {
    const dateA = a.createdAt instanceof Date ? a.createdAt : (a.createdAt as unknown as { toDate(): Date }).toDate()
    const dateB = b.createdAt instanceof Date ? b.createdAt : (b.createdAt as unknown as { toDate(): Date }).toDate()
    return dateB.getTime() - dateA.getTime()
  })
  return results
}

// ── Redeem ─────────────────────────────────────────────────────────────────

export async function getRedeemItems(): Promise<RedeemItem[]> {
  const snap = await getDocs(query(collection(db, 'redeemItems'), where('isActive', '==', true)))
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as RedeemItem))
}

export async function createRedeemClaim(
  memberId: string,
  memberName: string,
  memberPhone: string,
  item: RedeemItem
) {
  const memberRef = doc(db, 'members', memberId)

  return runTransaction(db, async (tx) => {
    const memberDoc = await tx.get(memberRef)
    if (!memberDoc.exists()) throw new Error('Member not found')
    const member = memberDoc.data() as Member
    if (member.points < item.pointsRequired) throw new Error('Poin tidak cukup')

    const claimRef = doc(collection(db, 'redeemClaims'))
    tx.set(claimRef, {
      memberId, memberName, memberPhone,
      itemId: item.id, itemName: item.name,
      pointsUsed: item.pointsRequired,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })

    tx.update(memberRef, {
      points: increment(-item.pointsRequired),
      updatedAt: serverTimestamp(),
    })

    return claimRef.id
  })
}

export async function getMemberRedeemClaims(memberId: string): Promise<RedeemClaim[]> {
  const snap = await getDocs(query(
    collection(db, 'redeemClaims'),
    where('memberId', '==', memberId)
  ))
  const results = snap.docs.map(d => ({ id: d.id, ...d.data() } as RedeemClaim))
  results.sort((a, b) => {
    const dateA = a.createdAt ? (a.createdAt instanceof Date ? a.createdAt : (a.createdAt as unknown as { toDate(): Date }).toDate()) : new Date(0)
    const dateB = b.createdAt ? (b.createdAt instanceof Date ? b.createdAt : (b.createdAt as unknown as { toDate(): Date }).toDate()) : new Date(0)
    return dateB.getTime() - dateA.getTime()
  })
  return results
}

// ── Audit Log ──────────────────────────────────────────────────────────────

export async function addAuditLog(data: Omit<AuditLog, 'id' | 'createdAt'>) {
  await addDoc(collection(db, 'auditLogs'), { ...data, createdAt: serverTimestamp() })
}

// ── Admin Users ────────────────────────────────────────────────────────────

export async function getAdminUser(uid: string): Promise<AdminUser | null> {
  const snap = await getDoc(doc(db, 'admins', uid))
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() } as AdminUser
}

// ── Realtime Listeners ─────────────────────────────────────────────────────

export function subscribeToRedeemClaims(callback: (claims: RedeemClaim[]) => void) {
  return onSnapshot(
    collection(db, 'redeemClaims'),
    snap => {
      const results = snap.docs.map(d => ({ id: d.id, ...d.data() } as RedeemClaim))
      results.sort((a, b) => {
        const dateA = a.createdAt ? (a.createdAt instanceof Date ? a.createdAt : (a.createdAt as unknown as { toDate(): Date }).toDate()) : new Date(0)
        const dateB = b.createdAt ? (b.createdAt instanceof Date ? b.createdAt : (b.createdAt as unknown as { toDate(): Date }).toDate()) : new Date(0)
        return dateB.getTime() - dateA.getTime()
      })
      callback(results)
    }
  )
}