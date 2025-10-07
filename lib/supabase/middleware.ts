import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  console.log("[v0] Middleware - Supabase URL available:", !!supabaseUrl)
  console.log("[v0] Middleware - Supabase Anon Key available:", !!supabaseAnonKey)

  if (!supabaseUrl || !supabaseAnonKey) {
    console.log("[v0] Middleware - Missing Supabase environment variables, skipping auth")
    return supabaseResponse
  }

  const cookies = request.cookies.getAll()
  console.log("[v0] Middleware - Total cookies:", cookies.length)
  const authCookies = cookies.filter((c) => c.name.includes("supabase") || c.name.includes("auth"))
  console.log("[v0] Middleware - Auth-related cookies:", authCookies.length)
  if (authCookies.length > 0) {
    console.log(
      "[v0] Middleware - Auth cookie names:",
      authCookies.map((c) => c.name),
    )
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        supabaseResponse = NextResponse.next({
          request,
        })
        cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options))
      },
    },
  })

  // IMPORTANT: Avoid writing any logic between createServerClient and
  // supabase.auth.getUser(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error) {
    console.log("[v0] Middleware - Auth error:", error.message)
  }

  console.log("[v0] Middleware - User authenticated:", !!user)
  if (user) {
    console.log("[v0] Middleware - User ID:", user.id)
  }

  // The app uses modal authentication, so we don't need to redirect to login pages

  // IMPORTANT: You *must* return the supabaseResponse object as it is.
  return supabaseResponse
}
