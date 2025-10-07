import { groq } from "@ai-sdk/groq"
import { generateText } from "ai"
import { createAdminClient } from "@/lib/supabase/server"

export const maxDuration = 30

type TrainingLevel = "student-pilot" | "ppl" | "ifr" | "csel" | "cmel" | "atp"
type CommunicationType = "ground" | "tower" | "approach" | "center" | "flight-service"

const communicationQuestions = {
  ground: [
    "How would you call ground control for taxi to the active runway for departure?",
    "How would you request taxi back to parking after landing?",
    "How would you call ground for taxi to the runup area?",
    "How would you request progressive taxi instructions at an unfamiliar airport?",
    "How would you respond to ground control giving you a taxi clearance with a runway crossing?",
  ],
  tower: [
    "How would you call tower when ready for takeoff?",
    "How would you make your initial call to tower for landing?",
    "How would you request to enter the traffic pattern?",
    "How would you communicate a go-around to tower?",
    "How would you report your position in the traffic pattern?",
  ],
  approach: [
    "What would be your first call to departure control after taking off on an IFR flight plan from a towered airport?",
    "How would you request vectors for a practice approach?",
    "How would you make initial contact with approach control for landing?",
    "How would you request flight following from approach control?",
    "How would you communicate a missed approach to approach control?",
  ],
  center: [
    "How would you request flight following from center?",
    "How would you request an altitude change from center?",
    "How would you request a route deviation for weather avoidance?",
    "How would you make initial contact with a new center controller after handoff?",
    "How would you cancel flight following with center?",
  ],
  "flight-service": [
    "How would you request a standard weather briefing from flight service?",
    "How would you file a VFR flight plan with flight service?",
    "How would you give a pilot report (PIREP) to flight service?",
    "How would you close a VFR flight plan with flight service?",
    "How would you request NOTAM information from flight service?",
  ],
}

const levelComplexity = {
  "student-pilot":
    "Focus on basic pattern work and ground operations. Use simple, clear phraseology. Include basic taxi instructions and pattern communications.",
  ppl: "Include standard VFR communications, flight following requests, and controlled airspace operations. Use proper four W's format.",
  ifr: "Focus on IFR clearances, approach procedures, and complex airspace communications. Include CRAFT clearance components.",
  csel: "Include commercial operations, complex airspace, and professional communication standards. Advanced phraseology expected.",
  cmel: "Add multi-engine specific communications and advanced commercial operations with precise phraseology.",
  atp: "Include airline-level communications, complex procedures, and crew coordination with professional standards.",
}

const realisticExamples = {
  airports: ["KLNC", "KGSO", "KCLT", "KRDU", "KFAY", "KAVL"],
  aircraft: ["Cherokee 8121K", "Cessna 739SP", "Piper 4582R", "Archer 1234A", "Skyhawk 567BC"],
  runways: ["26", "31", "23", "08", "14", "36"],
  frequencies: ["121.9", "118.5", "119.3", "120.7", "122.95"],
}

