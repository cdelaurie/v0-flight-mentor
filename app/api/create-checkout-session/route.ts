import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY)

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] Starting checkout session creation")
    const { priceId, planName, billingCycle } = await request.json()
    console.log("[v0] Request data:", { priceId, planName, billingCycle })

    if (!process.env.STRIPE_SECRET_KEY) {
      console.error("[v0] Missing STRIPE_SECRET_KEY")
      return NextResponse.json(
        {
          error: "Stripe not configured",
          details: "STRIPE_SECRET_KEY environment variable is missing",
        },
        { status: 500 },
      )
    }

    if (!priceId) {
      console.error("[v0] Missing priceId")
      return NextResponse.json(
        {
          error: "Invalid request",
          details: "Price ID is required",
        },
        { status: 400 },
      )
    }

    try {
      await stripe.prices.retrieve(priceId)
      console.log("[v0] Price validated successfully:", priceId)
    } catch (priceError: any) {
      console.error("[v0] Invalid price ID:", priceError.message)
      return NextResponse.json(
        {
          error: "Invalid price",
          details: `The price ID "${priceId}" does not exist in your Stripe account. Please create the price in your Stripe Dashboard first.`,
          setupInstructions: {
            step1: "Go to https://dashboard.stripe.com/products",
            step2: "Create a new product for your subscription plan",
            step3: "Add a recurring price with the correct amount and interval",
            step4: "Copy the price ID (starts with 'price_') and update your pricing configuration",
          },
        },
        { status: 400 },
      )
    }

    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    console.log("[v0] Auth check:", { user: !!user, error: !!authError })

    const host = request.headers.get("host")
    const protocol = request.headers.get("x-forwarded-proto") || "https"

    // Use the actual request host if available, otherwise fall back to env var
    let baseUrl = host ? `${protocol}://${host}` : process.env.NEXT_PUBLIC_SITE_URL || "https://flightmentor.app"

    // Ensure we never use a Stripe key as the URL
    if (baseUrl.includes("pk_") || baseUrl.includes("sk_")) {
      console.error("[v0] ERROR: Stripe key detected in baseUrl, using fallback")
      baseUrl = "https://flightmentor.app"
    }

    console.log("[v0] Using base URL:", baseUrl)
    console.log("[v0] Request host:", host)
    console.log("[v0] Protocol:", protocol)

    const baseSessionConfig = {
      payment_method_types: ["card"],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: "subscription" as const,
      success_url: `${baseUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/pricing?canceled=true`,
      automatic_tax: {
        enabled: true,
      },
      metadata: {
        planName,
        billingCycle,
      },
      subscription_data: {
        metadata: {
          planName,
          billingCycle,
        },
        ...(planName.toLowerCase() === "pro" && {
          trial_period_days: 30,
        }),
      },
    }

    console.log("[v0] Success URL:", baseSessionConfig.success_url)
    console.log("[v0] Cancel URL:", baseSessionConfig.cancel_url)

    if (authError || !user) {
      console.log("[v0] User not authenticated, creating guest checkout")
      const session = await stripe.checkout.sessions.create(baseSessionConfig)
      console.log("[v0] Guest checkout session created:", !!session.url)
      return NextResponse.json({ url: session.url })
    }

    console.log("[v0] Creating authenticated user checkout for user:", user.id)
    const enhancedConfig = {
      ...baseSessionConfig,
      customer_email: user.email,
      metadata: {
        ...baseSessionConfig.metadata,
        userId: user.id,
      },
      subscription_data: {
        ...baseSessionConfig.subscription_data,
        metadata: {
          ...baseSessionConfig.subscription_data.metadata,
          userId: user.id,
        },
      },
    }

    const session = await stripe.checkout.sessions.create(enhancedConfig)
    console.log("[v0] Authenticated checkout session created:", session.id)
    return NextResponse.json({ url: session.url })
  } catch (error: any) {
    console.error("[v0] Error creating checkout session:", error)

    if (error.type === "StripeInvalidRequestError") {
      return NextResponse.json(
        {
          error: "Invalid Stripe request",
          details: error.message,
          code: error.code,
        },
        { status: 400 },
      )
    }

    return NextResponse.json(
      {
        error: "Failed to create checkout session",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
