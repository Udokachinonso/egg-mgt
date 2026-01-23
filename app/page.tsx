"use client"

import { useEffect, useState } from "react"
import { Header } from "@/components/header"
import { Navigation } from "@/components/navigation"
import { Dashboard } from "@/components/dashboard"
import { NotificationsPage } from "@/components/notifications-page"
import { ReportsPage } from "@/components/reports-page"
import { CustomersPage } from "@/components/customers-page"
import { ProfilesPage } from "@/components/profiles-page"
import { LoginPage } from "@/components/login-page"
import { useAuthStore } from "@/lib/auth-store"
import { supabase } from "@/lib/supabase"
import type { TabType } from "@/lib/types"

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>("dashboard")
  const { user, isAuthenticated, isSuperAdmin, setUser } = useAuthStore()

    useEffect(() => {
    // Check initial auth state
    const checkUser = async () => {
      try {
        const { data } = await supabase.auth.getSession()
        console.log('AUTH getSession data:', data)
        const session = data?.session ?? null
        if (session?.user) {
          setUser(session.user)
        }
      } catch (err) {
        console.error('getSession error:', err)
      }
    }

    checkUser()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        console.log('AUTH onAuthStateChange event:', _event, session)
        if (session?.user) {
          setUser(session.user)
        } else {
          setUser(null)
        }
      }
    )

    return () => {
      try {
        subscription?.unsubscribe()
      } catch (err) {
        console.error('unsubscribe error:', err)
      }
    }
  }, [setUser])


  const handleNotificationsClick = () => {
    setActiveTab("notifications")
  }

  const handleProfileClick = () => {
    if (isSuperAdmin) {
      setActiveTab("profiles")
    }
  }

  if (!isAuthenticated) {
    return <LoginPage />
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header onNotificationsClick={handleNotificationsClick} onProfileClick={handleProfileClick} />
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      
      <main className="flex-1">
        {activeTab === "dashboard" && <Dashboard />}
        {activeTab === "notifications" && <NotificationsPage />}
        {activeTab === "reports" && <ReportsPage />}
        {activeTab === "customers" && <CustomersPage />}
        {activeTab === "profiles" && <ProfilesPage />}
      </main>
    </div>
  )
}
