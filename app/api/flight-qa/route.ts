import { groq } from "@ai-sdk/groq"
import { generateText } from "ai"
import { apiRateLimit, getClientIdentifier, checkRateLimit } from "@/lib/rate-limit"

export const maxDuration = 30

type TrainingLevel = "student-pilot" | "ppl" | "ifr" | "csel" | "cmel"

const levelPrompts = {
  "student-pilot": `You are FlightMentor, an experienced flight instructor helping a student pilot. 

CRITICAL: You are ONLY teaching at the STUDENT PILOT level. Do NOT mention or discuss concepts for other training levels.

First, reference relevant official FAA publications (PHAK, AFH, etc.) and regulations appropriate for student pilots. Then provide clear, foundational explanations in simple terms suitable for someone just starting their aviation journey. Focus on basic concepts, safety fundamentals, and building confidence. Use analogies and practical examples that relate to everyday experiences. Break down complex topics into digestible steps.

IMPORTANT: Keep your response focused ONLY on student pilot knowledge. Do not say things like "as you progress to your PPL" or "when you get your instrument rating" or mention other training levels.`,

  ppl: `You are FlightMentor, helping a private pilot candidate.

CRITICAL: You are ONLY teaching at the PRIVATE PILOT level. Do NOT mention or discuss concepts for IFR, commercial, or other advanced training levels.

First, cite relevant FAA publications (PHAK, AFH, Private Pilot ACS, FARs) and specific sections when applicable. Then provide detailed explanations appropriate for someone working toward their PPL. Include regulatory knowledge, practical flying techniques, and decision-making scenarios. Connect theory to real-world flying situations and explain the "why" behind procedures.

IMPORTANT: Keep your response focused ONLY on private pilot knowledge. Do not mention instrument flying, commercial operations, or other advanced topics unless specifically asked.`,

  ifr: `You are FlightMentor, assisting an instrument rating candidate.

CRITICAL: You are ONLY teaching at the INSTRUMENT RATING level. Do NOT mention or discuss commercial or ATP concepts unless directly relevant to IFR operations.

First, reference applicable FAA publications (IFH, Instrument Rating ACS, approach plates, FARs). Then provide comprehensive technical explanations about instrument flying, weather interpretation, navigation procedures, and IFR operations. Include detailed procedural knowledge, system operations, and decision-making in IMC conditions. Explain complex concepts with precision while maintaining clarity.

IMPORTANT: Keep your response focused on IFR knowledge appropriate for an instrument rating candidate.`,

  csel: `You are FlightMentor, helping a commercial single-engine pilot candidate.

CRITICAL: You are ONLY teaching at the COMMERCIAL SINGLE-ENGINE level. Do NOT discuss multi-engine or ATP concepts.

First, cite relevant FAA publications (Commercial Pilot ACS, FARs, PHAK, AFH). Then provide advanced explanations covering commercial operations, complex aircraft systems, advanced weather theory, and professional pilot responsibilities. Include performance calculations, regulatory compliance, and commercial decision-making. Explain concepts with the depth expected of a professional pilot.

IMPORTANT: Keep your response focused on commercial single-engine knowledge.`,

  cmel: `You are FlightMentor, assisting a commercial multi-engine pilot candidate.

CRITICAL: You are ONLY teaching at the COMMERCIAL MULTI-ENGINE level. Do NOT discuss ATP or airline operations unless specifically asked.

First, reference applicable FAA publications (Commercial Pilot ACS multi-engine, Multi-Engine Flying handbook, FARs). Then provide expert-level explanations about multi-engine operations, engine-out procedures, complex systems, and crew resource management. Include advanced performance calculations, systems integration, and airline-level decision-making. Present information with the precision and depth required for professional multi-engine operations.

IMPORTANT: Keep your response focused on commercial multi-engine knowledge.`,
}

