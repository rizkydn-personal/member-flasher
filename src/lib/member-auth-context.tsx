'use client'
import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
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
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadSession = async () => {
      try {
        const sessionStr = localStorage.getItem('memberSession')
        if (sessionStr) {
          const session = JSON.parse(sessionStr)
          if (session && session.id) {
            const data = await getMember(session.id)
            if (data) {
              setMember(data)
              // Keep the stored session up to date
              localStorage.setItem('memberSession', JSON.stringify({ id: data.id, memberId: data.memberId }))
            } else {
              localStorage.removeItem('memberSession')
            }
          }
        }
      } catch (err) {
        console.error('Error loading member session:', err)
      } finally {
        setLoading(false)
      }
    }
    loadSession()
  }, [])

  const loginByMemberId = async (memberId: string): Promise<boolean> => {
    setLoading(true)
    try {
      const results = await searchMembers(memberId)
      const found = results.find(m => m.memberId === memberId.toUpperCase())
      if (found) {
        setMember(found)
        localStorage.setItem('memberSession', JSON.stringify({ id: found.id, memberId: found.memberId }))
        return true
      }
      return false
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    localStorage.removeItem('memberSession')
    setMember(null)
  }

  const refresh = async () => {
    if (!member) return
    const updated = await getMember(member.id)
    if (updated) {
      setMember(updated)
      localStorage.setItem('memberSession', JSON.stringify({ id: updated.id, memberId: updated.memberId }))
    }
  }

  return (
    <MemberAuthContext.Provider value={{ member, loading, loginByMemberId, logout, refresh }}>
      {children}
    </MemberAuthContext.Provider>
  )
}

export const useMemberAuth = () => useContext(MemberAuthContext)

