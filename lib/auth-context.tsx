"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { createClient } from "@/lib/supabase/client"
import type { User as SupabaseUser } from "@supabase/supabase-js"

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
  user: SupabaseUser | null
  profile: UserProfile | null
  isLoading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const PROFILE_CACHE_KEY = "flightmentor_profile_cache"

function getCachedProfile(): UserProfile | null {
  if (typeof window === "undefined") return null
  try {
    const cached = localStorage.getItem(PROFILE_CACHE_KEY)
    if (cached) {
      const parsed = JSON.parse(cached)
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

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(getCachedProfile())
  const [isLoading, setIsLoading] = useState(true)
  const [supabase] = useState(() => (typeof window !== "undefined" ? createClient() : null))

  const fetchProfile = async (userId: string, userEmail: string): Promise<void> => {
    if (!supabase) return

    console.log("[v0] AuthContext: Fetching profile for user:", userId)

    try {
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Profile fetch timeout")), 10000),
      )

      const fetchPromise = supabase.from("profiles").select("*").eq("id", userId).maybeSingle()

      const { data: profileData, error } = (await Promise.race([fetchPromise, timeoutPromise])) as any

      if (profileData) {
        console.log("[v0] AuthContext: Profile loaded successfully:", profileData.subscription_tier)
        const newProfile: UserProfile = {
          id: userId,
          email: userEmail,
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
        console.log("[v0] AuthContext: Profile not found, creating default profile")
        const { error: insertError } = await supabase.from("profiles").insert({
          id: userId,
          email: userEmail,
          subscription_tier: "free",
        })

        if (!insertError) {
          const newProfile: UserProfile = {
            id: userId,
            email: userEmail,
            subscription_tier: "free",
            first_name: "",
            last_name: "",
            full_name: "",
            phone: "",
            username: "",
          }
          setProfile(newProfile)
          setCachedProfile(newProfile)
        } else {
          console.error("[v0] AuthContext: Failed to create profile:", insertError)
        }
      }
    } catch (err) {
      console.error("[v0] AuthContext: Profile fetch error:", err)
      const defaultProfile: UserProfile = {
        id: userId,
        email: userEmail,
        subscription_tier: "free",
        first_name: "",
        last_name: "",
        full_name: "",
        phone: "",
        username: "",
      }
      setProfile(defaultProfile)
      setCachedProfile(defaultProfile)
    }
  }

  useEffect(() => {
    if (!supabase) {
      setIsLoading(false)
      return
    }

    const initAuth = async () => {
      console.log("[v0] AuthContext: Initializing auth")
      console.log("[v0] AuthContext: All cookies at init:", typeof window !== "undefined" ? document.cookie : "SSR")
      console.log(
        "[v0] AuthContext: Supabase cookies at init:",
        typeof window !== "undefined" ? document.cookie.split("; ").filter((c) => c.startsWith("sb-")) : "SSR",
      )

      try {
        await new Promise((resolve) => setTimeout(resolve, 100))

        const {
          data: { session },
          error,
        } = await supabase.auth.getSession()

        console.log("[v0] AuthContext: getSession result - session exists:", !!session, "error:", error?.message)
        if (session) {
          console.log("[v0] AuthContext: Session found - user:", session.user?.id, "expires:", session.expires_at)
        } else {
          console.log(
            "[v0] AuthContext: No session - checking cookies again:",
            document.cookie.split("; ").filter((c) => c.startsWith("sb-")),
          )
        }

        if (error) {
          console.error("[v0] AuthContext: Session error:", error.message)
          if (error.message.includes("refresh") || error.message.includes("token")) {
            console.log("[v0] AuthContext: Clearing invalid session")
            await supabase.auth.signOut()
            setUser(null)
            setProfile(null)
            setCachedProfile(null)
            setIsLoading(false)
            return
          }
        }

        setUser(session?.user ?? null)

        if (session?.user) {
          console.log("[v0] AuthContext: Session found for user:", session.user.id)
          await fetchProfile(session.user.id, session.user.email || "")
        } else {
          console.log("[v0] AuthContext: No session found")
          setProfile(null)
          setCachedProfile(null)
        }
      } catch (err) {
        console.error("[v0] AuthContext: Init auth error:", err)
        setUser(null)
        setProfile(null)
        setCachedProfile(null)
      }

      console.log("[v0] AuthContext: Setting isLoading to false")
      setIsLoading(false)
      console.log("[v0] AuthContext: isLoading is now false")
    }

    initAuth()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log("[v0] AuthContext: Auth state changed:", event, "session exists:", !!session)

      if (event === "TOKEN_REFRESHED" && !session) {
        console.log("[v0] AuthContext: Token refresh failed, clearing session")
        setUser(null)
        setProfile(null)
        setCachedProfile(null)
        return
      }

      setUser(session?.user ?? null)

      if (event === "SIGNED_IN" && session?.user) {
        console.log("[v0] AuthContext: User signed in, fetching profile")
        await fetchProfile(session.user.id, session.user.email || "")
      } else if (event === "SIGNED_OUT") {
        console.log("[v0] AuthContext: User signed out, clearing profile")
        setProfile(null)
        setCachedProfile(null)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [supabase])

  const signIn = async (email: string, password: string) => {
    if (!supabase) throw new Error("Supabase client not available")

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) throw error
    if (data.user) {
      await fetchProfile(data.user.id, data.user.email || "")
    }
  }

  const signOut = async () => {
    if (!supabase) return

    await supabase.auth.signOut()
    setProfile(null)
    setCachedProfile(null)
  }

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user.id, user.email || "")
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
