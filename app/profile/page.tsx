"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { User, Plane, CheckCircle, Crown, Sparkles, CreditCard, ExternalLink, Rocket } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { createClient } from "@/lib/supabase/client"
import { Combobox } from "@/components/ui/combobox"

export default function ProfilePage() {
  const [saving, setSaving] = useState(false)
  const [justSaved, setJustSaved] = useState<string | null>(null)
  const [saveMessage, setSaveMessage] = useState<string | null>(null)
  const [subscriptionTier, setSubscriptionTier] = useState<string>("free")
  const [loading, setLoading] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [authChecking, setAuthChecking] = useState(true)
  const { toast } = useToast()

  const [aircraft, setAircraft] = useState<Array<{ id: string; make_model: string; aircraft_type: string }>>([])
  const [airports, setAirports] = useState<
    Array<{ id: string; icao_code: string; airport_name: string; city: string; state: string }>
  >([])

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    certificate_number: "",
    medical_expiration: "",
    medical_class: "",
    aircraft_type: "",
    home_airport: "",
    training_level: "",
  })

  useEffect(() => {
    checkAuthentication()
  }, [])

  const checkAuthentication = async () => {
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        setIsAuthenticated(true)
        await loadProfileFromDatabase()
        await loadSubscriptionTier()
        await loadAircraftAndAirports()
      } else {
        setIsAuthenticated(false)
        toast({
          title: "Authentication required",
          description: "Please sign in to access your profile.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("[v0] Error checking authentication:", error)
      setIsAuthenticated(false)
    } finally {
      setAuthChecking(false)
    }
  }

  const loadProfileFromDatabase = async () => {
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error("Query timeout")), 5000))

        const queryPromise = supabase
          .from("profiles")
          .select("first_name, last_name, email, phone, home_airport, training_level")
          .eq("id", user.id)
          .single()

        const { data: profile, error } = (await Promise.race([queryPromise, timeoutPromise])) as any

        if (error && error.code === "PGRST116") {
          console.log("[v0] Profile not found, creating...")
          const { error: createError } = await supabase.from("profiles").insert({
            id: user.id,
            email: user.email || "",
            first_name: "",
            last_name: "",
            subscription_tier: "free",
            training_level: "student",
          })

          if (createError) {
            console.error("[v0] Error creating profile:", createError)
          }
        } else if (profile) {
          setFormData((prev) => ({
            ...prev,
            first_name: profile.first_name || "",
            last_name: profile.last_name || "",
            email: profile.email || user.email || "",
            phone: profile.phone || "",
            home_airport: profile.home_airport || "",
            training_level: profile.training_level || "",
          }))
        }
      }
    } catch (error) {
      console.error("[v0] Error loading profile:", error)
    }
  }

  const loadAircraftAndAirports = async () => {
    try {
      const supabase = createClient()

      const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error("Query timeout")), 5000))

      const queriesPromise = Promise.all([
        supabase.from("aircraft").select("id, make_model, aircraft_type").order("make_model"),
        supabase.from("airports").select("id, icao_code, airport_name, city, state").order("icao_code"),
      ])

      const [aircraftRes, airportsRes] = (await Promise.race([queriesPromise, timeoutPromise])) as any

      if (aircraftRes?.data) setAircraft(aircraftRes.data)
      if (airportsRes?.data) setAirports(airportsRes.data)
    } catch (error) {
      console.error("[v0] Error loading aircraft/airports:", error)
      setAircraft([])
      setAirports([])
    }
  }

  const loadSubscriptionTier = async () => {
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error("Query timeout")), 5000))

        const queryPromise = supabase.from("profiles").select("subscription_tier").eq("id", user.id).single()

        const { data: profile } = (await Promise.race([queryPromise, timeoutPromise])) as any

        if (profile) {
          setSubscriptionTier(profile.subscription_tier || "free")
        } else {
          setSubscriptionTier("free")
        }
      }
    } catch (error) {
      console.error("[v0] Error loading subscription tier:", error)
      setSubscriptionTier("free")
    }
  }

  const saveProfile = async (section = "profile") => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication required",
        description: "Please sign in to save your profile.",
        variant: "destructive",
      })
      return
    }

    setSaving(true)

    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        throw new Error("Not authenticated")
      }

      const { error: profileError } = await supabase
        .from("profiles")
        .update({
          first_name: formData.first_name,
          last_name: formData.last_name,
          full_name: `${formData.first_name} ${formData.last_name}`.trim(),
          email: formData.email,
          phone: formData.phone,
          home_airport: formData.home_airport,
          training_level: formData.training_level,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id)

      if (profileError) throw profileError

      if (section === "aviation") {
        const { error: communityError } = await supabase
          .from("community_profiles")
          .update({
            home_airport: formData.home_airport,
            aircraft_flown: formData.aircraft_type,
            training_level: formData.training_level,
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", user.id)

        if (communityError && communityError.code !== "PGRST116") {
          console.error("[v0] Community profile update error:", communityError)
        }
      }

      setJustSaved(section)
      setSaveMessage("✅ Profile saved successfully!")

      setTimeout(() => {
        setJustSaved(null)
        setSaveMessage(null)
      }, 3000)
    } catch (error) {
      console.error("Error saving profile:", error)
      setSaveMessage("❌ Failed to save profile. Please try again.")
      setTimeout(() => setSaveMessage(null), 3000)
    } finally {
      setSaving(false)
    }
  }

  const handleManageBilling = async () => {
    setLoading(true)

    try {
      const response = await fetch("/api/create-portal-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      })

      const { url } = await response.json()

      if (url) {
        window.location.href = url
      } else {
        throw new Error("No portal URL received")
      }
    } catch (error) {
      console.error("Error creating portal session:", error)
      toast({
        title: "Error",
        description: "Failed to open billing portal. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const getSubscriptionDetails = () => {
    switch (subscriptionTier) {
      case "basic":
        return {
          name: "Basic",
          icon: Crown,
          color: "text-blue-600",
          bgColor: "bg-blue-50",
          features: [
            "Unlimited AI Flight Mentor",
            "Limited checkride practice",
            "Progress analytics",
            "Priority support",
            "Email support",
          ],
        }
      case "pro":
        return {
          name: "Pro",
          icon: Sparkles,
          color: "text-primary",
          bgColor: "bg-primary/10",
          features: [
            "Everything in Basic",
            "Unlimited checkride practice",
            "ATC communications training",
            "Priority support",
            "Performance insights",
          ],
        }
      case "elite":
        return {
          name: "Elite",
          icon: Rocket,
          color: "text-secondary",
          bgColor: "bg-secondary/10",
          features: ["Everything in Pro", "Advanced ATC scenarios", "White-glove support", "Dedicated account manager"],
        }
      default:
        return {
          name: "Free",
          icon: Plane,
          color: "text-muted-foreground",
          bgColor: "bg-muted/10",
          features: ["Basic AI Flight Mentor", "5 questions per day", "Community Support"],
        }
    }
  }

  const subscription = getSubscriptionDetails()

  const airportOptions = airports.map((airport) => ({
    value: airport.icao_code,
    label: `${airport.icao_code} - ${airport.airport_name} (${airport.city}, ${airport.state})`,
    searchTerms: `${airport.icao_code} ${airport.airport_name} ${airport.city} ${airport.state}`.toLowerCase(),
  }))

  const aircraftOptions = aircraft.map((plane) => ({
    value: plane.make_model,
    label: `${plane.make_model} (${plane.aircraft_type})`,
    searchTerms: `${plane.make_model} ${plane.aircraft_type}`.toLowerCase(),
  }))

  if (authChecking) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>Please sign in to access your profile.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => (window.location.href = "/")} className="w-full">
              Go to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-xl shadow-lg">
            <User className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Profile Settings</h1>
            <p className="text-muted-foreground">Manage your account information and aviation details</p>
          </div>
        </div>

        {saveMessage && (
          <div
            className={`p-4 rounded-lg text-center font-medium ${
              saveMessage.includes("✅")
                ? "bg-green-50 border border-green-200 text-green-700"
                : "bg-red-50 border border-red-200 text-red-700"
            }`}
          >
            {saveMessage}
          </div>
        )}

        <Tabs defaultValue="personal" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="personal">Personal Info</TabsTrigger>
            <TabsTrigger value="aviation">Aviation Details</TabsTrigger>
            <TabsTrigger value="subscription">Subscription</TabsTrigger>
          </TabsList>

          <TabsContent value="personal" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Personal Information
                  {justSaved === "personal" && (
                    <div className="flex items-center gap-1 text-green-600">
                      <CheckCircle className="w-4 h-4" />
                      <span className="text-sm font-medium">Saved!</span>
                    </div>
                  )}
                </CardTitle>
                <CardDescription>Update your basic profile information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="first_name">First Name</Label>
                    <Input
                      id="first_name"
                      value={formData.first_name}
                      onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                      placeholder="Enter your first name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="last_name">Last Name</Label>
                    <Input
                      id="last_name"
                      value={formData.last_name}
                      onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                      placeholder="Enter your last name"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="Enter your email address"
                  />
                  <p className="text-xs text-muted-foreground">
                    Changing your email will require verification. You'll receive a confirmation email.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="(555) 123-4567"
                  />
                </div>

                <div className="flex justify-end">
                  <Button
                    onClick={() => saveProfile("personal")}
                    disabled={saving}
                    className="transition-all duration-300"
                  >
                    {saving ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Saving...
                      </div>
                    ) : (
                      "Save Changes"
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="aviation" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plane className="w-5 h-5" />
                  Aviation Details
                  {justSaved === "aviation" && (
                    <div className="flex items-center gap-1 text-green-600">
                      <CheckCircle className="w-4 h-4" />
                      <span className="text-sm font-medium">Saved!</span>
                    </div>
                  )}
                </CardTitle>
                <CardDescription>Optional aviation-specific information for personalized training</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="certificate_number">Certificate Number</Label>
                    <Input
                      id="certificate_number"
                      value={formData.certificate_number}
                      onChange={(e) => setFormData({ ...formData, certificate_number: e.target.value })}
                      placeholder="e.g., 123456789"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="medical_class">Medical Class</Label>
                    <Select
                      value={formData.medical_class}
                      onValueChange={(value) => setFormData({ ...formData, medical_class: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select medical class" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="class1">Class 1 Medical</SelectItem>
                        <SelectItem value="class2">Class 2 Medical</SelectItem>
                        <SelectItem value="class3">Class 3 Medical</SelectItem>
                        <SelectItem value="basicmed">BasicMed</SelectItem>
                        <SelectItem value="sport">Sport Pilot (Driver's License)</SelectItem>
                        <SelectItem value="none">No Medical Required</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="medical_expiration">Medical Expiration</Label>
                    <Input
                      id="medical_expiration"
                      type="date"
                      value={formData.medical_expiration}
                      onChange={(e) => setFormData({ ...formData, medical_expiration: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="training_level">Training Level</Label>
                    <Select
                      value={formData.training_level}
                      onValueChange={(value) => setFormData({ ...formData, training_level: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select training level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="student">Student Pilot</SelectItem>
                        <SelectItem value="private">Private Pilot</SelectItem>
                        <SelectItem value="instrument">Instrument Rating</SelectItem>
                        <SelectItem value="commercial">Commercial Pilot</SelectItem>
                        <SelectItem value="cfi">Certified Flight Instructor</SelectItem>
                        <SelectItem value="atp">Airline Transport Pilot</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="aircraft_type">Primary Aircraft Type</Label>
                    <Combobox
                      options={aircraftOptions}
                      value={formData.aircraft_type}
                      onValueChange={(value) => setFormData({ ...formData, aircraft_type: value })}
                      placeholder="Select aircraft"
                      searchPlaceholder="Search aircraft (e.g., Cessna, 172)..."
                      emptyText="No aircraft found."
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="home_airport">Home Airport</Label>
                    <Combobox
                      options={airportOptions}
                      value={formData.home_airport}
                      onValueChange={(value) => setFormData({ ...formData, home_airport: value })}
                      placeholder="Select airport"
                      searchPlaceholder="Search airports (e.g., PHX, Phoenix)..."
                      emptyText="No airports found."
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button
                    onClick={() => saveProfile("aviation")}
                    disabled={saving}
                    className="transition-all duration-300"
                  >
                    {saving ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Saving...
                      </div>
                    ) : (
                      "Save Aviation Details"
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="subscription" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5" />
                  Subscription Management
                </CardTitle>
                <CardDescription>Manage your FlightMentor subscription and billing</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Current Plan</h3>
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className={`flex items-center justify-center w-12 h-12 ${subscription.bgColor} rounded-lg`}>
                        <subscription.icon className={`w-6 h-6 ${subscription.color}`} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-lg">{subscription.name}</h4>
                          <Badge variant={subscriptionTier === "free" ? "secondary" : "default"}>
                            {subscription.name}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {subscriptionTier === "free"
                            ? "Free forever with basic features"
                            : "Premium features unlocked"}
                        </p>
                      </div>
                    </div>
                    {subscriptionTier !== "free" && (
                      <Button
                        variant="outline"
                        onClick={handleManageBilling}
                        disabled={loading}
                        className="flex items-center gap-2 bg-transparent"
                      >
                        {loading ? (
                          <>
                            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                            Loading...
                          </>
                        ) : (
                          <>
                            <ExternalLink className="w-4 h-4" />
                            Manage Billing
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Plan Features</h3>
                  <div className="grid gap-2">
                    {subscription.features.map((feature, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-primary" />
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {subscriptionTier === "free" && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Upgrade Your Plan</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Card className="border-blue-200">
                        <CardHeader className="pb-3">
                          <CardTitle className="flex items-center gap-2 text-lg">
                            <Crown className="w-5 h-5 text-blue-600" />
                            Basic
                          </CardTitle>
                          <CardDescription>Great for new student pilots</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="text-2xl font-bold">
                            $8.99<span className="text-sm font-normal text-muted-foreground">/month</span>
                          </div>
                          <Button
                            className="w-full bg-blue-600 hover:bg-blue-700"
                            onClick={() => (window.location.href = "/pricing")}
                          >
                            Upgrade to Basic
                          </Button>
                        </CardContent>
                      </Card>

                      <Card className="border-primary/20">
                        <CardHeader className="pb-3">
                          <CardTitle className="flex items-center gap-2 text-lg">
                            <Sparkles className="w-5 h-5 text-primary" />
                            Pro
                          </CardTitle>
                          <CardDescription>Ideal for serious student pilots</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="text-2xl font-bold">
                            $12.99<span className="text-sm font-normal text-muted-foreground">/month</span>
                          </div>
                          <Button className="w-full" onClick={() => (window.location.href = "/pricing")}>
                            Upgrade to Pro
                          </Button>
                        </CardContent>
                      </Card>

                      <Card className="border-secondary/20">
                        <CardHeader className="pb-3">
                          <CardTitle className="flex items-center gap-2 text-lg">
                            <Rocket className="w-5 h-5 text-secondary" />
                            Elite
                          </CardTitle>
                          <CardDescription>Complete training solution</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="text-2xl font-bold">
                            $19.99<span className="text-sm font-normal text-muted-foreground">/month</span>
                          </div>
                          <Button
                            className="w-full bg-secondary hover:bg-secondary/90"
                            onClick={() => (window.location.href = "/pricing")}
                          >
                            Upgrade to Elite
                          </Button>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                )}

                {subscriptionTier !== "free" && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Billing Management</h3>
                    <p className="text-sm text-muted-foreground">Use the "Manage Billing" button above to:</p>
                    <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                      <li>• Update payment methods</li>
                      <li>• View billing history</li>
                      <li>• Download invoices</li>
                      <li>• Change or cancel subscription</li>
                    </ul>
                    <div className="p-4 bg-muted/50 rounded-lg border">
                      <p className="text-sm text-muted-foreground">
                        <strong>Note:</strong> When you cancel your subscription through the Stripe billing portal, your
                        access will continue until the end of your current billing period. You won't be charged again.
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
