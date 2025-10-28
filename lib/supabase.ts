import { createBrowserClient } from "@supabase/ssr"

export function createClient() {
  console.log("[v0] Creating Supabase client")
  console.log("[v0] SUPABASE_URL exists:", !!process.env.NEXT_PUBLIC_SUPABASE_URL)
  console.log("[v0] SUPABASE_ANON_KEY exists:", !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  console.log("[v0] Current domain:", typeof window !== "undefined" ? window.location.hostname : "server")

  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      get(name: string) {
        const value = document.cookie.match(`(^|;)\\s*${name}\\s*=\\s*([^;]+)`)?.pop() || ""
        console.log("[v0] Cookie GET:", name, "exists:", !!value)
        return value
      },
      set(name: string, value: string, options: any) {
        console.log("[v0] Cookie SET:", name, "domain:", options?.domain || "default")
        document.cookie = `${name}=${value}; path=/; max-age=${options?.maxAge || 31536000}; SameSite=Lax; ${options?.secure ? "Secure;" : ""}`
      },
      remove(name: string, options: any) {
        console.log("[v0] Cookie REMOVE:", name)
        document.cookie = `${name}=; path=/; max-age=0`
      },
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
