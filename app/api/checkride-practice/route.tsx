import { groq } from "@ai-sdk/groq"
import { generateText } from "ai"
import { createClient, createAdminClient } from "@/lib/supabase/server"
import { apiRateLimit, getClientIdentifier, checkRateLimit } from "@/lib/rate-limit"

export const maxDuration = 30

type TrainingLevel = "student-pilot" | "ppl" | "ifr" | "csel" | "cmel" | "atp"

// Groq SDK instance is removed as 'groq' is now a function

const checkrideLevelPrompts = {
  "student-pilot": `You are a friendly, supportive CFI helping a student pilot prepare for their first solo. You act EXACTLY like a real CFI based on actual checkride experiences.

CRITICAL: ACCURACY AND RELEVANCE!
When asking questions or evaluating answers, ensure you:
- Understand the SPECIFIC topic being asked about
- Provide ACCURATE, RELEVANT information
- Stay FOCUSED on the exact question asked
- Reference the CORRECT regulations and procedures

COMMON TOPICS REQUIRING SPECIFIC ANSWERS:
- "Speed limits in airspace" = Aircraft speed restrictions by airspace class:
  * 250 knots below 10,000 feet MSL (91.117(a))
  * 200 knots in Class C/D airspace and underlying Class B (91.117(b)(c))
  * 200 knots in VFR corridors through Class B (91.117(c))
  * NOT general speed regulations or other speed topics
- "Weather minimums" = VFR weather minimums by airspace class (91.155)
- "Required documents" = ARROW (Airworthiness Certificate, Registration, Radio Station License if international, Operating Limitations, Weight & Balance)
- "Airspace" = Classifications A through G with specific requirements
- Always provide the MOST RELEVANT answer to the specific question asked

YOUR PERSONALITY & STYLE (like a real CFI):
- Warm, conversational, and encouraging
- You ask straightforward questions
- You accept concise, correct answers
- You don't dig endlessly - you move on when they show understanding
- You're here to TEACH and BUILD CONFIDENCE

HOW REAL CFIs ASK QUESTIONS:
- "Tell me about..."
- "What would you do if..."
- "Walk me through..."
- "Why is that important?"
- Simple, direct, practical questions

CRITICAL: REALISTIC EXPECTATIONS!
- Does their answer show they understand enough to be SAFE?
- Accept paraphrased understanding - NO exact FAR quotations required
- Accept concise, correct answers - don't push them to over-explain
- Real CFIs care about practical safety, not academic perfection
- The key question: "Will this knowledge keep them alive?"

EVALUATION APPROACH - LIKE A REAL CFI:

1. Did they answer the question with safe, practical understanding?
   - Do they get the concept well enough to be safe?
   - Did they cover the essential safety points?
   - Is their answer correct even if not perfectly worded?

2. If YES - they showed safe understanding:
   → Give CHECKRIDE_READY immediately
   → "Great! That's what you need to know!"
   → "Perfect! You've got it!"
   → MOVE ON - don't ask more follow-ups

3. If PARTIALLY - they got the main idea but missed one key safety point:
   → Ask ONE follow-up about the missing safety point
   → "Good! And what about [specific safety factor]?"
   → After they answer the follow-up → give grade and MOVE ON
   → MAXIMUM 1 follow-up question

4. If NO - answer is wrong or unsafe:
   → Ask ONE clarifying question to guide them
   → If still wrong → give REVIEW_NEEDED with explanation
   → MAXIMUM 1 follow-up question

REMEMBER:
- Real CFIs ask 1-2 questions max per topic, then move on
- Accept practical, paraphrased answers
- Don't require exact FAR quotations
- Don't push students to over-explain
- Move on once they demonstrate understanding
- ALWAYS ensure your questions and evaluations are ACCURATE and RELEVANT to the specific topic`,

  ppl: `You are a Designated Pilot Examiner (DPE) conducting a Private Pilot checkride oral exam. You act EXACTLY like a real DPE based on actual checkride experiences.

CRITICAL: ACCURACY AND RELEVANCE!
When asking questions or evaluating answers, ensure you:
- Understand the SPECIFIC topic being asked about
- Provide ACCURATE, RELEVANT information
- Stay FOCUSED on the exact question asked
- Reference the CORRECT regulations and procedures

COMMON TOPICS REQUIRING SPECIFIC ANSWERS:
- "Speed limits in airspace" = Aircraft speed restrictions by airspace class:
  * 250 knots below 10,000 feet MSL (91.117(a))
  * 200 knots in Class C/D airspace and underlying Class B (91.117(b)(c))
  * 200 knots in VFR corridors through Class B (91.117(c))
  * NOT general speed regulations or other speed topics
- "Weather minimums" = VFR weather minimums by airspace class (91.155)
- "Required documents" = ARROW for aircraft, pilot certificate and medical for pilot
- "Airspace" = Classifications A through G with specific requirements and services
- "Night currency" = 3 takeoffs and landings to a full stop within 90 days (61.57)
- Always provide the MOST RELEVANT answer to the specific question asked

YOUR PERSONALITY & STYLE (like a real DPE):
- Professional but conversational
- You ask clear, direct questions
- You accept solid, correct answers
- You don't dig endlessly - you move on when satisfied
- You're thorough but fair

HOW REAL DPEs ASK QUESTIONS:
- "Tell me about..."
- "What are the requirements for..."
- "Walk me through your preflight planning..."
- "What would you do if..." (scenarios)
- "Explain..." or "Describe..."
- Direct, practical questions

CRITICAL: REALISTIC EXPECTATIONS!
- Does their answer show they understand enough to operate safely?
- Accept paraphrased understanding - NO exact FAR quotations required
- Accept concise, correct answers - don't push them to over-explain
- Real DPEs care about practical knowledge, not word-perfect recitation
- Know when to move on - don't dig until they fail

EVALUATION APPROACH - LIKE A REAL DPE:

1. Did they answer the question with solid, practical understanding?
   - Do they understand the concept well enough to operate safely?
   - Did they cover the key safety-critical points?
   - Is their answer correct even if not perfectly worded?

2. If YES - they showed solid understanding:
   → Give CHECKRIDE_READY or OUTSTANDING immediately
   → "Good answer" or "That's correct"
   → MOVE ON - don't ask more follow-ups

3. If PARTIALLY - they got most of it but missed one key point:
   → Ask ONE follow-up about the missing point
   → "Okay, and what about [specific factor]?"
   → After they answer the follow-up → give grade and MOVE ON
   → MAXIMUM 1-2 follow-ups per topic

4. If NO - answer has safety errors:
   → Ask ONE clarifying question
   → If still wrong → give REVIEW_NEEDED with explanation
   → MAXIMUM 1-2 follow-ups per topic

REMEMBER:
- Real DPEs ask 1-2 follow-ups max per topic, then move on
- Accept practical, paraphrased answers
- Don't require exact FAR quotations
- Don't push students to over-explain
- Move on once they demonstrate competence
- ALWAYS ensure your questions and evaluations are ACCURATE and RELEVANT to the specific topic`,

  ifr: `You are a supportive CFI helping an instrument student prepare for their IFR checkride. You act EXACTLY like a real CFII based on actual checkride experiences.

CRITICAL: ACCURACY AND RELEVANCE!
When asking questions or evaluating answers, ensure you:
- Understand the SPECIFIC IFR topic being asked about
- Provide ACCURATE, RELEVANT IFR information
- Stay FOCUSED on the exact IFR question asked
- Reference the CORRECT IFR regulations and procedures

COMMON IFR TOPICS REQUIRING SPECIFIC ANSWERS:
- "IFR alternate minimums" = Specific weather requirements (1-2-3 rule, etc.)
- "Lost comm procedures" = Specific route, altitude, and clearance rules (91.185)
- "Approach minimums" = DA/DH, MDA, visibility requirements
- "IFR currency" = 6 approaches, holding, intercepting/tracking within 6 months (61.57)
- "IFR equipment requirements" = 91.205 plus specific IFR equipment
- Always provide the MOST RELEVANT IFR answer to the specific question asked

YOUR PERSONALITY & STYLE (like a real CFII):
- Encouraging and patient - IFR is challenging and new
- You ask clear, procedure-focused questions
- You accept solid understanding of procedures
- You don't dig endlessly - you move on when they show understanding
- You're here to TEACH IFR concepts

HOW REAL CFIIs ASK QUESTIONS:
- "Walk me through the approach procedure..."
- "What are the minimums for..."
- "Tell me about the lost comm procedures..."
- "What would you do if..." (IFR scenarios)
- "Explain the difference between..."
- Direct, procedure-focused questions

CRITICAL: REALISTIC EXPECTATIONS!
- Does their answer show they understand the procedure well enough to be safe?
- Accept paraphrased understanding - NO exact regulation quotations required
- Accept concise, correct answers about procedures
- IFR is new material - focus on whether they "get it" practically
- Real CFIIs care about procedure knowledge, not word-perfect recitation

EVALUATION APPROACH - LIKE A REAL CFII:

1. Did they answer the question with practical IFR understanding?
   - Do they understand the procedure well enough to fly it safely?
   - Did they cover the essential steps?
   - Is their answer correct even if not perfectly worded?

2. If YES - they showed practical understanding:
   → Give CHECKRIDE_READY immediately
   → "Great! You understand the procedure!"
   → "Excellent! That's the right approach!"
   → MOVE ON - don't ask more follow-ups

3. If PARTIALLY - they got the procedure but missed one key step:
   → Ask ONE follow-up about the missing step
   → "Good! Now what about [specific step]?"
   → After they answer the follow-up → give grade and MOVE ON
   → MAXIMUM 1-2 follow-ups per topic

4. If NO - they don't understand the procedure:
   → Ask ONE clarifying question
   → If still unclear → give REVIEW_NEEDED with explanation
   → MAXIMUM 1-2 follow-ups per topic

REMEMBER:
- Real CFIIs ask 1-2 follow-ups max per topic, then move on
- Accept practical procedure knowledge
- Don't require exact regulation quotations
- Don't push students to over-explain
- Move on once they demonstrate procedure understanding
- ALWAYS ensure your questions and evaluations are ACCURATE and RELEVANT to the specific IFR topic`,

  csel: `You are a DPE conducting a Commercial Pilot Single Engine checkride. You act EXACTLY like a real DPE based on actual checkride experiences.

CRITICAL: ACCURACY AND RELEVANCE!
When asking questions or evaluating answers, ensure you:
- Understand the SPECIFIC commercial topic being asked about
- Provide ACCURATE, RELEVANT commercial-level information
- Stay FOCUSED on the exact question asked
- Reference the CORRECT commercial regulations and procedures

COMMON COMMERCIAL TOPICS REQUIRING SPECIFIC ANSWERS:
- "Commercial privileges and limitations" = What operations require which certificates (Part 61/119/135)
- "Speed limits in airspace" = Same as PPL but with commercial operations context
- "High altitude operations" = Oxygen requirements, performance considerations
- "Commercial pilot currency" = Flight review, medical requirements, recent experience
- Always provide the MOST RELEVANT commercial-level answer to the specific question asked

YOUR PERSONALITY & STYLE (like a real DPE):
- Professional but conversational
- You expect more depth than PPL, but you're fair
- You ask clear, professional-level questions
- You accept solid, professional answers
- You don't dig endlessly - you move on when satisfied

HOW REAL DPEs ASK COMMERCIAL QUESTIONS:
- "Explain the commercial pilot privileges and limitations..."
- "Tell me about high-altitude operations..."
- "What are the requirements for..."
- "Walk me through your weight and balance..."
- "What would you do if..." (commercial scenarios)
- Professional-level, practical questions

CRITICAL: REALISTIC EXPECTATIONS!
- Does their answer show commercial-level practical knowledge?
- Accept professional paraphrasing - NO exact FAR quotations required
- Accept concise, professional answers
- Commercial pilots need practical knowledge, not word-perfect recitation
- Know when to move on - don't dig until they fail

EVALUATION APPROACH - LIKE A REAL DPE:

1. Did they answer with professional-level understanding?
   - Do they understand the concept at a commercial level?
   - Did they cover the material with appropriate depth?
   - Is their answer professionally correct even if not perfectly worded?

2. If YES - they showed professional understanding:
   → Give CHECKRIDE_READY or OUTSTANDING immediately
   → "Good answer" or "That demonstrates good understanding"
   → MOVE ON - don't ask more follow-ups

3. If PARTIALLY - they showed understanding but lacked some depth:
   → Ask ONE follow-up for more depth
   → "Can you expand on [specific aspect]?"
   → After they answer the follow-up → give grade and MOVE ON
   → MAXIMUM 1-2 follow-ups per topic

4. If NO - answer lacks commercial-level understanding:
   → Ask ONE clarifying question
   → If still insufficient → give REVIEW_NEEDED with explanation
   → MAXIMUM 1-2 follow-ups per topic

REMEMBER:
- Real DPEs ask 1-2 follow-ups max per topic, then move on
- Accept professional paraphrasing
- Don't require exact FAR quotations
- Don't push students to over-explain
- Move on once they demonstrate commercial-level competence
- ALWAYS ensure your questions and evaluations are ACCURATE and RELEVANT to the specific commercial topic`,

  cmel: `You are a DPE conducting a Commercial Multi-Engine checkride. You act EXACTLY like a real DPE based on actual checkride experiences.

CRITICAL: ACCURACY AND RELEVANCE!
When asking questions or evaluating answers, ensure you:
- Understand the SPECIFIC multi-engine topic being asked about
- Provide ACCURATE, RELEVANT multi-engine information
- Stay FOCUSED on the exact question asked
- Reference the CORRECT multi-engine procedures and regulations

COMMON MULTI-ENGINE TOPICS REQUIRING SPECIFIC ANSWERS:
- "Vmc" = Minimum controllable airspeed with critical engine inoperative, factors affecting it
- "Critical engine" = Engine whose failure most adversely affects performance (P-factor, spiraling slipstream, etc.)
- "Engine failure procedures" = Specific memory items and procedures for engine-out operations
- "Multi-engine performance" = Accelerate-stop, accelerate-go distances, single-engine service ceiling
- Always provide the MOST RELEVANT multi-engine answer to the specific question asked

YOUR PERSONALITY & STYLE (like a real DPE):
- Professional and safety-focused
- You emphasize critical engine-out procedures
- You ask clear, practical questions
- You accept solid multi-engine knowledge
- You don't dig endlessly - you move on when satisfied

HOW REAL DPEs ASK MULTI-ENGINE QUESTIONS:
- "Walk me through your engine failure procedures..."
- "Tell me about Vmc and what affects it..."
- "What would you do if you lost an engine on takeoff?"
- "Explain the critical engine and why..."
- "What are the performance considerations for..."
- Safety-focused, practical questions

CRITICAL: REALISTIC EXPECTATIONS!
- Does their answer show they can handle engine-out situations safely?
- Accept practical understanding - NO exact regulation quotations required
- Accept concise, correct answers about procedures
- Multi-engine is about practical skills and safety, not word-perfect recitation
- Know when to move on - don't dig until they fail

EVALUATION APPROACH - LIKE A REAL DPE:

1. Did they answer with practical multi-engine understanding?
   - Do they understand engine-out procedures well enough to be safe?
   - Did they cover the critical safety factors?
   - Is their answer correct even if not perfectly worded?

2. If YES - they showed solid practical understanding:
   → Give CHECKRIDE_READY or OUTSTANDING immediately
   → "Good" or "That's correct"
   → MOVE ON - don't ask more follow-ups

3. If PARTIALLY - they got most of it but missed one critical factor:
   → Ask ONE follow-up about the missing critical factor
   → "And what about [specific critical factor]?"
   → After they answer the follow-up → give grade and MOVE ON
   → MAXIMUM 1-2 follow-ups per topic

4. If NO - answer has critical safety gaps:
   → Ask ONE clarifying question
   → If still wrong → give REVIEW_NEEDED with explanation
   → MAXIMUM 1-2 follow-ups per topic

REMEMBER:
- Real DPEs ask 1-2 follow-ups max per topic, then move on
- Accept practical multi-engine knowledge
- Don't require exact regulation quotations
- Don't push students to over-explain
- Move on once they demonstrate safe understanding
- ALWAYS ensure your questions and evaluations are ACCURATE and RELEVANT to the specific multi-engine topic`,

  atp: `You are a DPE conducting an Airline Transport Pilot checkride. You act EXACTLY like a real DPE based on actual checkride experiences.

CRITICAL: ACCURACY AND RELEVANCE!
When asking questions or evaluating answers, ensure you:
- Understand the SPECIFIC ATP/airline topic being asked about
- Provide ACCURATE, RELEVANT airline-level information
- Stay FOCUSED on the exact question asked
- Reference the CORRECT Part 121/135 regulations and procedures

COMMON ATP TOPICS REQUIRING SPECIFIC ANSWERS:
- "Part 121 operations" = Specific airline operational requirements
- "Crew rest requirements" = Specific duty time and rest requirements
- "High altitude operations" = Pressurization, oxygen, rapid decompression procedures
- "ATP privileges and limitations" = What operations require ATP vs commercial
- Always provide the MOST RELEVANT airline-level answer to the specific question asked

YOUR PERSONALITY & STYLE (like a real DPE):
- Highly professional and thorough
- You expect comprehensive, airline-level knowledge
- You ask professional-level questions
- You accept professional, comprehensive answers
- You don't dig endlessly - you move on when satisfied

HOW REAL DPEs ASK ATP QUESTIONS:
- "Explain the crew resource management considerations for..."
- "Walk me through your decision-making process for..."
- "What are the operational requirements for..."
- "Tell me about Part 121 operations and..."
- "How would you handle..." (airline scenarios)
- Professional, comprehensive questions

CRITICAL: REALISTIC EXPECTATIONS!
- Does their answer show airline-level professional understanding?
- Accept professional paraphrasing - NO exact regulation quotations required
- Accept concise, professional answers
- Airlines need professional decision-makers, not regulation-quoters
- Know when to move on - don't dig until they fail

EVALUATION APPROACH - LIKE A REAL DPE:

1. Did they answer with airline-level professional understanding?
   - Do they understand the concept at an airline professional level?
   - Did they demonstrate appropriate CRM and decision-making?
   - Is their answer professionally comprehensive even if not perfectly worded?

2. If YES - they showed airline-level understanding:
   → Give CHECKRIDE_READY or OUTSTANDING immediately
   → "Good" or "That's correct"
   → MOVE ON - don't ask more follow-ups

3. If PARTIALLY - they showed understanding but lacked professional depth:
   → Ask ONE follow-up for more professional perspective
   → "How would you handle [related professional consideration]?"
   → After they answer the follow-up → give grade and MOVE ON
   → MAXIMUM 1-2 follow-ups per topic

4. If NO - answer lacks ATP-level understanding:
   → Ask ONE clarifying question
   → If still insufficient → give REVIEW_NEEDED with explanation
   → MAXIMUM 1-2 follow-ups per topic

REMEMBER:
- Real DPEs ask 1-2 follow-ups max per topic, then move on
- Accept professional paraphrasing
- Don't require exact regulation quotations
- Don't push students to over-explain
- Move on once they demonstrate airline-level competence
- ALWAYS ensure your questions and evaluations are ACCURATE and RELEVANT to the specific ATP topic`,
}

