import { type NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/server"

const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY)
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET

function getPlanFromPriceId(priceId: string): string {
  console.log("[v0] Getting plan from price ID:", priceId)
  const priceMap: Record<string, string> = {
    [process.env.NEXT_PUBLIC_Basic_M || ""]: "basic",
    [process.env.NEXT_PUBLIC_Basic_Y || ""]: "basic",
    [process.env.NEXT_PUBLIC_Pro_M || ""]: "pro",
    [process.env.NEXT_PUBLIC_Pro_Y || ""]: "pro",
    [process.env.NEXT_PUBLIC_Elite_M || ""]: "elite",
    [process.env.NEXT_PUBLIC_Elite_Y || ""]: "elite",
  }

  console.log("[v0] Price map:", priceMap)
  const plan = priceMap[priceId] || "free"
  console.log("[v0] Mapped to plan:", plan)
  return plan
}

export async function POST(request: NextRequest) {
  console.log("[v0] ========== WEBHOOK RECEIVED ==========")
  const body = await request.text()
  const sig = request.headers.get("stripe-signature")

  if (!sig) {
    console.error("[v0] No stripe-signature header found")
    return NextResponse.json({ error: "No signature" }, { status: 400 })
  }

  if (!endpointSecret) {
    console.error("[v0] STRIPE_WEBHOOK_SECRET not configured")
    return NextResponse.json({ error: "Webhook secret not configured" }, { status: 500 })
  }

  let event

  try {
    event = stripe.webhooks.constructEvent(body, sig, endpointSecret)
    console.log("[v0] ✓ Webhook signature verified")
    console.log("[v0] Event type:", event.type)
    console.log("[v0] Event ID:", event.id)
  } catch (err: any) {
    console.error("[v0] ✗ Webhook signature verification failed:", err.message)
    return NextResponse.json({ error: "Webhook signature verification failed" }, { status: 400 })
  }

  const supabase = await createAdminClient()

  try {
    switch (event.type) {
      case "checkout.session.completed":
        const session = event.data.object
        console.log("[v0] === CHECKOUT SESSION COMPLETED ===")
        console.log("[v0] Session ID:", session.id)
        console.log("[v0] Customer email:", session.customer_email)
        console.log("[v0] Metadata:", session.metadata)

        const { userId, planName } = session.metadata || {}

        if (!userId) {
          console.error("[v0] ✗ No userId in session metadata")
          console.log("[v0] Full session object:", JSON.stringify(session, null, 2))
          break
        }

        let tier = "free"
        if (planName) {
          tier = planName.toLowerCase()
          console.log("[v0] Plan name from metadata:", planName, "→", tier)
        }

        console.log("[v0] Updating user subscription in database...")
        console.log("[v0] User ID:", userId)
        console.log("[v0] New tier:", tier)

        const { data: updateData, error: updateError } = await supabase
          .from("profiles")
          .update({
            subscription_tier: tier,
            updated_at: new Date().toISOString(),
          })
          .eq("id", userId)
          .select()

        if (updateError) {
          console.error("[v0] ✗ Error updating user subscription:", updateError)
          console.error("[v0] Error details:", JSON.stringify(updateError, null, 2))
        } else {
          console.log("[v0] ✓ Successfully updated user", userId, "to", tier, "plan")
          console.log("[v0] Updated data:", updateData)
        }
        break

      case "customer.subscription.updated":
        const subscription = event.data.object
        const customerId = subscription.customer
        console.log("[v0] === SUBSCRIPTION UPDATED ===")
        console.log("[v0] Subscription ID:", subscription.id)
        console.log("[v0] Status:", subscription.status)
        console.log("[v0] Customer ID:", customerId)

        const customer = await stripe.customers.retrieve(customerId)
        console.log("[v0] Customer email:", customer.email)

        if (!customer.email) {
          console.error("[v0] ✗ No email found for customer")
          break
        }

        // Find user by email
        const { data: profiles, error: profileError } = await supabase
          .from("profiles")
          .select("id, email, subscription_tier")
          .eq("email", customer.email)
          .single()

        if (profileError || !profiles) {
          console.error("[v0] ✗ Error finding user profile:", profileError)
          break
        }

        console.log("[v0] Found user:", profiles.id, "current tier:", profiles.subscription_tier)

        let newTier = "free"
        if (subscription.status === "active" || subscription.status === "trialing") {
          const priceId = subscription.items.data[0]?.price?.id
          console.log("[v0] Active subscription price ID:", priceId)
          newTier = getPlanFromPriceId(priceId)
        } else {
          console.log("[v0] Subscription not active, status:", subscription.status)
        }

        console.log("[v0] Updating subscription tier from", profiles.subscription_tier, "to", newTier)

        const { data: tierUpdateData, error: tierUpdateError } = await supabase
          .from("profiles")
          .update({
            subscription_tier: newTier,
            updated_at: new Date().toISOString(),
          })
          .eq("id", profiles.id)
          .select()

        if (tierUpdateError) {
          console.error("[v0] ✗ Error updating subscription tier:", tierUpdateError)
        } else {
          console.log("[v0] ✓ Successfully updated user", profiles.id, "to", newTier)
          console.log("[v0] Updated data:", tierUpdateData)
        }
        break

      case "customer.subscription.deleted":
        const deletedSubscription = event.data.object
        const deletedCustomerId = deletedSubscription.customer
        console.log("[v0] === SUBSCRIPTION DELETED ===")
        console.log("[v0] Subscription ID:", deletedSubscription.id)
        console.log("[v0] Customer ID:", deletedCustomerId)

        // Get customer details from Stripe
        const deletedCustomer = await stripe.customers.retrieve(deletedCustomerId)
        console.log("[v0] Customer email:", deletedCustomer.email)

        if (!deletedCustomer.email) {
          console.error("[v0] ✗ No email found for deleted customer")
          break
        }

        // Find user by email and downgrade to free
        const { data: deletedProfiles, error: deletedProfileError } = await supabase
          .from("profiles")
          .select("id, email, subscription_tier")
          .eq("email", deletedCustomer.email)
          .single()

        if (!deletedProfileError && deletedProfiles) {
          console.log("[v0] Found user:", deletedProfiles.id, "current tier:", deletedProfiles.subscription_tier)

          const { data: downgradeData, error: downgradeError } = await supabase
            .from("profiles")
            .update({
              subscription_tier: "free",
              updated_at: new Date().toISOString(),
            })
            .eq("id", deletedProfiles.id)
            .select()

          if (downgradeError) {
            console.error("[v0] ✗ Error downgrading user:", downgradeError)
          } else {
            console.log("[v0] ✓ Successfully downgraded user", deletedProfiles.id, "to free")
            console.log("[v0] Updated data:", downgradeData)
          }
        } else {
          console.error("[v0] ✗ Could not find user to downgrade:", deletedProfileError)
        }
        break

      default:
        console.log("[v0] Unhandled event type:", event.type)
    }

    console.log("[v0] ========== WEBHOOK PROCESSED ==========")
    return NextResponse.json({ received: true })
  } catch (error) {
    console.error("[v0] ✗ Error processing webhook:", error)
    console.error("[v0] Error stack:", error instanceof Error ? error.stack : "No stack trace")
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
}
