import { createClient } from "@/lib/supabase/server"
import { NextResponse, type NextRequest } from "next/server"

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get("code")
  const token_hash = requestUrl.searchParams.get("token_hash")
  const type = requestUrl.searchParams.get("type")

  console.log("[v0] Auth callback received:", { code: !!code, token_hash: !!token_hash, type })

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (error) {
      console.error("[v0] Auth callback error:", error)
      return NextResponse.redirect(
        new URL(
          "/create-account?error=verification_failed&message=" + encodeURIComponent(error.message),
          requestUrl.origin,
        ),
      )
    }

    console.log("[v0] Email verified successfully via code exchange")
    // Redirect to login page with success message instead of home page
    return NextResponse.redirect(new URL("/login?verified=true", requestUrl.origin))
  }

  if (token_hash && type) {
    const supabase = await createClient()
    const { error } = await supabase.auth.verifyOtp({
      token_hash,
      type: type as any,
    })

    if (error) {
      console.error("[v0] Token verification error:", error)
      return NextResponse.redirect(
        new URL(
          "/create-account?error=verification_failed&message=" + encodeURIComponent(error.message),
          requestUrl.origin,
        ),
      )
    }

    console.log("[v0] Email verified successfully via token")
    // Redirect to login page with success message instead of home page
    return NextResponse.redirect(new URL("/login?verified=true", requestUrl.origin))
  }

  console.error("[v0] No verification code or token provided")
  return NextResponse.redirect(new URL("/create-account?error=invalid_link", requestUrl.origin))
}
