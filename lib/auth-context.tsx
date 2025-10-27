"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { createClient, clearAllAuthData } from "@/lib/supabase/client"
import type { User, Session } from "@supabase/supabase-js"

interface UserProfile {
  id: string
  email: string
  subscription_tier: "free" | "premium" | "pro" | "elite"
  first_name?: string
  last_name?: string
  full_name?: string
  phone?: string
  username?: string
}

interface AuthContextType {
  user: User | null
  profile: UserProfile | null
  isLoading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const PROFILE_CACHE_KEY = "flightmentor_profile_cache"
const SESSION_STORAGE_KEY = "flightmentor_session_backup"

function getCachedProfile(): UserProfile | null {
  if (typeof window === "undefined") return null
  try {
    const cached = localStorage.getItem(PROFILE_CACHE_KEY)
    if (cached) {
      const parsed = JSON.parse(cached)
      // Check if cache is less than 5 minutes old
      if (parsed.timestamp && Date.now() - parsed.timestamp < 5 * 60 * 1000) {
        return parsed.profile
      }
    }
  } catch (err) {
    console.error("[v0] Error reading cached profile:", err)
  }
  return null
}

function setCachedProfile(profile: UserProfile | null) {
  if (typeof window === "undefined") return
  try {
    if (profile) {
      localStorage.setItem(
        PROFILE_CACHE_KEY,
        JSON.stringify({
          profile,
          timestamp: Date.now(),
        }),
      )
    } else {
      localStorage.removeItem(PROFILE_CACHE_KEY)
    }
  } catch (err) {
    console.error("[v0] Error caching profile:", err)
  }
}

function isPreviewEnvironment(): boolean {
  if (typeof window === "undefined") return false
  return window.location.hostname.includes("vusercontent.net") || window.location.hostname.includes("v0.app")
}

function backupSession(session: Session | null) {
  if (typeof window === "undefined" || !isPreviewEnvironment()) return
  try {
    if (session) {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))
      console.log("[v0] Session backed up to sessionStorage")
    } else {
      sessionStorage.removeItem(SESSION_STORAGE_KEY)
    }
  } catch (err) {
    console.error("[v0] Error backing up session:", err)
  }
}

function restoreSession(): Session | null {
  if (typeof window === "undefined" || !isPreviewEnvironment()) return null
  try {
    const stored = sessionStorage.getItem(SESSION_STORAGE_KEY)
    if (stored) {
      const session = JSON.parse(stored)
      console.log("[v0] Session restored from sessionStorage")
      return session
    }
  } catch (err) {
    console.error("[v0] Error restoring session:", err)
  }
  return null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(getCachedProfile())
  const [isLoading, setIsLoading] = useState(true)
  const supabase = createClient()

  const fetchProfile = async (userId: string) => {
    try {
      const { data: profileData, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle()

      if (profileData) {
        const newProfile: UserProfile = {
          id: userId,
          email: profileData.email,
          subscription_tier: profileData.subscription_tier || "free",
          first_name: profileData.first_name || "",
          last_name: profileData.last_name || "",
          full_name: profileData.full_name || "",
          phone: profileData.phone || "",
          username: profileData.username || "",
        }
        setProfile(newProfile)
        setCachedProfile(newProfile)
      } else if (error) {
        // Profile doesn't exist, create it
        const { error: insertError } = await supabase.from("profiles").insert({
          id: userId,
          email: user?.email || "",
          subscription_tier: "free",
        })

        if (!insertError) {
          const newProfile: UserProfile = {
            id: userId,
            email: user?.email || "",
            subscription_tier: "free",
            first_name: "",
            last_name: "",
            full_name: "",
            phone: "",
            username: "",
          }
          setProfile(newProfile)
          setCachedProfile(newProfile)
        }
      }
    } catch (err) {
      console.error("[v0] Profile fetch error:", err)
    }
  }

  useEffect(() => {
    const initAuth = async () => {
      const backedUpSession = restoreSession()

      if (backedUpSession && isPreviewEnvironment()) {
        console.log("[v0] Attempting to restore session from backup")
        const { error } = await supabase.auth.setSession({
          access_token: backedUpSession.access_token,
          refresh_token: backedUpSession.refresh_token,
        })

        if (!error) {
          console.log("[v0] Session restored successfully")
          setUser(backedUpSession.user)
          await fetchProfile(backedUpSession.user.id)
          setIsLoading(false)
          return
        } else {
          console.log("[v0] Failed to restore session:", error)
        }
      }

      const {
        data: { session },
      } = await supabase.auth.getSession()
      setUser(session?.user ?? null)
      if (session?.user) {
        await fetchProfile(session.user.id)
        backupSession(session)
      } else {
        setProfile(null)
        setCachedProfile(null)
      }
      setIsLoading(false)
    }

    initAuth()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log("[v0] Global auth state changed:", event)
      setUser(session?.user ?? null)

      if (event === "SIGNED_IN" && session?.user) {
        await fetchProfile(session.user.id)
        backupSession(session)
      } else if (event === "SIGNED_OUT") {
        setProfile(null)
        setCachedProfile(null)
        backupSession(null)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) throw error

    if (data.user && !data.user.email_confirmed_at) {
      await supabase.auth.signOut()
      throw new Error("Please verify your email before signing in.")
    }
  }

  const signOut = async () => {
    console.log("[v0] Sign out initiated from AuthContext")
    clearAllAuthData()
    await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
    setCachedProfile(null)
    backupSession(null)
    console.log("[v0] Sign out complete from AuthContext")
  }

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user.id)
    }
  }

  return (
    <AuthContext.Provider value={{ user, profile, isLoading, signIn, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
