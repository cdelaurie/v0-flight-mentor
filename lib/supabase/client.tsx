import { createBrowserClient } from "@supabase/ssr"

let supabaseClient: ReturnType<typeof createBrowserClient> | null = null

export function createClient() {
  // Return existing client if already created
  if (supabaseClient) {
    return supabaseClient
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    const errorMsg =
      "Missing Supabase environment variables. Please check that NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set."
    console.error("[v0]", errorMsg)
    throw new Error(errorMsg)
  }

  supabaseClient = createBrowserClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      storage: typeof window !== "undefined" ? window.localStorage : undefined,
      storageKey: "supabase.auth.token",
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
  })

  return supabaseClient
}

export function clearAllAuthData() {
  console.log("[v0] Clearing all auth data")

  // Clear localStorage
  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem("flightmentor_profile_cache")
      localStorage.removeItem("flightmentor-profile")
      sessionStorage.removeItem("flightmentor_session_backup")
      localStorage.removeItem("supabase.auth.token")

      const keysToRemove: string[] = []
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key && (key.includes("supabase") || key.includes("flightmentor") || key.includes("sb-"))) {
          keysToRemove.push(key)
        }
      }
      keysToRemove.forEach((key) => localStorage.removeItem(key))

      console.log("[v0] Cleared localStorage and sessionStorage")
    } catch (err) {
      console.error("[v0] Error clearing storage:", err)
    }

    // Clear all Supabase cookies
    const cookies = document.cookie.split(";")
    for (const cookie of cookies) {
      const name = cookie.split("=")[0].trim()
      if (name.includes("supabase") || name.includes("sb-")) {
        document.cookie = `${name}=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT`
        console.log("[v0] Cleared cookie:", name)
      }
    }
  }
}
