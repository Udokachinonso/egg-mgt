"use client"

import { create } from 'zustand'
import { supabase } from './supabase'
import type { User as SupabaseUser } from '@supabase/supabase-js'

interface AuthState {
  user: SupabaseUser | null
  isAuthenticated: boolean
  isSuperAdmin: boolean
  
  // Auth actions
  signUp: (email: string, password: string, metadata: any) => Promise<{ success: boolean; error?: string }>
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>
  setUser: (user: SupabaseUser | null) => void
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isSuperAdmin: false,
      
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
        set({ 
          user, 
          isAuthenticated: !!user, 
          isSuperAdmin 
        })
      }
    })
  )
