import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY)
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET

function getPlanFromPriceId(priceId: string): string {
  const priceMap: Record<string, string> = {
    [process.env.NEXT_PUBLIC_Basic_M || ""]: "basic",
    [process.env.NEXT_PUBLIC_Basic_Y || ""]: "basic",
    [process.env.NEXT_PUBLIC_Pro_M || ""]: "pro",
    [process.env.NEXT_PUBLIC_Pro_Y || ""]: "pro",
    [process.env.NEXT_PUBLIC_Elite_M || ""]: "elite",
    [process.env.NEXT_PUBLIC_Elite_Y || ""]: "elite",
  }

  return priceMap[priceId] || "free"
}

export async function POST(request: NextRequest) {
  console.log("[v0] Webhook received")
  const body = await request.text()
  const sig = request.headers.get("stripe-signature")

  let event

  try {
    event = stripe.webhooks.constructEvent(body, sig, endpointSecret)
    console.log("[v0] Webhook event type:", event.type)
  } catch (err: any) {
    console.error("[v0] Webhook signature verification failed:", err.message)
    return NextResponse.json({ error: "Webhook signature verification failed" }, { status: 400 })
  }

  const supabase = await createClient()

  try {
    switch (event.type) {
      case "checkout.session.completed":
        const session = event.data.object
        console.log("[v0] Checkout session completed:", {
          sessionId: session.id,
          metadata: session.metadata,
        })

        const { userId, planName } = session.metadata

        if (!userId) {
          console.error("[v0] No userId in session metadata")
          break
        }

        let tier = "free"
        if (planName) {
          const normalizedPlan = planName.toLowerCase()
          // Map plan names to tiers (Basic/Pro/Elite -> basic/pro/elite)
          tier = normalizedPlan
        }

        console.log("[v0] Updating user subscription:", { userId, tier })

        // Update user's subscription tier in the database
        const { error: updateError } = await supabase
          .from("profiles")
          .update({
            subscription_tier: tier,
            updated_at: new Date().toISOString(),
          })
          .eq("id", userId)

        if (updateError) {
          console.error("[v0] Error updating user subscription:", updateError)
        } else {
          console.log("[v0] Successfully updated user", userId, "to", tier, "plan")
        }
        break

      case "customer.subscription.updated":
        const subscription = event.data.object
        const customerId = subscription.customer
        console.log("[v0] Subscription updated:", {
          subscriptionId: subscription.id,
          status: subscription.status,
          customerId,
        })

        // Get customer details from Stripe
        const customer = await stripe.customers.retrieve(customerId)
        console.log("[v0] Customer email:", customer.email)

        // Find user by email
        const { data: profiles, error: profileError } = await supabase
          .from("profiles")
          .select("id")
          .eq("email", customer.email)
          .single()

        if (profileError || !profiles) {
          console.error("[v0] Error finding user profile:", profileError)
          break
        }

        let newTier = "free"
        if (subscription.status === "active" || subscription.status === "trialing") {
          const priceId = subscription.items.data[0]?.price?.id
          console.log("[v0] Active subscription price ID:", priceId)
          newTier = getPlanFromPriceId(priceId)
        }

        console.log("[v0] Updating subscription tier to:", newTier)

        const { error: tierUpdateError } = await supabase
          .from("profiles")
          .update({
            subscription_tier: newTier,
            updated_at: new Date().toISOString(),
          })
          .eq("id", profiles.id)

        if (tierUpdateError) {
          console.error("[v0] Error updating subscription tier:", tierUpdateError)
        } else {
          console.log("[v0] Successfully updated user", profiles.id, "to", newTier)
        }
        break

      case "customer.subscription.deleted":
        const deletedSubscription = event.data.object
        const deletedCustomerId = deletedSubscription.customer
        console.log("[v0] Subscription deleted:", {
          subscriptionId: deletedSubscription.id,
          customerId: deletedCustomerId,
        })

        // Get customer details from Stripe
        const deletedCustomer = await stripe.customers.retrieve(deletedCustomerId)

        // Find user by email and downgrade to free
        const { data: deletedProfiles, error: deletedProfileError } = await supabase
          .from("profiles")
          .select("id")
          .eq("email", deletedCustomer.email)
          .single()

        if (!deletedProfileError && deletedProfiles) {
          const { error: downgradeError } = await supabase
            .from("profiles")
            .update({
              subscription_tier: "free",
              updated_at: new Date().toISOString(),
            })
            .eq("id", deletedProfiles.id)

          if (downgradeError) {
            console.error("[v0] Error downgrading user:", downgradeError)
          } else {
            console.log("[v0] Successfully downgraded user", deletedProfiles.id, "to free")
          }
        }
        break

      default:
        console.log("[v0] Unhandled event type:", event.type)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error("[v0] Error processing webhook:", error)
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
}
