import { createClient, createAdminClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"
import { authRateLimit, getClientIdentifier, checkRateLimit } from "@/lib/rate-limit"
import { validateSignupData } from "@/lib/validation"

export async function POST(request: NextRequest) {
  try {
    const identifier = getClientIdentifier(request)
    const rateLimitResult = await checkRateLimit(authRateLimit, identifier)

    if (rateLimitResult && !rateLimitResult.success) {
      return NextResponse.json(
        {
          error: "Too many signup attempts. Please try again later.",
          retryAfter: Math.ceil((rateLimitResult.reset - Date.now()) / 1000),
        },
        {
          status: 429,
          headers: {
            "X-RateLimit-Limit": rateLimitResult.limit.toString(),
            "X-RateLimit-Remaining": rateLimitResult.remaining.toString(),
            "X-RateLimit-Reset": rateLimitResult.reset.toString(),
          },
        },
      )
    }
    // </CHANGE>

    const body = await request.json()

    const validationResult = validateSignupData(body)
    if (!validationResult.isValid) {
      return NextResponse.json({ error: "Validation failed", details: validationResult.errors }, { status: 400 })
    }

    const { email, password, firstName, lastName, phone } = validationResult.sanitized
    // </CHANGE>

    console.log("[v0] Signup attempt for:", email)

    const supabase = await createClient()

    console.log("[v0] Creating user with email verification enabled...")

    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000")
      .replace(/\/?\*+\/?$/, "") // Remove trailing /** or ** or /*
      .replace(/\/$/, "") // Remove trailing slash

    const redirectUrl = `${siteUrl}/auth/callback`
    console.log("[v0] Email redirect URL:", redirectUrl)

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: {
          first_name: firstName,
          last_name: lastName,
          phone: phone || "",
          full_name: `${firstName} ${lastName}`,
        },
      },
    })

    if (authError) {
      console.error("[v0] Auth user creation error:", authError)
      return NextResponse.json(
        {
          error: `Failed to create account: ${authError.message}`,
          details: authError,
        },
        { status: 400 },
      )
    }

    if (!authData.user) {
      return NextResponse.json({ error: "Failed to create user" }, { status: 500 })
    }

    console.log("[v0] Auth user created:", authData.user.id)
    console.log("[v0] Ensuring profile exists...")

    const adminClient = await createAdminClient()

    const profileData = {
      id: authData.user.id,
      email: email,
      first_name: firstName,
      last_name: lastName,
      full_name: `${firstName} ${lastName}`,
      phone: phone || null,
      subscription_tier: "free",
      training_level: "student",
      updated_at: new Date().toISOString(),
    }

    console.log("[v0] Profile data:", JSON.stringify(profileData, null, 2))

    const { error: profileError } = await adminClient.from("profiles").upsert(profileData, {
      onConflict: "id",
    })

    if (profileError) {
      console.error("[v0] Profile upsert error:", profileError)
      console.error("[v0] Profile error code:", profileError.code)
      console.error("[v0] Profile error details:", profileError.details)

      // Don't delete the user - they can still sign in and we'll create profile later
      return NextResponse.json(
        {
          success: true,
          message: "Account created! Please check your email to verify your account.",
          warning: "Profile setup incomplete - will be completed on first sign in",
        },
        { status: 200 },
      )
    }

    console.log("[v0] Profile created/updated successfully")

    // Note: Client-side tracking will be handled in the frontend
    console.log("[v0] User signup completed - analytics will be tracked client-side")

    return NextResponse.json({
      success: true,
      message: "Account created! Please check your email to verify your account before signing in.",
      emailNote: authData.user?.email_confirmed_at
        ? "Email already confirmed"
        : "Verification email sent - check your spam folder if you don't see it",
    })
  } catch (error: any) {
    console.error("[v0] Signup error:", error)
    return NextResponse.json(
      {
        error: error.message || "An error occurred during signup",
        stack: error.stack,
      },
      { status: 500 },
    )
  }
}