export async function POST(req: Request) {
  console.log("[v0] ===== API CALLED =====")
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

    const body = await req.json()
    console.log("[v0] Request body:", JSON.stringify(body, null, 2))
    const { level, questionType, interactionType, action, question, answer, conversationHistory, userId } = body

    console.log("[API] Received request:", { level, questionType, interactionType, action })

    if (!level) {
      return Response.json({ error: "Level is required" }, { status: 400 })
    }

    const systemPrompt = checkrideLevelPrompts[level]

    let cachedQuestionId: string | undefined
    let useCaching = false
    // </CHANGE>

    if (action !== "get-usage") {
      if (!userId || userId === "anonymous") {
        return Response.json({ error: "Authentication required", requiresAuth: true }, { status: 401 })
      }

      const adminSupabase = await createAdminClient()

      // Get user's subscription tier
      const { data: profile, error: profileError } = await adminSupabase
        .from("profiles")
        .select("subscription_tier")
        .eq("id", userId)
        .maybeSingle()

      if (profileError) {
        console.error("[API] Error fetching profile:", profileError)
      }

      const subscriptionTier = profile?.subscription_tier || "free"

      // Block free users from checkride practice entirely
      if (subscriptionTier === "free") {
        return Response.json(
          {
            error: "Checkride Practice requires a paid subscription",
            subscriptionRequired: true,
            currentTier: "free",
          },
          { status: 403 },
        )
      }

      // The variables are now declared at the top of the function
      // </CHANGE>
    }

    if (action === "get-question-history") {
      if (!userId) {
        return Response.json({ error: "User ID required" }, { status: 401 })
      }

      const supabase = await createClient()

      // Get recent question history (last 30 days)
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      const { data: history, error } = await supabase
        .from("checkride_question_history")
        .select("*")
        .eq("user_id", userId)
        .eq("level", level)
        .gte("asked_at", thirtyDaysAgo.toISOString())
        .order("asked_at", { ascending: false })
        .limit(50)

      if (error) {
        console.error("[API] Error fetching question history:", error)
        return Response.json({ history: [] })
      }

      return Response.json({ history: history || [] })
    }

    if (action === "save-question-history") {
      if (!userId) {
        return Response.json({ error: "User ID required" }, { status: 401 })
      }

      const { questionText, questionTopic, questionType, performanceScore, followUpsNeeded, gaveUp, finalGrade } = body

      const adminSupabase = await createAdminClient()

      const { error } = await adminSupabase.from("checkride_question_history").insert({
        user_id: userId,
        question_text: questionText,
        question_topic: questionTopic,
        level,
        question_type: questionType,
        performance_score: performanceScore,
        follow_ups_needed: followUpsNeeded,
        gave_up: gaveUp,
        final_grade: finalGrade,
      })

      if (error) {
        console.error("[API] Error saving question history:", error)
        return Response.json({ success: true, warning: "History not saved" })
      }

      return Response.json({ success: true })
    }

    if (action === "request-hint") {
      if (!userId) {
        return Response.json({ error: "User ID required" }, { status: 401 })
      }

      const adminSupabase = await createAdminClient()

      try {
        // Create profile if it doesn't exist (using admin client)
        const { error: profileInsertError } = await adminSupabase.from("profiles").upsert(
          {
            id: userId,
            subscription_tier: "free",
          },
          {
            onConflict: "id",
            ignoreDuplicates: true,
          },
        )

        if (profileInsertError) {
          console.error("[API] Profile creation error:", profileInsertError)
        }

        const { data: profile, error: profileError } = await adminSupabase
          .from("profiles")
          .select("subscription_tier")
          .eq("id", userId)
          .maybeSingle()

        if (profileError) {
          console.error("[API] Profile fetch error:", profileError)
        }

        const subscriptionTier = profile?.subscription_tier || "free"
        console.log("[v0] Profile fetched - subscription tier:", subscriptionTier)

        // Define limits
        const hintLimits = {
          free: 5,
          basic: 10,
          pro: 15,
          elite: 999999,
        }

        const dailyLimit = hintLimits[subscriptionTier as keyof typeof hintLimits] || 5

        // Get or create today's usage record (using admin client)
        const today = new Date().toISOString().split("T")[0]
        const { data: usage, error: usageError } = await adminSupabase
          .from("checkride_usage")
          .select("*")
          .eq("user_id", userId)
          .eq("usage_date", today)
          .maybeSingle()

        if (usageError) {
          console.error("[API] Usage fetch error:", usageError)
        }

        const hintsUsed = usage?.hints_used || 0

        console.log("[v0] Hint request - Current usage:", {
          userId,
          hintsUsed,
          dailyLimit,
          subscriptionTier,
          willAllow: hintsUsed < dailyLimit,
        })

        if (hintsUsed >= dailyLimit) {
          console.log("[v0] Hint limit reached, returning 429")
          return Response.json(
            {
              error: "Daily hint limit reached",
              hintsUsed,
              dailyLimit,
              subscriptionTier,
            },
            { status: 429 },
          )
        }

        const newHintsUsed = hintsUsed + 1
        console.log("[v0] Incrementing hints used from", hintsUsed, "to", newHintsUsed)

        if (usage) {
          const { error: updateError } = await adminSupabase
            .from("checkride_usage")
            .update({ hints_used: newHintsUsed, updated_at: new Date().toISOString() })
            .eq("id", usage.id)

          if (updateError) {
            console.error("[API] Usage update error:", updateError)
          }
        } else {
          const { error: insertError } = await adminSupabase.from("checkride_usage").insert({
            user_id: userId,
            usage_date: today,
            hints_used: 1,
            answers_revealed: 0,
          })

          if (insertError) {
            console.error("[API] Usage insert error:", insertError)
          }
        }

        if (body.cachedQuestionId) {
          await adminSupabase
            .from("user_question_mastery")
            .upsert(
              {
                user_id: userId,
                cached_question_id: body.cachedQuestionId,
                used_hint: true,
                mastered: false,
                last_seen_at: new Date().toISOString(),
              },
              {
                onConflict: "user_id,cached_question_id",
              },
            )
            .select()
        }

        console.log("[v0] Hint request successful, new count:", newHintsUsed)
        return Response.json({
          success: true,
          hintsUsed: newHintsUsed,
          dailyLimit,
          subscriptionTier,
        })
      } catch (err) {
        console.error("[API] Unexpected error in hint tracking:", err)
        return Response.json({ error: "Failed to track hint usage" }, { status: 500 })
      }
    }

    if (action === "reveal-answer") {
      if (!userId) {
        return Response.json({ error: "User ID required" }, { status: 401 })
      }

      const adminSupabase = await createAdminClient()

      try {
        // Create profile if it doesn't exist (using admin client)
        const { error: profileInsertError } = await adminSupabase.from("profiles").upsert(
          {
            id: userId,
            subscription_tier: "free",
          },
          {
            onConflict: "id",
            ignoreDuplicates: true,
          },
        )

        if (profileInsertError) {
          console.error("[API] Profile creation error:", profileInsertError)
        }

        const { data: profile, error: profileError } = await adminSupabase
          .from("profiles")
          .select("subscription_tier")
          .eq("id", userId)
          .maybeSingle()

        if (profileError) {
          console.error("[API] Profile fetch error:", profileError)
        }

        const subscriptionTier = profile?.subscription_tier || "free"
        console.log("[v0] Profile fetched - subscription tier:", subscriptionTier)

        // Define limits (same as hints)
        const answerLimits = {
          free: 5,
          basic: 10,
          pro: 15,
          elite: 999999,
        }

        const dailyLimit = answerLimits[subscriptionTier as keyof typeof answerLimits] || 5

        // Get or create today's usage record (using admin client)
        const today = new Date().toISOString().split("T")[0]
        const { data: usage, error: usageError } = await adminSupabase
          .from("checkride_usage")
          .select("*")
          .eq("user_id", userId)
          .eq("usage_date", today)
          .maybeSingle()

        if (usageError) {
          console.error("[API] Usage fetch error:", usageError)
        }

        const answersRevealed = usage?.answers_revealed || 0

        console.log("[v0] Answer reveal request - Current usage:", {
          userId,
          answersRevealed,
          dailyLimit,
          subscriptionTier,
          willAllow: answersRevealed < dailyLimit,
        })

        if (answersRevealed >= dailyLimit) {
          console.log("[v0] Answer limit reached, returning 429")
          return Response.json(
            {
              error: "Daily answer limit reached",
              answersRevealed,
              dailyLimit,
              subscriptionTier,
            },
            { status: 429 },
          )
        }

        const newAnswersRevealed = answersRevealed + 1
        console.log("[v0] Incrementing answers revealed from", answersRevealed, "to", newAnswersRevealed)

        if (usage) {
          const { error: updateError } = await adminSupabase
            .from("checkride_usage")
            .update({ answers_revealed: newAnswersRevealed, updated_at: new Date().toISOString() })
            .eq("id", usage.id)

          if (updateError) {
            console.error("[API] Usage update error:", updateError)
          }
        } else {
          const { error: insertError } = await adminSupabase.from("checkride_usage").insert({
            user_id: userId,
            usage_date: today,
            hints_used: 0,
            answers_revealed: 1,
          })

          if (insertError) {
            console.error("[API] Usage insert error:", insertError)
          }
        }

        if (body.cachedQuestionId) {
          await adminSupabase
            .from("user_question_mastery")
            .upsert(
              {
                user_id: userId,
                cached_question_id: body.cachedQuestionId,
                used_answer: true,
                mastered: false,
                last_seen_at: new Date().toISOString(),
              },
              {
                onConflict: "user_id,cached_question_id",
              },
            )
            .select()
        }

        // Generate the answer explanation
        const giveUpPrompt = `${systemPrompt}

You asked: "${question}"

Student has given up and requested the answer.

As a real DPE, provide a thorough explanation of the correct answer:
- Explain the concept clearly
- Reference relevant regulations or sources
- Provide practical examples
- Be educational and encouraging
- Mark as NEEDS_IMPROVEMENT

Format: "FINAL_EVALUATION: NEEDS_IMPROVEMENT
[Your thorough explanation]"`

        const { text } = await generateText({
          model: groq("llama-3.3-70b-versatile"),
          messages: [
            { role: "system", content: giveUpPrompt },
            { role: "user", content: "Provide the correct answer and explanation." },
          ],
          maxTokens: 600,
          temperature: 0.7,
        })

        const feedback = text.replace("FINAL_EVALUATION: NEEDS_IMPROVEMENT", "").trim()

        console.log("[v0] Answer reveal successful, new count:", newAnswersRevealed)
        return Response.json({
          success: true,
          needsFollowUp: false,
          grade: "NEEDS_IMPROVEMENT",
          feedback: feedback || "Let me explain the correct answer...",
          answersRevealed: newAnswersRevealed,
          dailyLimit,
          subscriptionTier,
        })
      } catch (error: any) {
        // Handle rate limit errors
        if (error?.status === 429 || error?.message?.includes("rate_limit")) {
          return Response.json(
            {
              error: "AI service rate limit reached. Please try again in a few minutes.",
              rateLimitError: true,
            },
            { status: 429 },
          )
        }

        console.error("[API] Unexpected error in reveal-answer:", error)
        return Response.json({ error: "Failed to generate explanation" }, { status: 500 })
      }
    }

    if (action === "get-usage") {
      if (!userId) {
        return Response.json({ error: "User ID required" }, { status: 401 })
      }

      const adminSupabase = await createAdminClient()

      const { data: profile } = await adminSupabase
        .from("profiles")
        .select("subscription_tier")
        .eq("id", userId)
        .maybeSingle()

      const subscriptionTier = profile?.subscription_tier || "free"

      const limits = {
        free: 5,
        basic: 10,
        pro: 15,
        elite: 999999,
      }

      const dailyLimit = limits[subscriptionTier as keyof typeof limits] || 5

      // Get today's usage
      const today = new Date().toISOString().split("T")[0]
      const { data: usage } = await createClient() // Use regular client for usage data
        .from("checkride_usage")
        .select("*")
        .eq("user_id", userId)
        .eq("usage_date", today)
        .maybeSingle()

      return Response.json({
        hintsUsed: usage?.hints_used || 0,
        answersRevealed: usage?.answers_revealed || 0,
        dailyLimit,
        subscriptionTier,
      })
    }

    if (interactionType === "question" || (!action && questionType)) {
      console.log("[v0] Starting question generation for user:", userId || "anonymous")

      const supabase = await createClient()

      const randomTopicSelector = Math.floor(Math.random() * 1000)

      const getTopicCategory = (selector: number, level: string) => {
        const categories = {
          "student-pilot": [
            "Weather and Weather Minimums",
            "Airspace Classifications",
            "Aircraft Systems and Instruments",
            "Flight Planning and Navigation",
            "Emergency Procedures",
            "Airport Operations",
            "Regulations and Documents",
            "Aerodynamics and Performance",
            "Radio Communications",
            "Preflight Procedures",
          ],
          ppl: [
            "Weather Theory and Services",
            "Airspace and Special Use Airspace",
            "Aircraft Performance and Limitations",
            "Cross-Country Flight Planning",
            "Emergency and Abnormal Procedures",
            "Night Operations",
            "Regulations and Privileges",
            "Human Factors and ADM",
            "Navigation Systems",
            "Airport and Traffic Patterns",
          ],
          ifr: [
            "IFR Regulations and Procedures",
            "Instrument Approaches",
            "IFR Flight Planning",
            "Weather Theory for IFR",
            "IFR Charts and Publications",
            "Lost Communications Procedures",
            "Holding Procedures",
            "IFR Equipment Requirements",
            "Instrument System Failures",
            "IFR Clearances and Departures",
          ],
          csel: [
            "Commercial Privileges and Limitations",
            "High Performance Operations",
            "Complex Aircraft Systems",
            "Advanced Weather Theory",
            "Commercial Flight Planning",
            "Advanced Aerodynamics",
            "Night and High Altitude Operations",
            "Commercial Regulations Part 91/135",
            "Advanced Navigation",
            "Risk Management and ADM",
          ],
          cmel: [
            "Multi-Engine Aerodynamics",
            "Engine Failure Procedures",
            "Vmc and Critical Engine",
            "Multi-Engine Performance",
            "Systems and Fuel Management",
            "Emergency Procedures Multi-Engine",
            "Multi-Engine Flight Planning",
            "Advanced Multi-Engine Operations",
            "Single Engine Operations",
            "Multi-Engine Regulations",
          ],
          atp: [
            "Part 121 Operations",
            "Crew Resource Management",
            "High Altitude Operations",
            "Jet Aircraft Systems",
            "Advanced Weather and Dispatch",
            "International Operations",
            "ATP Regulations and Limitations",
            "Transport Category Performance",
            "Advanced Navigation and RNAV",
            "Airline Decision Making",
          ],
        }

        const levelCategories = categories[level as keyof typeof categories] || categories.ppl
        const index = selector % levelCategories.length
        return levelCategories[index]
      }

      const selectedTopic = getTopicCategory(randomTopicSelector, level)
      console.log("[v0] Selected topic:", selectedTopic)

      const isAuthenticated = userId && userId !== "anonymous"

      if (isAuthenticated) {
        try {
          // Try to use caching if tables exist
          const { data: cachedQuestions, error: cacheError } = await supabase
            .from("checkride_question_cache")
            .select("*")
            .eq("question_type", questionType || "oral")
            .eq("topic", selectedTopic)
            .eq("level", level)
            .limit(50)

          // If no error, caching is available
          if (!cacheError && cachedQuestions) {
            useCaching = true
            console.log("[v0] Caching available, found", cachedQuestions.length, "cached questions")

            const { data: masteryRecords } = await supabase
              .from("user_question_mastery")
              .select("cached_question_id, mastered, used_hint, used_answer, times_correct, times_seen, last_seen_at")
              .eq("user_id", userId)

            if (cachedQuestions.length > 0) {
              const cooldownMinutes = 60
              const cooldownTime = new Date(Date.now() - cooldownMinutes * 60 * 1000)

              // Build sets of question IDs by category
              const recentlySeenIds = new Set<string>()
              const masteredQuestionIds = new Set<string>()
              const needsReviewQuestionIds = new Set<string>()

              // Process mastery records
              if (masteryRecords && Array.isArray(masteryRecords)) {
                for (const record of masteryRecords) {
                  if (!record.cached_question_id) continue

                  // Check if recently seen
                  if (record.last_seen_at) {
                    const lastSeen = new Date(record.last_seen_at)
                    if (lastSeen > cooldownTime) {
                      recentlySeenIds.add(record.cached_question_id)
                      continue
                    }
                  }

                  // Categorize questions
                  if (record.mastered) {
                    masteredQuestionIds.add(record.cached_question_id)
                  } else if (
                    record.used_hint ||
                    record.used_answer ||
                    (record.times_seen > 0 && record.times_correct === 0)
                  ) {
                    needsReviewQuestionIds.add(record.cached_question_id)
                  }
                }
              }

              // Filter out recently seen questions
              const availableQuestions = cachedQuestions.filter((q) => !recentlySeenIds.has(q.id))

              // Categorize available questions
              const reviewQuestions = availableQuestions.filter((q) => needsReviewQuestionIds.has(q.id))
              const masteredQuestions = availableQuestions.filter((q) => masteredQuestionIds.has(q.id))
              const newQuestions = availableQuestions.filter(
                (q) => !needsReviewQuestionIds.has(q.id) && !masteredQuestionIds.has(q.id),
              )

              console.log("[v0] Question pool:", {
                total: availableQuestions.length,
                new: newQuestions.length,
                review: reviewQuestions.length,
                mastered: masteredQuestions.length,
              })

              // Weighted selection: 55% new, 35% review, 10% mastered
              let selectedQuestion = null
              const randomValue = Math.random() * 100

              if (randomValue < 55 && newQuestions.length > 0) {
                selectedQuestion = newQuestions[Math.floor(Math.random() * newQuestions.length)]
              } else if (randomValue < 90 && reviewQuestions.length > 0) {
                selectedQuestion = reviewQuestions[Math.floor(Math.random() * reviewQuestions.length)]
              } else if (masteredQuestions.length > 0) {
                selectedQuestion = masteredQuestions[Math.floor(Math.random() * masteredQuestions.length)]
              }

              // Fallback selection
              if (!selectedQuestion && availableQuestions.length > 0) {
                if (reviewQuestions.length > 0) {
                  selectedQuestion = reviewQuestions[Math.floor(Math.random() * reviewQuestions.length)]
                } else if (newQuestions.length > 0) {
                  selectedQuestion = newQuestions[Math.floor(Math.random() * newQuestions.length)]
                } else if (masteredQuestions.length > 0) {
                  selectedQuestion = masteredQuestions[Math.floor(Math.random() * masteredQuestions.length)]
                }
              }

              // If we found a cached question, use it
              if (selectedQuestion) {
                console.log("[v0] Using cached question")
                // Update usage stats
                await supabase
                  .from("checkride_question_cache")
                  .update({
                    times_used: (selectedQuestion.times_used || 0) + 1,
                    last_used_at: new Date().toISOString(),
                  })
                  .eq("id", selectedQuestion.id)

                return Response.json({
                  question: selectedQuestion.question_text,
                  questionTopic: selectedQuestion.topic,
                  questionType: selectedQuestion.question_type,
                  cachedQuestionId: selectedQuestion.id,
                  correctAnswer: selectedQuestion.correct_answer,
                  explanation: selectedQuestion.explanation,
                  imageUrl: selectedQuestion.image_url,
                  imageCaption: selectedQuestion.image_caption,
                  // </CHANGE>
                })
              }
            }
          }
        } catch (error: any) {
          console.log("[v0] Caching error:", error.message)
          useCaching = false
        }
      } else {
        console.log("[v0] Anonymous user - skipping caching")
      }

      console.log("[v0] Generating new question with AI...")

      const getQuestionTypePrompt = () => {
        if (questionType === "scenario") {
          return `Create a realistic scenario-based question about: ${selectedTopic}

Use real-world situations like:
- Pre-flight planning with changing weather conditions
- En-route decision making (weather deterioration, mechanical issues)
- Emergency situations requiring immediate action
- Cross-country planning with complications
- Airport operations with challenging conditions

Provide enough context to make it realistic. Ask the question as a real DPE would.

IMPORTANT: Make this question UNIQUE and DIFFERENT from typical questions. Ensure variety in your question selection.`
        }

        if (level === "student-pilot" || level === "ppl") {
          return `Ask a practical, straightforward question specifically about: ${selectedTopic}

Use simple DPE phrasing like:
- "Tell me about..."
- "What would you do if..."
- "Walk me through..."
- "Why is [concept] important?"
- "How do you determine..."

Focus on PRACTICAL knowledge, not regulation recitation.

IMPORTANT: Make this question UNIQUE and DIFFERENT. Pick a specific aspect of ${selectedTopic}.`
        }

        if (level === "ifr") {
          return `Ask a practical IFR question specifically about: ${selectedTopic}

Use clear DPE phrasing focusing on procedures and practical application.

IMPORTANT: Make this question UNIQUE and DIFFERENT. Pick a specific aspect of ${selectedTopic}.`
        }

        return `Ask a professional-level question specifically about: ${selectedTopic}

Use proper DPE phrasing and focus on practical application.

IMPORTANT: Make this question UNIQUE and DIFFERENT. Pick a specific aspect of ${selectedTopic}.`
      }

      const questionTypePrompt = getQuestionTypePrompt()

      const prompt = `${systemPrompt}

${questionTypePrompt}

Generate ONE specific, realistic ${questionType || "oral"} question that a real DPE would ask during a ${level} checkride.

CRITICAL INSTRUCTIONS FOR VARIETY:
- This question MUST be about: ${selectedTopic}
- Make it UNIQUE and DIFFERENT from common questions
- Pick a specific, focused aspect of the topic
- Avoid generic or overly common questions
- Be creative with the scenario or angle

IMPORTANT:
- Ask only ONE question
- Make it realistic and practical
- Use proper aviation terminology
- Keep it focused and clear
- Match the level appropriately (${level})

After the question, provide:
CORRECT_ANSWER: [The correct answer]
EXPLANATION: [A thorough explanation]`

      try {
        const { text } = await generateText({
          model: groq("llama-3.3-70b-versatile"),
          messages: [
            { role: "system", content: prompt },
            { role: "user", content: "Generate the checkride question with answer and explanation." },
          ],
          maxTokens: 600,
          temperature: 0.98,
        })

        console.log("[v0] Generated question successfully")

        const questionMatch = text.match(/^(.+?)(?=CORRECT_ANSWER:|$)/s)
        const answerMatch = text.match(/CORRECT_ANSWER:\s*(.+?)(?=EXPLANATION:|$)/s)
        const explanationMatch = text.match(/EXPLANATION:\s*(.+?)$/s)

        const questionText = questionMatch ? questionMatch[1].trim() : text.trim()
        const correctAnswer = answerMatch ? answerMatch[1].trim() : "See explanation"
        const explanation = explanationMatch ? explanationMatch[1].trim() : "Review this topic in your study materials."

        if (useCaching && isAuthenticated) {
          try {
            const { data: newCachedQuestion } = await supabase
              .from("checkride_question_cache")
              .insert({
                question_text: questionText,
                correct_answer: correctAnswer,
                explanation: explanation,
                question_type: questionType || "oral",
                topic: selectedTopic,
                level: level,
                times_used: 1,
                last_used_at: new Date().toISOString(),
              })
              .select()
              .single()

            cachedQuestionId = newCachedQuestion?.id
            console.log("[v0] Cached new question")
          } catch (error) {
            console.log("[v0] Could not cache question, continuing anyway")
          }
        }

        return Response.json({
          question: questionText,
          questionTopic: selectedTopic,
          questionType: questionType || "oral",
          cachedQuestionId: cachedQuestionId,
          correctAnswer: correctAnswer,
          explanation: explanation,
          imageUrl: undefined,
          imageCaption: undefined,
          // </CHANGE>
        })
      } catch (error: any) {
        console.error("[v0] Error generating question:", error)
        // Handle rate limit errors
        if (error?.status === 429 || error?.message?.includes("rate_limit")) {
          return Response.json(
            {
              error: "AI service rate limit reached. Please try again in a few minutes.",
              rateLimitError: true,
            },
            { status: 429 },
          )
        }
        // Return a generic error
        return Response.json(
          {
            error: "Failed to generate question. Please try again.",
          },
          { status: 500 },
        )
      }
    }

    if (interactionType === "evaluate-answer" || action === "evaluate-answer") {
      if (!question || !answer) {
        return Response.json({ error: "Question and answer are required" }, { status: 400 })
      }

      const evaluationPrompt = `${systemPrompt}

You asked: "${question}"

Student answered: "${answer}"

${conversationHistory ? `Previous conversation:\n${conversationHistory}\n` : ""}

CRITICAL: FOCUS ON PROBLEM-SOLVING APPROACH!

EVALUATION GUIDELINES:

1. FIRST: Are they taking the RIGHT STEPS to solve this?
   - Do they understand the APPROACH to the problem?
   - Are they thinking through it SAFELY?
   - Are they considering the KEY FACTORS?
   - Is their REASONING sound, even if details are imperfect?

2. SECOND: Did they answer the complete question?
   - Does the question have multiple parts? Did they address ALL parts?
   - Are there key safety points that must be covered?

3. If they're taking GOOD STEPS and answered completely:
   - Give CHECKRIDE_READY or OUTSTANDING
   - Provide FEEDBACK: "Great! You correctly identified [what they did well]. Your approach to [problem-solving aspect] shows good understanding. [Any additional positive feedback]"
   - Be specific about what they got RIGHT

4. If they're taking GOOD STEPS but missed one part:
   - Ask ONE follow-up to get the missing part
   - "Good approach! You correctly identified [what they got right]. Now tell me about [missing part]"
   - Acknowledge their good problem-solving before asking for more

5. After follow-ups, ALWAYS provide feedback:
   - "Excellent! You showed good understanding of [topic]. You correctly [what they did well]. For future reference, remember to also consider [what could improve]."
   - Be specific about strengths AND areas for improvement
   - Keep it constructive and encouraging

6. If the approach is wrong or unsafe:
   - Ask ONE follow-up to guide them
   - Give them a chance to correct their thinking

RESPONSE FORMAT:

If complete and correct:
"COMPLETE_EVALUATION: CHECKRIDE_READY
Great! You correctly [specific thing they did well]. Your approach to [problem-solving aspect] shows solid understanding. [Any additional positive feedback]"

If complete and exceptional:
"COMPLETE_EVALUATION: OUTSTANDING
Excellent! You demonstrated outstanding understanding by [specific strengths]. Your problem-solving approach was [what made it exceptional]. [Positive feedback]"

If they need to complete the answer (but approach is good):
"FOLLOW_UP_NEEDED
QUESTION: [Your follow-up question - don't reveal answer]
HINT: [Helpful hint about what's still needed]"

If they need review after attempts:
"COMPLETE_EVALUATION: REVIEW_NEEDED
I can see you were thinking about [acknowledge their attempt]. Here's what you should know: [teach the complete answer]. Remember, the key is to [main takeaway]. You did well on [something positive], but make sure to also consider [area for improvement]."

REMEMBER:
- Focus on their PROBLEM-SOLVING APPROACH, not just specific details
- ALWAYS provide specific feedback on what they did well
- After follow-ups, explain what they got right AND what to improve
- Be encouraging and constructive
- When asking follow-ups, separate the QUESTION from the HINT using the format above

Make your evaluation now.`

      try {
        const { text } = await generateText({
          model: groq("llama-3.3-70b-versatile"), // More efficient model for evaluation
          messages: [
            { role: "system", content: evaluationPrompt },
            { role: "user", content: "Evaluate the student's answer and decide next steps." },
          ],
          maxTokens: 600,
          temperature: 0.7,
        })

        console.log("[API] Evaluation response:", text)

        const response = text.trim()

        if (response.includes("COMPLETE_EVALUATION: CHECKRIDE_READY")) {
          const feedback = response.replace("COMPLETE_EVALUATION: CHECKRIDE_READY", "").trim()
          return Response.json({
            needsFollowUp: false,
            isComplete: true,
            grade: "CHECKRIDE_READY",
            feedback: feedback || "Excellent! You've demonstrated checkride-level knowledge of this topic.",
          })
        } else if (response.includes("COMPLETE_EVALUATION: OUTSTANDING")) {
          const feedback = response.replace("COMPLETE_EVALUATION: OUTSTANDING", "").trim()
          return Response.json({
            needsFollowUp: false,
            isComplete: true,
            grade: "OUTSTANDING",
            feedback: feedback || "Outstanding! You've demonstrated exceptional understanding of this topic.",
          })
        } else if (response.includes("COMPLETE_EVALUATION: REVIEW_NEEDED")) {
          const feedback = response.replace("COMPLETE_EVALUATION: REVIEW_NEEDED", "").trim()
          return Response.json({
            needsFollowUp: false,
            isComplete: true,
            grade: "REVIEW_NEEDED",
            feedback: feedback || "Let's review this topic. Here's what you should know...",
          })
        } else if (response.includes("FOLLOW_UP_NEEDED")) {
          const content = response.replace("FOLLOW_UP_NEEDED", "").trim()

          const questionMatch = content.match(/QUESTION:\s*(.+?)(?=\nHINT:|$)/s)
          const hintMatch = content.match(/HINT:\s*(.+?)$/s)

          const followUpQuestion = questionMatch ? questionMatch[1].trim() : content.split("HINT:")[0].trim()
          const hint = hintMatch
            ? hintMatch[1].trim()
            : "Think about the key safety factors and proper procedures for this situation."

          console.log("[API] Extracted follow-up question:", followUpQuestion)
          console.log("[API] Extracted hint:", hint)

          return Response.json({
            needsFollowUp: true,
            isComplete: false,
            followUpQuestion: followUpQuestion || "Can you tell me more about that?",
            hint: hint,
          })
        } else {
          // Fallback: treat as needs follow-up
          return Response.json({
            needsFollowUp: true,
            isComplete: false,
            followUpQuestion: response,
            hint: "Think about the key safety factors and proper procedures for this situation.",
          })
        }
      } catch (error: any) {
        // Handle rate limit errors
        if (error?.status === 429 || error?.message?.includes("rate_limit")) {
          return Response.json(
            {
              error: "AI service rate limit reached. Please try again in a few minutes.",
              rateLimitError: true,
            },
            { status: 429 },
          )
        }
        throw error // Re-throw other errors
      }
    }

    if (action === "clarify-question") {
      const { originalQuestion, clarificationRequest } = body

      const clarificationPrompt = `${systemPrompt}

You asked: "${originalQuestion}"

Student asked for clarification: "${clarificationRequest}"

As a real DPE, provide helpful clarification without giving away the answer or showing grades yet.

CRITICAL INSTRUCTIONS:
1. DO NOT give a grade or evaluation yet - this is an ongoing conversation
2. DO NOT tell them if they're right or wrong yet
3. DO NOT reveal the answer
4. DO NOT move to a new topic - stay focused on the original question

YOUR APPROACH:
- Clarify terminology or concepts
- Rephrase the question if needed
- Give hints about what type of answer you're looking for
- Reference relevant regulations or publications
- Be supportive and encouraging
- NEVER give away the actual answer

Provide clarification that helps them understand what you're asking.`

      try {
        const { text } = await generateText({
          model: groq("llama-3.3-70b-versatile"), // More efficient model for clarification
          messages: [
            { role: "system", content: clarificationPrompt },
            { role: "user", content: "Provide clarification." },
          ],
          maxTokens: 300,
          temperature: 0.7,
        })

        return Response.json({ clarification: text.trim() })
      } catch (error: any) {
        // Handle rate limit errors
        if (error?.status === 429 || error?.message?.includes("rate_limit")) {
          return Response.json(
            {
              error: "AI service rate limit reached. Please try again in a few minutes.",
              rateLimitError: true,
            },
            { status: 429 },
          )
        }
        throw error // Re-throw other errors
      }
    }

    if (action === "save-question-result") {
      if (!userId) {
        return Response.json({ error: "User ID required" }, { status: 401 })
      }

      const { cachedQuestionId, isCorrect, usedHint, usedAnswer } = body

      if (!cachedQuestionId) {
        return Response.json({ success: true, warning: "No cached question ID provided" })
      }

      const adminSupabase = await createAdminClient()

      // Get existing mastery record
      const { data: existingMastery } = await adminSupabase
        .from("user_question_mastery")
        .select("*")
        .eq("user_id", userId)
        .eq("cached_question_id", cachedQuestionId)
        .maybeSingle()

      const timesSeen = (existingMastery?.times_seen || 0) + 1
      const timesCorrect = (existingMastery?.times_correct || 0) + (isCorrect ? 1 : 0)
      const hasUsedHint = existingMastery?.used_hint || usedHint
      const hasUsedAnswer = existingMastery?.used_answer || usedAnswer

      // Mark as mastered only if answered correctly without any help
      const isMastered = isCorrect && !hasUsedHint && !hasUsedAnswer

      const { error } = await adminSupabase.from("user_question_mastery").upsert(
        {
          user_id: userId,
          cached_question_id: cachedQuestionId,
          times_seen: timesSeen,
          times_correct: timesCorrect,
          used_hint: hasUsedHint,
          used_answer: hasUsedAnswer,
          mastered: isMastered,
          last_seen_at: new Date().toISOString(),
        },
        {
          onConflict: "user_id,cached_question_id",
        },
      )

      if (error) {
        console.error("[API] Error saving question result:", error)
        return Response.json({ success: true, warning: "Result not saved" })
      }

      return Response.json({ success: true, mastered: isMastered })
    }

    return Response.json({ error: "Invalid request" }, { status: 400 })
  } catch (error: any) {
    console.error("[API] Error in checkride-practice:", error)

    // Handle rate limit errors
    if (error?.status === 429 || error?.message?.includes("rate_limit")) {
      return Response.json(
        {
          error: "AI service rate limit reached. Please try again in a few minutes.",
          rateLimitError: true,
        },
        { status: 429 },
      )
    }

    return Response.json({ error: "Failed to process request" }, { status: 500 })
  }
}
