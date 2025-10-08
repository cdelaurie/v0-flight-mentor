import { createAdminClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { email, password, firstName, lastName, phone } = await request.json()

    console.log("[v0] Signup attempt for:", email)

    // Validate required fields
    if (!email || !password || !firstName || !lastName) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const supabase = await createAdminClient()

    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm email to create immediate session
      user_metadata: {
        first_name: firstName,
        last_name: lastName,
        phone: phone || "",
        username: email,
      },
    })

    if (authError) {
      console.error("[v0] Auth user creation error:", authError)
      return NextResponse.json({ error: authError.message }, { status: 400 })
    }

    if (!authData.user) {
      return NextResponse.json({ error: "Failed to create user" }, { status: 500 })
    }

    console.log("[v0] Auth user created:", authData.user.id)

    const { error: profileError } = await supabase.from("profiles").insert({
      id: authData.user.id,
      email: email,
      first_name: firstName,
      last_name: lastName,
      full_name: `${firstName} ${lastName}`,
      phone: phone || null,
      subscription_tier: "free",
      training_level: "student",
      // Let database handle created_at and updated_at with default values
    })

    if (profileError) {
      console.error("[v0] Profile creation error:", profileError)
      console.error("[v0] Profile error details:", JSON.stringify(profileError, null, 2))
      // Try to clean up the auth user if profile creation fails
      await supabase.auth.admin.deleteUser(authData.user.id)
      return NextResponse.json(
        { error: `Database error: ${profileError.message || "Failed to create profile"}` },
        { status: 500 },
      )
    }

    console.log("[v0] Profile created successfully")

    return NextResponse.json({
      success: true,
      message: "Account created! Please check your email to verify your account.",
    })
  } catch (error: any) {
    console.error("[v0] Signup error:", error)
    return NextResponse.json({ error: error.message || "An error occurred during signup" }, { status: 500 })
  }
}
