import { createClient as createSupabaseClient } from "@supabase/supabase-js"

let supabaseClient: ReturnType<typeof createSupabaseClient> | null = null

export function createClient() {
  if (typeof window === "undefined") {
    throw new Error("createClient should only be called in the browser")
  }

  // Return existing client if already created (singleton pattern)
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

  supabaseClient = createSupabaseClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      // Use localStorage for session persistence (works in both v0 and production)
      storage: window.localStorage,
      storageKey: "supabase.auth.token",
      // Automatically refresh tokens before they expire
      autoRefreshToken: true,
      // Persist sessions across page reloads
      persistSession: true,
      // Detect OAuth callbacks and magic link redirects
      detectSessionInUrl: true,
      // Use PKCE flow for enhanced security
      flowType: "pkce",
    },
    // Ensure we're using browser-native fetch
    global: {
      fetch: fetch.bind(globalThis),
      headers: {
        "X-Client-Info": "flightmentor-web",
      },
    },
    // Enable realtime for future features
    realtime: {
      params: {
        eventsPerSecond: 10,
      },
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
