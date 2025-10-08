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

    let baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://flightmentor.app"

    // Add https:// if missing
    if (!baseUrl.startsWith("http://") && !baseUrl.startsWith("https://")) {
      baseUrl = `https://${baseUrl}`
    }

    console.log("[v0] Using base URL:", baseUrl)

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
      payment_method_options: {
        link: {
          enabled: false,
        },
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
      },
    }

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
