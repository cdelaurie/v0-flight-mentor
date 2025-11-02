import { createClient as createSupabaseClient } from "@supabase/supabase-js"

export function createClient() {
  console.log("[v0] Creating Supabase client")
  console.log("[v0] SUPABASE_URL exists:", !!process.env.NEXT_PUBLIC_SUPABASE_URL)
  console.log("[v0] SUPABASE_ANON_KEY exists:", !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  console.log("[v0] Current domain:", typeof window !== "undefined" ? window.location.hostname : "server")

  return createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: {
      storage: typeof window !== "undefined" ? window.localStorage : undefined,
      storageKey: "supabase.auth.token",
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
      flowType: "pkce",
    },
  })
}

export function clearAllAuthData() {
  console.log("[v0] Clearing all auth data")

  // Clear localStorage
  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem("flightmentor_profile_cache")
      sessionStorage.removeItem("flightmentor_session_backup")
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
