"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { User, Plane, CheckCircle } from "lucide-react"

export default function ProfilePage() {
  const [saving, setSaving] = useState(false)
  const [justSaved, setJustSaved] = useState<string | null>(null)
  const [saveMessage, setSaveMessage] = useState<string | null>(null)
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
  })

  useEffect(() => {
    const savedProfile = localStorage.getItem("flightmentor_profile")
    if (savedProfile) {
      try {
        const profileData = JSON.parse(savedProfile)
        setFormData(profileData)
      } catch (error) {
        console.error("Error loading saved profile:", error)
      }
    }
  }, [])

  const saveProfile = async (section = "profile") => {
    setSaving(true)

    try {
      // Save to localStorage
      localStorage.setItem("flightmentor_profile", JSON.stringify(formData))

      // Show success feedback
      setJustSaved(section)
      setSaveMessage("✅ Profile saved successfully!")

      // Clear success message after 3 seconds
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
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="personal">Personal Info</TabsTrigger>
            <TabsTrigger value="aviation">Aviation Details</TabsTrigger>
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
                    <Label htmlFor="aircraft_type">Primary Aircraft Type</Label>
                    <Input
                      id="aircraft_type"
                      value={formData.aircraft_type}
                      onChange={(e) => setFormData({ ...formData, aircraft_type: e.target.value })}
                      placeholder="e.g., Cessna 172, Piper Cherokee"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="home_airport">Home Airport</Label>
                  <Input
                    id="home_airport"
                    value={formData.home_airport}
                    onChange={(e) => setFormData({ ...formData, home_airport: e.target.value })}
                    placeholder="e.g., KORD, KLAX"
                  />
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
        </Tabs>
      </div>
    </div>
  )
}
