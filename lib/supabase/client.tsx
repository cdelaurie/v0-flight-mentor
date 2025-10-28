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
  console.log("[v0] Clearing cached auth data (not main auth token)")

  if (typeof window !== "undefined") {
    try {
      // Only clear cache data, NOT the main auth token
      localStorage.removeItem("flightmentor_profile_cache")
      localStorage.removeItem("flightmentor-profile")
      sessionStorage.removeItem("flightmentor_session_backup")

      // DO NOT clear supabase.auth.token - let Supabase's signOut() handle that
      // This allows sessions to persist across page navigations

      console.log("[v0] Cleared profile cache and session backup")
    } catch (err) {
      console.error("[v0] Error clearing storage:", err)
    }
  }
}