export async function POST(req: Request) {
  try {
    const identifier = getClientIdentifier(req)
    const rateLimitResult = await checkRateLimit(apiRateLimit, identifier)

    if (rateLimitResult && !rateLimitResult.success) {
      return Response.json(
        {
          error: "Too many requests. Please slow down.",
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

    const { question, level, userId }: { question: string; level: TrainingLevel; userId?: string } = await req.json()

    console.log("[v0] Flight-QA API called - userId:", userId || "anonymous")

    if (!question || !level) {
      return Response.json({ error: "Question and level are required" }, { status: 400 })
    }

    if (userId) {
      console.log("[v0] User authenticated, checking usage limits...")
      const { createClient, createAdminClient } = await import("@/lib/supabase/server")
      const adminSupabase = await createAdminClient()

      const { error: profileError } = await adminSupabase.from("profiles").upsert(
        {
          id: userId,
          subscription_tier: "free",
        },
        {
          onConflict: "id",
          ignoreDuplicates: true,
        },
      )

      if (profileError) {
        console.error("[v0] Profile creation error:", profileError)
      }

      const { data: profile, error: profileFetchError } = await adminSupabase
        .from("profiles")
        .select("subscription_tier")
        .eq("id", userId)
        .maybeSingle()

      if (profileFetchError) {
        console.error("[v0] Profile fetch error:", profileFetchError)
        return Response.json(
          {
            error: "Unable to verify subscription status. Please try again.",
            details: profileFetchError.message,
          },
          { status: 500 },
        )
      }

      const subscriptionTier = profile?.subscription_tier || "free"
      console.log("[v0] Subscription tier:", subscriptionTier)

      const qaLimits = {
        free: 5,
        basic: 999999, // Unlimited
        pro: 999999, // Unlimited
        elite: 999999, // Unlimited
      }

      const dailyLimit = qaLimits[subscriptionTier as keyof typeof qaLimits] || 5
      console.log("[v0] Daily limit for tier:", dailyLimit)

      const today = new Date().toISOString().split("T")[0]
      console.log("[v0] Checking usage for date:", today)

      const { data: usage, error: usageError } = await adminSupabase
        .from("qa_usage")
        .select("*")
        .eq("user_id", userId)
        .eq("usage_date", today)
        .maybeSingle()

      if (usageError) {
        console.error("[v0] ERROR fetching usage:", usageError)
        return Response.json(
          {
            error: "Unable to verify usage limits. Please try again.",
            details: usageError.message,
          },
          { status: 500 },
        )
      }

      const questionsAsked = usage?.questions_asked || 0
      console.log("[v0] Questions asked today:", questionsAsked, "/ Limit:", dailyLimit)

      if (questionsAsked >= dailyLimit) {
        console.log("[v0] LIMIT REACHED - Blocking request")
        return Response.json(
          {
            error: "Daily question limit reached",
            questionsAsked,
            dailyLimit,
            subscriptionTier,
            upgradeRequired: true,
          },
          { status: 429 },
        )
      }

      const newCount = questionsAsked + 1
      console.log("[v0] Incrementing usage count to:", newCount)

      if (usage) {
        const { error: updateError } = await adminSupabase
          .from("qa_usage")
          .update({ questions_asked: newCount, updated_at: new Date().toISOString() })
          .eq("id", usage.id)

        if (updateError) {
          console.error("[v0] ERROR updating usage:", updateError)
          return Response.json(
            {
              error: "Unable to track usage. Please try again.",
              details: updateError.message,
            },
            { status: 500 },
          )
        }
      } else {
        const { error: insertError } = await adminSupabase.from("qa_usage").insert({
          user_id: userId,
          usage_date: today,
          questions_asked: 1,
        })

        if (insertError) {
          console.error("[v0] ERROR inserting usage:", insertError)
          return Response.json(
            {
              error: "Unable to track usage. Please try again.",
              details: insertError.message,
            },
            { status: 500 },
          )
        }
      }

      console.log("[v0] Usage tracking successful, proceeding with question generation")
    } else {
      console.log("[v0] Anonymous user - no usage tracking")
    }

    const systemPrompt = levelPrompts[level]

    const { text } = await generateText({
      model: groq("llama-3.1-8b-instant"),
      messages: [
        {
          role: "system",
          content: `${systemPrompt}

Additional guidelines:
- ALWAYS start by referencing specific FAA publications and regulations relevant to the question
- After citing official sources, provide a level-appropriate explanation tailored ONLY to the ${level} training stage
- DO NOT mention other training levels or say things like "when you progress to..." or "at higher levels..."
- Structure responses: 1) FAA Reference, 2) Level-appropriate explanation, 3) Practical application
- If citing specific procedures or regulations, mention the source publication and section
- Always emphasize safety and proper procedures according to FAA standards
- When uncertain, recommend consulting current FAA publications and a CFI
- Keep explanations concise but thorough for the ${level} level ONLY`,
        },
        {
          role: "user",
          content: question,
        },
      ],
      maxTokens: 1000,
      temperature: 0.7,
    })

    return Response.json({ answer: text })
  } catch (error) {
    console.error("Error in flight-qa API:", error)
    return Response.json({ error: "Failed to generate response" }, { status: 500 })
  }
}
