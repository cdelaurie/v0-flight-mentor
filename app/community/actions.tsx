"use server"

import { createAdminClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)

async function getAuthenticatedUser(accessToken: string) {
  if (!accessToken) {
    console.error("[v0] No access token provided")
    return null
  }

  // Use admin client to verify the token
  const adminSupabase = await createAdminClient()
  const {
    data: { user },
    error,
  } = await adminSupabase.auth.getUser(accessToken)

  if (error || !user) {
    console.error("[v0] Failed to verify user token:", error)
    return null
  }

  return user
}

export async function createCommunityProfile(
  accessToken: string,
  formData: {
    homeAirport: string
    aircraftFlown: string
    bio: string
    trainingLevel: string
    isPublic: boolean
  },
) {
  const adminSupabase = await createAdminClient()

  try {
    const user = await getAuthenticatedUser(accessToken)

    if (!user) {
      console.error("[v0] No authenticated user found")
      return { error: "Not authenticated" }
    }

    console.log("[v0] Creating community profile for user:", user.id)
    console.log("[v0] Profile data:", formData)

    // Use admin client to insert
    const { data, error } = await adminSupabase
      .from("community_profiles")
      .upsert(
        {
          user_id: user.id,
          home_airport: formData.homeAirport,
          aircraft_flown: formData.aircraftFlown,
          bio: formData.bio || null,
          training_level: formData.trainingLevel || null,
          is_public: formData.isPublic !== false,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" },
      )
      .select()
      .single()

    if (error) {
      console.error("[v0] Community profile creation error:", error)
      return { error: error.message }
    }

    console.log("[v0] Community profile created successfully:", data)

    revalidatePath("/community")
    return { profile: data }
  } catch (error) {
    console.error("[v0] Community profile action error:", error)
    return { error: "Failed to create profile" }
  }
}

export async function createFeatureSuggestion(
  accessToken: string,
  formData: {
    suggestionText: string
    category: string
  },
) {
  const adminSupabase = await createAdminClient()

  try {
    const user = await getAuthenticatedUser(accessToken)

    if (!user) {
      return { error: "Not authenticated" }
    }

    const { data: profile } = await adminSupabase.from("profiles").select("full_name, email").eq("id", user.id).single()

    // Use admin client to insert
    const { data, error } = await adminSupabase
      .from("feature_suggestions")
      .insert({
        user_id: user.id,
        suggestion_text: formData.suggestionText,
        category: formData.category || "general",
        status: "pending",
        votes: 0,
      })
      .select()
      .single()

    if (error) {
      console.error("[v0] Feature suggestion creation error:", error)
      return { error: error.message }
    }

    try {
      const senderName = profile?.full_name || profile?.email || user.email
      console.log("[v0] Attempting to send feature suggestion email...")
      console.log("[v0] From:", `${senderName} <contact@flightmentor.app>`)
      console.log("[v0] To: cdelaurie@flightmentor.app")
      console.log("[v0] Reply-To:", profile?.email || user.email)

      const emailResult = await resend.emails.send({
        from: `${senderName} <contact@flightmentor.app>`,
        to: ["cdelaurie@flightmentor.app"],
        replyTo: profile?.email || user.email,
        subject: `[FlightMentor] New Feature Suggestion: ${formData.category}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2563eb; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px;">
              New Feature Suggestion
            </h2>
            
            <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p><strong>From:</strong> ${profile?.full_name || user.email}</p>
              <p><strong>Email:</strong> ${profile?.email || user.email}</p>
              <p><strong>Category:</strong> ${formData.category}</p>
            </div>
            
            <div style="margin: 20px 0;">
              <h3 style="color: #374151;">Suggestion:</h3>
              <div style="background: white; padding: 15px; border-left: 4px solid #2563eb; border-radius: 4px;">
                ${formData.suggestionText.replace(/\n/g, "<br>")}
              </div>
            </div>
            
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 14px;">
              <p>This suggestion was submitted from the FlightMentor community page.</p>
              <p>You can reply directly to this email to respond to ${profile?.full_name || user.email}.</p>
            </div>
          </div>
        `,
      })

      console.log("[v0] Resend API response:", JSON.stringify(emailResult, null, 2))

      if (emailResult.error) {
        console.error("[v0] Resend returned an error:", emailResult.error)
      } else {
        console.log("[v0] Feature suggestion email sent successfully with ID:", emailResult.data?.id)
      }
    } catch (emailError) {
      console.error("[v0] Failed to send email notification:", emailError)
      console.error("[v0] Email error details:", JSON.stringify(emailError, null, 2))
      // Don't fail the suggestion creation if email fails
    }

    revalidatePath("/community")
    return { suggestion: data }
  } catch (error) {
    console.error("[v0] Feature suggestion action error:", error)
    return { error: "Failed to create suggestion" }
  }
}

export async function voteSuggestion(accessToken: string, suggestionId: string) {
  const adminSupabase = await createAdminClient()

  try {
    const user = await getAuthenticatedUser(accessToken)

    if (!user) {
      return { error: "Not authenticated" }
    }

    // Get current votes and increment
    const { data: suggestion } = await adminSupabase
      .from("feature_suggestions")
      .select("votes")
      .eq("id", suggestionId)
      .single()

    if (suggestion) {
      const { data: updated, error: updateError } = await adminSupabase
        .from("feature_suggestions")
        .update({ votes: (suggestion.votes || 0) + 1 })
        .eq("id", suggestionId)
        .select()
        .single()

      if (updateError) {
        console.error("[v0] Vote update error:", updateError)
        return { error: updateError.message }
      }

      revalidatePath("/community")
      return { suggestion: updated }
    }

    return { error: "Suggestion not found" }
  } catch (error) {
    console.error("[v0] Vote action error:", error)
    return { error: "Failed to vote" }
  }
}
