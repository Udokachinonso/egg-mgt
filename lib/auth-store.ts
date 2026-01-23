"use client"

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase } from './supabase'
import type { User as SupabaseUser } from '@supabase/supabase-js'
import type { User as UserType } from './types'

interface AuthState {
  user: SupabaseUser | null
  isAuthenticated: boolean
  isSuperAdmin: boolean
  users: UserType[]
  currentUser: UserType | null
  
  // Auth actions
  signUp: (email: string, password: string, metadata: any) => Promise<{ success: boolean; error?: string }>
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>
  setUser: (user: SupabaseUser | null) => void
  
  // User management
  addUser: (user: UserType) => void
  updateUser: (id: string, user: Partial<UserType>) => void
  deleteUser: (id: string) => void
  approveUser: (id: string) => void
  declineUser: (id: string) => void
  changePassword: (id: string, newPassword: string) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
  user: null,
  isAuthenticated: false,
  isSuperAdmin: false,
  users: [],
  currentUser: null,
      
            signUp: async (email, password, metadata) => {
        try {
          const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
              data: metadata
            }
          })

          console.log('AUTH signUp response:', { data, error })

          if (error) return { success: false, error: error.message }

          return { success: true }
        } catch (err: any) {
          console.error('signUp exception:', err)
          return { success: false, error: err?.message || String(err) }
        }
      },
      
            signIn: async (email, password) => {
        try {
          // call supabase and log raw response
          const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
          })

          console.log('AUTH signIn response:', { data, error })

          if (error) {
            return { success: false, error: error.message || 'Unknown auth error' }
          }

          // data.user may be undefined; guard it
          const userObj = data?.user ?? null
          const isSuperAdmin = (userObj && (userObj.user_metadata?.role || userObj.user_metadata?.role) === 'super_admin') || false

          set({
            user: userObj,
            isAuthenticated: !!userObj,
            isSuperAdmin
          })

          return { success: true }
        } catch (err: any) {
          console.error('signIn exception:', err)
          return { success: false, error: err?.message || String(err) }
        }
      },
      
      signOut: async () => {
        await supabase.auth.signOut()
        set({ user: null, isAuthenticated: false, isSuperAdmin: false })
      },
      
      resetPassword: async (email) => {
        const { error } = await supabase.auth.resetPasswordForEmail(email)
        if (error) return { success: false, error: error.message }
        return { success: true }
      },

      setUser: (user) => {
        const isSuperAdmin = user?.user_metadata?.role === 'super_admin'
        const currentUser = user ? {
          id: user.id,
          name: user.user_metadata?.name || '',
          username: user.user_metadata?.username || '',
          email: user.email || '',
          role: user.user_metadata?.role || 'sales_team',
          avatar: user.user_metadata?.avatar || '',
          isActive: true,
          createdAt: user.created_at || new Date().toISOString()
        } : null
        set({ 
          user, 
          isAuthenticated: !!user, 
          isSuperAdmin,
          currentUser
        })
      },

      addUser: (user) => set(state => ({ users: [...state.users, user] })),
      updateUser: (id, updates) => set(state => ({ users: state.users.map(u => u.id === id ? { ...u, ...updates } : u) })),
      deleteUser: (id) => set(state => ({ users: state.users.filter(u => u.id !== id) })),
      approveUser: (id) => set(state => ({ users: state.users.map(u => u.id === id ? { ...u, isActive: true } : u) })),
      declineUser: (id) => set(state => ({ users: state.users.filter(u => u.id !== id) })),
      changePassword: (id, newPassword) => {
        console.log('Change password for', id, newPassword)
      }
    })
  )
)