const realWorldPhraseology = {
  ground: {
    examples: [
      'Pilot: "Palo Alto Ground, Citabria one-two-three-alpha-bravo, Hotel row, closed traffic, with November"',
      'Ground: "Citabria 123AB, Taxi Three-One via Juliet, Papa, Yankee, Yankee One, Zulu; Advise Ground when runup complete."',
      'Pilot: "Executive Ground. Skyhawk 518 Foxtrot Tango is at Executive Jet Center. Request taxi for VFR departure to the southeast with information Uniform."',
      'Ground: "November 518 Foxtrot Tango. Executive Ground. Thank You. Runway 20. Taxi via Mike, Delta. Cross runway 12 on Mike."',
      'Pilot: "Runway 20 via Mike, Delta. Cross runway 12 on Mike, 518 Foxtrot Tango"',
    ],
    keyElements: [
      "Who you're calling (facility + position)",
      "Aircraft call sign",
      "Location on airport",
      "Request (taxi for departure/arrival)",
      "ATIS information letter",
      "Read back taxi clearance including runway crossings",
    ],
  },
  tower: {
    examples: [
      'Pilot: "Palo Alto Tower, Citabria 123AB, Holding short Yankee One, Ready for departure"',
      'Tower: "Citabria 3AB, cleared for takeoff runway Three One, left Dumbarton Departure, follow Cessna on upwind"',
      'Pilot: "Cleared for takeoff runway Three One, left Dumbarton Departure, following Cessna, Citabria 3AB"',
      'Pilot: "Palo Alto Tower, Citabria 123AB, Over SLAC @ 2500, inbound with Bravo"',
      'Tower: "Citabria 123AB, Palo Alto Tower, make left traffic runway Three One, traffic departing Palo Alto to the south climbing through 2000\'"',
    ],
    keyElements: [
      "Facility name + Tower",
      "Full aircraft call sign",
      "Position (holding short, pattern position, distance/direction)",
      "Request or intentions",
      "Read back all runway assignments and clearances",
      "Acknowledge traffic calls",
    ],
  },
  approach: {
    examples: [
      'Pilot: "Fort Worth Center, Cessna 12345, level flight level 100" (after handoff)',
      'Pilot: "Cherokee 8121K, Greensboro Approach, squawk 2150 and ident"',
      'Approach: "Cherokee 21K, radar contact, fly heading 110, descend and maintain 4,500, maintain VFR"',
      'Pilot: "Chico Tower, Skyhawk 518FT is 10 miles southeast descending through 5,000 inbound to land with information Foxtrot"',
      'Approach: "Cherokee 21K, radar contact, cleared to enter Class Bravo airspace, fly heading 020, descend and maintain 3,000, maintain VFR"',
    ],
    keyElements: [
      "Facility name + position (Approach/Departure/Center)",
      "Aircraft call sign",
      "Current altitude/position",
      "Request or compliance with instructions",
      "Read back all altitude and heading assignments",
      "Acknowledge radar contact",
    ],
  },
  center: {
    examples: [
      'Pilot: "Fort Worth Center, Cessna 12345, request flight following"',
      'Center: "Cessna 12345, Fort Worth Center, squawk 4521 and ident"',
      'Pilot: "Fort Worth Center, Cessna 12345, request altitude change to 6,500"',
      'Pilot: "Fort Worth Center, Cessna 12345, request deviation left of course for weather"',
      'Pilot: "Fort Worth Center, Cessna 12345, cancel flight following"',
    ],
    keyElements: [
      "Center facility name",
      "Full aircraft call sign",
      "Current position/altitude when appropriate",
      "Specific request",
      "Read back transponder codes",
      "Acknowledge frequency changes",
    ],
  },
  "flight-service": {
    examples: [
      'Pilot: "Leesburg Radio, Cessna 12345, request standard weather briefing"',
      'Pilot: "Leesburg Radio, Cessna 12345, request to file VFR flight plan"',
      'Pilot: "Leesburg Radio, Cessna 12345, pilot report"',
      'Pilot: "Leesburg Radio, Cessna 12345, close VFR flight plan"',
      'FSS: "Cessna 12345, Leesburg Radio, go ahead with your pilot report"',
    ],
    keyElements: [
      "FSS facility name + Radio",
      "Aircraft call sign",
      "Specific request type",
      "Provide required information clearly",
      "Acknowledge instructions",
    ],
  },
}

const gradingCriteria = {
  excellent: {
    description: "Perfect phraseology following FAA AIM standards",
    requirements: [
      "All four W's included (Who calling, Who you are, Where you are, What you want)",
      "Proper facility name and position",
      "Correct call sign usage",
      "Appropriate read-backs",
      "Professional tone and sequence",
    ],
  },
  good: {
    description: "Good phraseology with minor omissions",
    requirements: [
      "Most elements correct",
      "Minor missing information",
      "Generally follows proper sequence",
      "Understandable and safe",
    ],
  },
  needsImprovement: {
    description: "Basic communication but missing key elements",
    requirements: [
      "Missing one or more W's",
      "Unclear or incomplete information",
      "Poor sequence or unprofessional tone",
      "Safety concerns",
    ],
  },
  poor: {
    description: "Inadequate communication",
    requirements: ["Multiple missing elements", "Unclear or confusing", "Safety issues", "Non-standard phraseology"],
  },
}

