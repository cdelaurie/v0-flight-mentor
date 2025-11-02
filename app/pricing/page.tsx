"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Check, Crown, Sparkles, Plane, Star, Zap, Rocket } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function PricingPage() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly")
  const [loading, setLoading] = useState<string | null>(null)
  const { toast } = useToast()

  const plans = [
    {
      name: "Free",
      description: "Perfect for getting started with flight training",
      price: { monthly: 0, yearly: 0 },
      icon: Plane,
      color: "text-primary",
      bgColor: "bg-primary/10",
      features: ["Basic AI Flight Mentor", "5 questions per day", "Basic progress tracking", "Community access"],
      limitations: ["Limited daily questions", "No checkride practice", "No ATC communications", "Basic features only"],
      cta: "Get Started Free",
      popular: false,
      stripePrice: null,
    },
    {
      name: "Basic",
      description: "Great for new student pilots",
      price: { monthly: 8.99, yearly: 89.99 },
      icon: Crown,
      color: "text-attitude-orange",
      bgColor: "bg-attitude-orange/10",
      features: [
        "Unlimited AI Flight Mentor",
        "Limited checkride practice",
        "Progress analytics",
        "Priority support",
        "Email support",
      ],
      limitations: [],
      cta: "Start Learning",
      popular: false,
      stripePrice: {
        monthly: process.env.NEXT_PUBLIC_Basic_M || "price_basic_monthly",
        yearly: process.env.NEXT_PUBLIC_Basic_Y || "price_basic_yearly",
      },
    },
    {
      name: "Pro",
      description: "Ideal for serious student pilots",
      price: { monthly: 12.99, yearly: 129.99 },
      icon: Sparkles,
      color: "text-primary",
      bgColor: "bg-primary/10",
      features: [
        "Everything in Basic",
        "Unlimited checkride practice",
        "ATC communications training",
        "Priority support",
        "Performance insights",
        "Fast response time",
      ],
      limitations: [],
      cta: "Go Pro",
      popular: true,
      trial: "First month free",
      stripePrice: {
        monthly: process.env.NEXT_PUBLIC_Pro_M || "price_pro_monthly",
        yearly: process.env.NEXT_PUBLIC_Pro_Y || "price_pro_yearly",
      },
    },
    {
      name: "Elite",
      description: "Complete training solution for advanced pilots",
      price: { monthly: 19.99, yearly: 199.99 },
      icon: Rocket,
      color: "text-attitude-orange",
      bgColor: "bg-attitude-orange/10",
      features: [
        "Everything in Pro",
        "Advanced ATC scenarios",
        "Priority support",
        "White-glove support",
        "Priority feature requests",
        "Dedicated account manager",
      ],
      limitations: [],
      cta: "Go Elite",
      popular: false,
      stripePrice: {
        monthly: process.env.NEXT_PUBLIC_Elite_M || "price_elite_monthly",
        yearly: process.env.NEXT_PUBLIC_Elite_Y || "price_elite_yearly",
      },
    },
  ]

  const handleSubscribe = async (plan: (typeof plans)[0]) => {
    if (plan.name === "Free") {
      window.location.href = "/create-account"
      return
    }

    setLoading(plan.name)

    try {
      console.log("[v0] Starting checkout for plan:", plan.name)
      console.log("[v0] Price ID:", plan.stripePrice?.[billingCycle])

      const response = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          priceId: plan.stripePrice?.[billingCycle],
          planName: plan.name.toLowerCase(),
          billingCycle,
        }),
      })

      console.log("[v0] API response status:", response.status)
      const data = await response.json()
      console.log("[v0] API response data:", data)

      if (!response.ok) {
        if (data.setupInstructions) {
          toast({
            title: "Stripe Configuration Required",
            description: data.details,
            variant: "destructive",
            duration: 10000,
          })

          // Show detailed setup instructions in console for admin
          console.error("[v0] Stripe Setup Required:")
          console.error("[v0] 1.", data.setupInstructions.step1)
          console.error("[v0] 2.", data.setupInstructions.step2)
          console.error("[v0] 3.", data.setupInstructions.step3)
          console.error("[v0] 4.", data.setupInstructions.step4)
          console.error("[v0] Current Price ID:", plan.stripePrice?.[billingCycle])
        } else {
          toast({
            title: "Error",
            description: data.details || data.error || "Failed to start checkout",
            variant: "destructive",
          })
        }
        return
      }

      if (data.url) {
        console.log("[v0] Redirecting to checkout:", data.url)
        window.location.href = data.url
      } else {
        throw new Error("No checkout URL received")
      }
    } catch (error) {
      console.error("[v0] Error creating checkout session:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to start checkout process. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center space-y-6">
          <div className="flex items-center justify-center w-20 h-20 bg-gradient-to-br from-primary to-secondary rounded-2xl shadow-lg mx-auto">
            <Star className="w-10 h-10 text-white" />
          </div>
          <div className="space-y-4">
            <h1 className="text-5xl font-bold text-foreground">Choose Your Flight Path</h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Accelerate your aviation training with AI-powered mentorship, personalized practice sessions, and
              comprehensive checkride preparation.
            </p>
          </div>
        </div>

        {/* Billing Toggle */}
        <div className="flex items-center justify-center space-x-4 border-2 border-primary/30 rounded-full px-6 py-3 bg-white shadow-sm w-fit mx-auto">
          <span
            className={`text-sm font-medium ${billingCycle === "monthly" ? "text-foreground" : "text-muted-foreground"}`}
          >
            Monthly
          </span>
          <button
            onClick={() => setBillingCycle(billingCycle === "monthly" ? "yearly" : "monthly")}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors border-2 ${
              billingCycle === "yearly" ? "bg-primary border-primary" : "bg-muted border-primary/30"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-sm ${
                billingCycle === "yearly" ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
          <span
            className={`text-sm font-medium ${billingCycle === "yearly" ? "text-foreground" : "text-muted-foreground"}`}
          >
            Yearly
          </span>
          {billingCycle === "yearly" && (
            <Badge variant="secondary" className="ml-2">
              Save 17%
            </Badge>
          )}
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {plans.map((plan, index) => (
            <Card
              key={plan.name}
              className={`relative transition-all duration-300 hover:shadow-xl ${
                plan.popular ? "ring-2 ring-primary shadow-lg scale-105" : "hover:shadow-lg"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground px-4 py-1">Most Popular</Badge>
                </div>
              )}

              <CardHeader className="text-center space-y-4">
                <div className={`flex items-center justify-center w-16 h-16 ${plan.bgColor} rounded-xl mx-auto`}>
                  <plan.icon className={`w-8 h-8 ${plan.color}`} />
                </div>

                <div>
                  <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
                  <CardDescription className="mt-2">{plan.description}</CardDescription>
                </div>

                <div className="space-y-2">
                  {"trial" in plan && (
                    <Badge variant="secondary" className="mb-2">
                      {plan.trial}
                    </Badge>
                  )}
                  <div className="flex items-baseline justify-center space-x-1">
                    <span className="text-4xl font-bold text-foreground">${plan.price[billingCycle]}</span>
                    {plan.price[billingCycle] > 0 && (
                      <span className="text-muted-foreground">/{billingCycle === "monthly" ? "month" : "year"}</span>
                    )}
                  </div>
                  {billingCycle === "yearly" && plan.price.yearly > 0 && (
                    <p className="text-sm text-muted-foreground">
                      ${(plan.price.yearly / 12).toFixed(2)}/month billed annually
                    </p>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                <Button
                  onClick={() => handleSubscribe(plan)}
                  disabled={loading === plan.name}
                  className={`w-full h-12 text-base font-semibold ${
                    plan.name === "Free"
                      ? "bg-primary hover:bg-primary/90 text-white"
                      : plan.name === "Basic"
                        ? "bg-attitude-orange hover:bg-attitude-orange/90 text-white"
                        : plan.name === "Pro"
                          ? "bg-primary hover:bg-primary/90 text-white"
                          : "bg-attitude-orange hover:bg-attitude-orange/90 text-white"
                  }`}
                >
                  {loading === plan.name ? (
                    <>
                      <Zap className="w-4 h-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    plan.cta
                  )}
                </Button>

                <div className="space-y-3">
                  <h4 className="font-semibold text-sm text-foreground">What's included:</h4>
                  <ul className="space-y-2">
                    {plan.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-start space-x-3">
                        <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-muted-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Feature Comparison */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-3xl font-bold text-center mb-8">Feature Comparison</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-4 px-4 font-semibold">Features</th>
                  <th className="text-center py-4 px-4 font-semibold">Free</th>
                  <th className="text-center py-4 px-4 font-semibold">Basic</th>
                  <th className="text-center py-4 px-4 font-semibold">Pro</th>
                  <th className="text-center py-4 px-4 font-semibold">Elite</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                <tr>
                  <td className="py-4 px-4">AI Flight Mentor</td>
                  <td className="text-center py-4 px-4">5/day</td>
                  <td className="text-center py-4 px-4">Unlimited</td>
                  <td className="text-center py-4 px-4">Unlimited</td>
                  <td className="text-center py-4 px-4">Unlimited</td>
                </tr>
                <tr>
                  <td className="py-4 px-4">Checkride Practice</td>
                  <td className="text-center py-4 px-4">-</td>
                  <td className="text-center py-4 px-4">Limited</td>
                  <td className="text-center py-4 px-4">Unlimited</td>
                  <td className="text-center py-4 px-4">Unlimited</td>
                </tr>
                <tr>
                  <td className="py-4 px-4">Show Explanation (per day)</td>
                  <td className="text-center py-4 px-4">5</td>
                  <td className="text-center py-4 px-4">10</td>
                  <td className="text-center py-4 px-4">15</td>
                  <td className="text-center py-4 px-4">Unlimited</td>
                </tr>
                <tr>
                  <td className="py-4 px-4">Show Hint (per day)</td>
                  <td className="text-center py-4 px-4">5</td>
                  <td className="text-center py-4 px-4">10</td>
                  <td className="text-center py-4 px-4">15</td>
                  <td className="text-center py-4 px-4">Unlimited</td>
                </tr>
                <tr>
                  <td className="py-4 px-4">ATC Communications</td>
                  <td className="text-center py-4 px-4">-</td>
                  <td className="text-center py-4 px-4">-</td>
                  <td className="text-center py-4 px-4">
                    <Check className="w-4 h-4 text-primary mx-auto" />
                  </td>
                  <td className="text-center py-4 px-4">
                    <Check className="w-4 h-4 text-primary mx-auto" />
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-4">Priority Support</td>
                  <td className="text-center py-4 px-4">-</td>
                  <td className="text-center py-4 px-4">
                    <Check className="w-4 h-4 text-primary mx-auto" />
                  </td>
                  <td className="text-center py-4 px-4">
                    <Check className="w-4 h-4 text-primary mx-auto" />
                  </td>
                  <td className="text-center py-4 px-4">
                    <Check className="w-4 h-4 text-primary mx-auto" />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="text-center space-y-8">
          <h2 className="text-3xl font-bold">Frequently Asked Questions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            <div className="text-left space-y-2">
              <h3 className="font-semibold">Can I change plans anytime?</h3>
              <p className="text-sm text-muted-foreground">
                Yes, you can upgrade or downgrade your plan at any time from your profile page.
              </p>
            </div>
            <div className="text-left space-y-2">
              <h3 className="font-semibold">Is there a free trial?</h3>
              <p className="text-sm text-muted-foreground">
                Our Free plan gives you access to basic features. Pro plan includes the first month free!
              </p>
            </div>
            <div className="text-left space-y-2">
              <h3 className="font-semibold">What payment methods do you accept?</h3>
              <p className="text-sm text-muted-foreground">
                We accept all major credit cards and PayPal through our secure Stripe payment system.
              </p>
            </div>
            <div className="text-left space-y-2">
              <h3 className="font-semibold">Can I cancel anytime?</h3>
              <p className="text-sm text-muted-foreground">
                Yes, you can cancel your subscription at any time. Your access continues until the end of your billing
                period.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
