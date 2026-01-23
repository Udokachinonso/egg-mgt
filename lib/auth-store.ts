"use client"

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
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

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isSuperAdmin: false,
      
      signUp: async (email, password, metadata) => {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: metadata
          }
        })
        
        if (error) return { success: false, error: error.message }
        
        // Send email notification to admins (implement with Supabase Edge Functions in production)
        console.log('New signup - Notify admins:', { email, metadata })
        
        return { success: true }
      },
      
      signIn: async (email, password) => {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password
        })
        
        if (error) return { success: false, error: error.message }
        
        const isSuperAdmin = data.user?.user_metadata?.role === 'super_admin'
        
        set({ 
          user: data.user, 
          isAuthenticated: true, 
          isSuperAdmin 
        })
        
        return { success: true }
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
      },
    }),
    {
      name: 'egg-depot-auth',
    }
  )
)
