import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

export async function updateSession(request: NextRequest) {
  console.log("[v0] Middleware: Processing request for", request.nextUrl.pathname)

  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          const cookies = request.cookies.getAll()
          console.log("[v0] Middleware getAll: Found", cookies.length, "cookies")
          return cookies
        },
        setAll(cookiesToSet) {
          console.log("[v0] Middleware setAll: Setting", cookiesToSet.length, "cookies")
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) => {
            console.log("[v0] Middleware: Setting cookie", name, "with options:", options)
            supabaseResponse.cookies.set(name, value, options)
          })
        },
      },
    },
  )

  // IMPORTANT: getUser() must be called to refresh the auth token
  const {
    data: { user },
  } = await supabase.auth.getUser()

  console.log("[v0] Middleware: User found:", !!user, user?.email || "no user")

  // Allow access to public routes
  const publicRoutes = ["/", "/login", "/create-account", "/pricing"]
  const isPublicRoute = publicRoutes.some((route) => request.nextUrl.pathname === route)

  // Redirect to login if not authenticated and trying to access protected route
  if (!user && !isPublicRoute && !request.nextUrl.pathname.startsWith("/api/auth")) {
    console.log("[v0] Middleware: Redirecting to login - no user and not public route")
    const url = request.nextUrl.clone()
    url.pathname = "/login"
    return NextResponse.redirect(url)
  }

  console.log("[v0] Middleware: Allowing access to", request.nextUrl.pathname)
  return supabaseResponse
}