export async function POST(req: Request) {
  try {
    const {
      level,
      communicationType,
      action,
      userResponse,
      question,
      userId,
    }: {
      level: TrainingLevel
      communicationType: CommunicationType
      action: "generate-question" | "evaluate-response" | "get-usage"
      userResponse?: string
      question?: string
      userId?: string
    } = await req.json()

    if (!level || !communicationType) {
      return Response.json({ error: "Level and communication type are required" }, { status: 400 })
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

      const atcLimits = {
        free: 0,
        basic: 0,
        pro: 999999,
        elite: 999999,
      }

      const dailyLimit = atcLimits[subscriptionTier as keyof typeof atcLimits] || 0

      const today = new Date().toISOString().split("T")[0]
      const { data: usage } = await adminSupabase
        .from("atc_usage")
        .select("*")
        .eq("user_id", userId)
        .eq("usage_date", today)
        .maybeSingle()

      return Response.json({
        questionsAsked: usage?.questions_asked || 0,
        dailyLimit,
        subscriptionTier,
      })
    }

    if (action === "generate-question") {
      if (userId) {
        const adminSupabase = await createAdminClient()

        await adminSupabase.from("profiles").upsert(
          {
            id: userId,
            subscription_tier: "free",
          },
          {
            onConflict: "id",
            ignoreDuplicates: true,
          },
        )

        const { data: profile } = await adminSupabase
          .from("profiles")
          .select("subscription_tier")
          .eq("id", userId)
          .maybeSingle()

        const subscriptionTier = profile?.subscription_tier || "free"

        const atcLimits = {
          free: 0,
          basic: 0,
          pro: 999999,
          elite: 999999,
        }

        const dailyLimit = atcLimits[subscriptionTier as keyof typeof atcLimits] || 0

        const today = new Date().toISOString().split("T")[0]
        const { data: usage } = await adminSupabase
          .from("atc_usage")
          .select("*")
          .eq("user_id", userId)
          .eq("usage_date", today)
          .maybeSingle()

        const questionsAsked = usage?.questions_asked || 0

        if (subscriptionTier === "free" || subscriptionTier === "basic") {
          return Response.json(
            {
              error: "ATC Communications requires Pro or Elite subscription",
              subscriptionTier,
              upgradeRequired: true,
            },
            { status: 403 },
          )
        }

        if (questionsAsked >= dailyLimit) {
          return Response.json(
            {
              error: "Daily ATC question limit reached",
              questionsAsked,
              dailyLimit,
              subscriptionTier,
              upgradeRequired: true,
            },
            { status: 429 },
          )
        }

        if (usage) {
          await adminSupabase
            .from("atc_usage")
            .update({ questions_asked: questionsAsked + 1, updated_at: new Date().toISOString() })
            .eq("id", usage.id)
        } else {
          await adminSupabase.from("atc_usage").insert({
            user_id: userId,
            usage_date: today,
            questions_asked: 1,
          })
        }
      }

      const questions = communicationQuestions[communicationType]
      const randomQuestion = questions[Math.floor(Math.random() * questions.length)]
      const complexity = levelComplexity[level]

      const airport = realisticExamples.airports[Math.floor(Math.random() * realisticExamples.airports.length)]
      const aircraft = realisticExamples.aircraft[Math.floor(Math.random() * realisticExamples.aircraft.length)]
      const runway = realisticExamples.runways[Math.floor(Math.random() * realisticExamples.runways.length)]

      const { text } = await generateText({
        model: groq("llama-3.1-8b-instant"),
        messages: [
          {
            role: "system",
            content: `You are an ATC communications instructor asking direct questions about proper radio phraseology.

Level: ${level}
Complexity: ${complexity}

Use these realistic elements in your question setup:
- Airport: ${airport}
- Aircraft callsign: ${aircraft} 
- Runway: ${runway}

IMPORTANT RULES:
1. Ask direct "how would you..." questions that test proper phraseology
2. Provide brief context if needed (location, situation)
3. Focus on what the student should SAY, not complex scenarios
4. Reference FAA AIM Chapter 4 standards
5. Keep questions practical and realistic

Format your response as a clear question with minimal setup context.`,
          },
          {
            role: "user",
            content: `Create a direct question for ${communicationType} communications: ${randomQuestion}`,
          },
        ],
        maxTokens: 200,
        temperature: 0.7,
      })

      return Response.json({ question: text })
    }

    if (action === "evaluate-response") {
      if (!userResponse || !question) {
        return Response.json({ error: "User response and question are required for evaluation" }, { status: 400 })
      }

      const complexity = levelComplexity[level]
      const phraseologyExamples = realWorldPhraseology[communicationType]

      const { text } = await generateText({
        model: groq("llama-3.1-8b-instant"),
        messages: [
          {
            role: "system",
            content: `You are an experienced ATC communications instructor grading student radio communications based on real-world FAA AIM standards and actual phraseology used in aviation.

Level: ${level}
Complexity: ${complexity}
Communication Type: ${communicationType}

REAL-WORLD EXAMPLES FOR ${communicationType.toUpperCase()}:
${phraseologyExamples.examples.join("\n")}

KEY ELEMENTS TO EVALUATE:
${phraseologyExamples.keyElements.map((element) => `• ${element}`).join("\n")}

GRADING CRITERIA:
• EXCELLENT: ${gradingCriteria.excellent.requirements.join(", ")}
• GOOD: ${gradingCriteria.good.requirements.join(", ")}
• NEEDS IMPROVEMENT: ${gradingCriteria.needsImprovement.requirements.join(", ")}
• POOR: ${gradingCriteria.poor.requirements.join(", ")}

GRADING INSTRUCTIONS:
1. Compare student response to real-world examples above
2. Check for the Four W's: Who calling, Who you are, Where you are, What you want
3. Verify proper facility name, call sign usage, and read-backs
4. Be realistic - accept variations that are still correct and safe
5. Only mark down for actual errors or safety issues
6. Give credit for proper phraseology even if slightly different from examples

Provide feedback in this format:
**Grade:** [Excellent/Good/Needs Improvement/Poor]
**What you did well:** [Specific positive feedback]
**Suggestions for improvement:** [Only if needed - provide actual correct phraseology examples]

Be encouraging and realistic. Many variations of correct phraseology exist.`,
          },
          {
            role: "user",
            content: `Question: ${question}

Student's Response: "${userResponse}"

Grade this response based on real-world ATC standards and provide constructive feedback.`,
          },
        ],
        maxTokens: 500,
        temperature: 0.4,
      })

      return Response.json({ feedback: text })
    }

    return Response.json({ error: "Invalid action" }, { status: 400 })
  } catch (error) {
    console.error("Error in ATC communications API:", error)
    return Response.json({ error: "Failed to process request" }, { status: 500 })
  }
}
