'use client'
import { createContext, useContext, useState, ReactNode } from 'react'
import { Member } from '@/types'
import { getMember, searchMembers } from '@/lib/firestore'

interface MemberAuthContextType {
  member: Member | null
  loading: boolean
  loginByMemberId: (memberId: string) => Promise<boolean>
  logout: () => void
  refresh: () => Promise<void>
}

const MemberAuthContext = createContext<MemberAuthContextType>({} as MemberAuthContextType)

export function MemberAuthProvider({ children }: { children: ReactNode }) {
  const [member, setMember] = useState<Member | null>(null)
  const [loading, setLoading] = useState(false)

  const loginByMemberId = async (memberId: string): Promise<boolean> => {
    setLoading(true)
    try {
      const results = await searchMembers(memberId)
      const found = results.find(m => m.memberId === memberId.toUpperCase())
      if (found) { setMember(found); return true }
      return false
    } finally { setLoading(false) }
  }

  const logout = () => setMember(null)

  const refresh = async () => {
    if (!member) return
    const updated = await getMember(member.id)
    if (updated) setMember(updated)
  }

  return (
    <MemberAuthContext.Provider value={{ member, loading, loginByMemberId, logout, refresh }}>
      {children}
    </MemberAuthContext.Provider>
  )
}

export const useMemberAuth = () => useContext(MemberAuthContext)
