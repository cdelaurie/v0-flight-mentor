import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY)
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET

export async function POST(request: NextRequest) {
  const body = await request.text()
  const sig = request.headers.get("stripe-signature")

  let event

  try {
    event = stripe.webhooks.constructEvent(body, sig, endpointSecret)
  } catch (err: any) {
    console.error("Webhook signature verification failed:", err.message)
    return NextResponse.json({ error: "Webhook signature verification failed" }, { status: 400 })
  }

  const supabase = await createClient()

  try {
    switch (event.type) {
      case "checkout.session.completed":
        const session = event.data.object
        const { userId, planName } = session.metadata

        // Update user's subscription tier in the database
        const { error: updateError } = await supabase
          .from("profiles")
          .update({
            subscription_tier: planName.toLowerCase(),
            updated_at: new Date().toISOString(),
          })
          .eq("id", userId)

        if (updateError) {
          console.error("Error updating user subscription:", updateError)
        } else {
          console.log(`Successfully updated user ${userId} to ${planName} plan`)
        }
        break

      case "customer.subscription.updated":
        const subscription = event.data.object
        const customerId = subscription.customer

        // Get customer details from Stripe
        const customer = await stripe.customers.retrieve(customerId)

        // Find user by email
        const { data: profiles, error: profileError } = await supabase
          .from("profiles")
          .select("id")
          .eq("email", customer.email)
          .single()

        if (profileError || !profiles) {
          console.error("Error finding user profile:", profileError)
          break
        }

        // Update subscription status based on subscription status
        let newTier = "free"
        if (subscription.status === "active") {
          // Determine tier based on price
          const priceId = subscription.items.data[0]?.price?.id
          if (priceId?.includes("premium")) {
            newTier = "premium"
          } else if (priceId?.includes("pro")) {
            newTier = "pro"
          }
        }

        const { error: tierUpdateError } = await supabase
          .from("profiles")
          .update({
            subscription_tier: newTier,
            updated_at: new Date().toISOString(),
          })
          .eq("id", profiles.id)

        if (tierUpdateError) {
          console.error("Error updating subscription tier:", tierUpdateError)
        }
        break

      case "customer.subscription.deleted":
        const deletedSubscription = event.data.object
        const deletedCustomerId = deletedSubscription.customer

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
            console.error("Error downgrading user:", downgradeError)
          }
        }
        break

      default:
        console.log(`Unhandled event type ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error("Error processing webhook:", error)
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
}
