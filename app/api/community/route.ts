import { createClient, createAdminClient } from "@/lib/supabase/server"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get("action")

  console.log("[v0] Community API GET called with action:", action)

  const supabase = await createClient()

  try {
    if (action === "get-profiles") {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      const { data: profiles, error } = await supabase
        .from("profiles")
        .select(
          `
          id,
          full_name,
          first_name,
          last_name,
          email,
          community_profiles (
            id,
            user_id,
            home_airport,
            aircraft_flown,
            bio,
            is_public,
            training_level,
            created_at,
            updated_at
          )
        `,
        )
        .order("full_name", { ascending: true })

      console.log("[v0] Profiles fetched:", profiles?.length || 0)
      console.log("[v0] Raw profiles data:", JSON.stringify(profiles, null, 2))

      if (error) throw error

      const transformedProfiles = profiles
        ?.filter((profile) => {
          // Only show users with public community profiles
          // community_profiles is an object, not an array
          if (profile.community_profiles) {
            const isPublic = profile.community_profiles.is_public === true
            console.log(`[v0] Profile ${profile.id} is_public:`, isPublic)
            return isPublic
          }

          console.log(`[v0] Profile ${profile.id} has no community profile`)
          return false
        })
        .map((profile) => {
          const communityProfile = profile.community_profiles
          const displayName =
            profile.full_name || `${profile.first_name || ""} ${profile.last_name || ""}`.trim() || profile.email

          return {
            id: communityProfile?.id || profile.id,
            user_id: profile.id,
            home_airport: communityProfile?.home_airport || "Not set",
            aircraft_flown: communityProfile?.aircraft_flown || "Not set",
            bio: communityProfile?.bio || null,
            is_public: communityProfile?.is_public ?? true,
            created_at: communityProfile?.created_at || new Date().toISOString(),
            updated_at: communityProfile?.updated_at || new Date().toISOString(),
            training_level: communityProfile?.training_level || "Not set",
            profiles: {
              email: profile.email,
              full_name: displayName,
            },
          }
        })

      console.log("[v0] Transformed profiles:", transformedProfiles?.length || 0)

      return Response.json({ profiles: transformedProfiles })
    }

    if (action === "get-suggestions") {
      // Get all feature suggestions
      const { data: suggestions, error } = await supabase
        .from("feature_suggestions")
        .select(
          `
          *,
          profiles!inner(full_name)
        `,
        )
        .order("votes", { ascending: false })
        .order("created_at", { ascending: false })

      if (error) throw error

      return Response.json({ suggestions })
    }

    if (action === "get-my-profile") {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        return Response.json({ error: "Not authenticated" }, { status: 401 })
      }

      const { data: profile, error } = await supabase
        .from("community_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle()

      if (error) throw error

      return Response.json({ profile })
    }

    if (action === "get-user-profile") {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        return Response.json({ error: "Not authenticated" }, { status: 401 })
      }

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("full_name, email, phone, first_name, last_name")
        .eq("id", user.id)
        .single()

      console.log("[v0] User profile data:", profile)
      console.log("[v0] User profile error:", error)

      if (error) throw error

      return Response.json({ profile })
    }

    return Response.json({ error: "Invalid action" }, { status: 400 })
  } catch (error) {
    console.error("[v0] Community GET error:", error)
    return Response.json({ error: "Failed to fetch data" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const adminSupabase = await createAdminClient()

  try {
    const authHeader = request.headers.get("authorization")
    let token = authHeader?.replace("Bearer ", "")

    // If no auth header, try to get from cookies
    if (!token) {
      const cookieHeader = request.headers.get("cookie")
      const cookies = cookieHeader?.split(";").map((c) => c.trim())
      const authCookie = cookies?.find((c) => c.startsWith("sb-") && c.includes("-auth-token"))
      if (authCookie) {
        try {
          const cookieValue = authCookie.split("=")[1]
          const decoded = JSON.parse(decodeURIComponent(cookieValue))
          token = decoded.access_token || decoded[0]?.access_token
        } catch (e) {
          console.error("[v0] Error parsing auth cookie:", e)
        }
      }
    }

    console.log("[v0] Auth token found:", !!token)

    const {
      data: { user },
      error: authError,
    } = token ? await adminSupabase.auth.getUser(token) : await adminSupabase.auth.getUser()

    console.log("[v0] User from admin client:", user?.id)
    console.log("[v0] Auth error:", authError)

    if (authError || !user) {
      console.error("[v0] Authentication failed:", authError)
      return Response.json({ error: "Not authenticated" }, { status: 401 })
    }

    const body = await request.json()
    const { action } = body

    if (action === "create-profile") {
      const { homeAirport, aircraftFlown, bio, trainingLevel, isPublic } = body

      console.log("[v0] Creating community profile for user:", user.id)
      console.log("[v0] Profile data:", { homeAirport, aircraftFlown, bio, trainingLevel, isPublic })

      // Use admin client to insert
      const { data, error } = await adminSupabase
        .from("community_profiles")
        .upsert(
          {
            user_id: user.id,
            home_airport: homeAirport,
            aircraft_flown: aircraftFlown,
            bio: bio || null,
            training_level: trainingLevel || null,
            is_public: isPublic !== false,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id" },
        )
        .select()
        .single()

      if (error) {
        console.error("[v0] Community profile creation error:", error)
        throw error
      }

      console.log("[v0] Community profile created successfully:", data)

      return Response.json({ profile: data })
    }

    if (action === "create-suggestion") {
      const { suggestionText, category } = body

      // Use admin client to insert
      const { data, error } = await adminSupabase
        .from("feature_suggestions")
        .insert({
          user_id: user.id,
          suggestion_text: suggestionText,
          category: category || "general",
          status: "pending",
          votes: 0,
        })
        .select()
        .single()

      if (error) throw error

      return Response.json({ suggestion: data })
    }

    if (action === "vote-suggestion") {
      const { suggestionId } = body

      // Increment vote count
      const { data, error } = await adminSupabase.rpc("increment_suggestion_votes", {
        suggestion_id: suggestionId,
      })

      if (error) {
        // If function doesn't exist, do it manually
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

          if (updateError) throw updateError
          return Response.json({ suggestion: updated })
        }
      }

      return Response.json({ success: true })
    }

    return Response.json({ error: "Invalid action" }, { status: 400 })
  } catch (error) {
    console.error("[v0] Community POST error:", error)
    return Response.json({ error: "Failed to process request" }, { status: 500 })
  }
}
