"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { useToast } from "@/hooks/use-toast"
import {
  Users,
  Plane,
  MapPin,
  MessageSquare,
  ThumbsUp,
  Plus,
  Search,
  Eye,
  EyeOff,
  User,
  Mail,
  LogIn,
} from "lucide-react"
import { Combobox } from "@/components/ui/combobox"
import { createCommunityProfile, createFeatureSuggestion, voteSuggestion } from "./actions"
import { useRouter } from "next/navigation"

interface CommunityProfile {
  id: string
  user_id: string
  home_airport: string
  aircraft_flown: string
  bio: string | null
  created_at: string
  profiles: {
    full_name: string
    email: string
  }
  training_level: string
  is_public: boolean
}

interface FeatureSuggestion {
  id: string
  user_id: string
  suggestion_text: string
  category: string
  status: string
  votes: number
  created_at: string
  profiles: {
    full_name: string
  }
}

export default function CommunityPage() {
  const [profiles, setProfiles] = useState<CommunityProfile[]>([])
  const [suggestions, setSuggestions] = useState<FeatureSuggestion[]>([])
  const [myProfile, setMyProfile] = useState<CommunityProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [showProfileForm, setShowProfileForm] = useState(false)
  const [showSuggestionForm, setShowSuggestionForm] = useState(false)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [showAuthPrompt, setShowAuthPrompt] = useState(false)
  const { toast } = useToast()

  const [aircraft, setAircraft] = useState<
    Array<{ id: string; make_model: string; aircraft_code: string; aircraft_type: string }>
  >([])
  const [airports, setAirports] = useState<
    Array<{ id: string; icao_code: string; airport_name: string; city: string; state: string }>
  >([])

  // Form states
  const [homeAirport, setHomeAirport] = useState("")
  const [aircraftFlown, setAircraftFlown] = useState("")
  const [bio, setBio] = useState("")
  const [trainingLevel, setTrainingLevel] = useState("")
  const [suggestionText, setSuggestionText] = useState("")
  const [suggestionCategory, setSuggestionCategory] = useState("general")
  const [isPublic, setIsPublic] = useState(true)

  const [userProfile, setUserProfile] = useState<{
    full_name: string | null
    email: string | null
    phone: string | null
  } | null>(null)

  const router = useRouter()

  useEffect(() => {
    loadData()
    loadAircraftAndAirports()
  }, [])

  useEffect(() => {
    if (showProfileForm) {
      loadUserProfile()
    }
  }, [showProfileForm])

  const loadUserProfile = async () => {
    try {
      console.log("[v0] Fetching user profile...")
      const res = await fetch("/api/community?action=get-user-profile", {
        credentials: "include",
      })
      const data = await res.json()

      console.log("[v0] User profile response:", data)

      if (data.profile) {
        setUserProfile(data.profile)
      }
    } catch (error) {
      console.error("[v0] Error loading user profile:", error)
    }
  }

  const loadAircraftAndAirports = async () => {
    try {
      const { createClient } = await import("@/lib/supabase/client")
      const supabase = createClient()

      const [aircraftRes, airportsRes] = await Promise.all([
        supabase.from("aircraft").select("id, make_model, aircraft_code, aircraft_type").order("make_model"),
        supabase.from("airports").select("id, icao_code, airport_name, city, state").order("icao_code"),
      ])

      if (aircraftRes.data) {
        console.log("[v0] Aircraft loaded:", aircraftRes.data.length)
        setAircraft(aircraftRes.data)
      }
      if (airportsRes.data) {
        console.log("[v0] Airports loaded:", airportsRes.data.length)
        setAirports(airportsRes.data)
      }
    } catch (error) {
      console.error("[v0] Error loading aircraft/airports:", error)
    }
  }

  const loadData = async () => {
    try {
      setLoading(true)

      console.log("[v0] Loading community data...")

      const { createClient } = await import("@/lib/supabase/client")
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setIsAuthenticated(false)
        setShowAuthPrompt(true)
        setLoading(false)
        return
      }

      if (user) {
        setCurrentUserId(user.id)
        setIsAuthenticated(true)
        console.log("[v0] Current user ID:", user.id)
      }

      // Load profiles
      const profilesRes = await fetch("/api/community?action=get-profiles", {
        credentials: "include",
      })
      const profilesData = await profilesRes.json()

      console.log("[v0] Profiles response:", profilesData)
      console.log("[v0] Profiles count:", profilesData.profiles?.length || 0)

      setProfiles(profilesData.profiles || [])

      // Load suggestions
      const suggestionsRes = await fetch("/api/community?action=get-suggestions", {
        credentials: "include",
      })
      const suggestionsData = await suggestionsRes.json()
      setSuggestions(suggestionsData.suggestions || [])

      // Load my profile
      const myProfileRes = await fetch("/api/community?action=get-my-profile", {
        credentials: "include",
      })
      const myProfileData = await myProfileRes.json()

      console.log("[v0] My profile response:", myProfileData)

      setMyProfile(myProfileData.profile || null)

      if (myProfileData.profile) {
        setHomeAirport(myProfileData.profile.home_airport)
        setAircraftFlown(myProfileData.profile.aircraft_flown)
        setBio(myProfileData.profile.bio || "")
        setTrainingLevel(myProfileData.profile.training_level || "")
        setIsPublic(myProfileData.profile.is_public !== false)
      }
    } catch (error) {
      console.error("[v0] Error loading community data:", error)
      toast({
        title: "Error",
        description: "Failed to load community data",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // Helper function to get access token
  const getAccessToken = async () => {
    const { createClient } = await import("@/lib/supabase/client")
    const supabase = createClient()
    const {
      data: { session },
    } = await supabase.auth.getSession()
    return session?.access_token || null
  }

  const handleCreateProfile = async () => {
    if (!homeAirport || !aircraftFlown || !trainingLevel) {
      toast({
        title: "Missing Information",
        description: "Please fill in your home airport, aircraft, and training level",
        variant: "destructive",
      })
      return
    }

    console.log("[v0] Creating profile with:", { homeAirport, aircraftFlown, trainingLevel, bio, isPublic })

    try {
      const accessToken = await getAccessToken()
      if (!accessToken) {
        throw new Error("Not authenticated")
      }

      const result = await createCommunityProfile(accessToken, {
        homeAirport,
        aircraftFlown,
        bio,
        trainingLevel,
        isPublic,
      })

      if (result.error) {
        console.error("[v0] Profile creation failed:", result.error)
        throw new Error(result.error)
      }

      console.log("[v0] Profile created successfully:", result.profile)

      toast({
        title: "Profile Created!",
        description: isPublic
          ? "Your pilot profile is now visible to the community"
          : "Your profile has been saved privately",
      })

      setShowProfileForm(false)
      loadData()
    } catch (error) {
      console.error("[v0] Error creating profile:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create profile",
        variant: "destructive",
      })
    }
  }

  const handleCreateSuggestion = async () => {
    if (!suggestionText) {
      toast({
        title: "Missing Information",
        description: "Please enter your suggestion",
        variant: "destructive",
      })
      return
    }

    try {
      const accessToken = await getAccessToken()
      if (!accessToken) {
        throw new Error("Not authenticated")
      }

      const result = await createFeatureSuggestion(accessToken, {
        suggestionText,
        category: suggestionCategory,
      })

      if (result.error) {
        throw new Error(result.error)
      }

      toast({
        title: "Suggestion Submitted!",
        description: "Thank you for your feedback",
      })

      setSuggestionText("")
      setSuggestionCategory("general")
      setShowSuggestionForm(false)
      loadData()
    } catch (error) {
      console.error("[v0] Error creating suggestion:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to submit suggestion",
        variant: "destructive",
      })
    }
  }

  const handleVote = async (suggestionId: string) => {
    try {
      const accessToken = await getAccessToken()
      if (!accessToken) {
        throw new Error("Not authenticated")
      }

      const result = await voteSuggestion(accessToken, suggestionId)

      if (result.error) {
        throw new Error(result.error)
      }

      toast({
        title: "Vote Recorded!",
        description: "Thank you for voting",
      })

      loadData()
    } catch (error) {
      console.error("[v0] Error voting:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to vote",
        variant: "destructive",
      })
    }
  }

  const filteredProfiles = profiles.filter(
    (profile) =>
      profile.user_id !== currentUserId &&
      (profile.home_airport.toLowerCase().includes(searchTerm.toLowerCase()) ||
        profile.aircraft_flown.toLowerCase().includes(searchTerm.toLowerCase()) ||
        profile.profiles.full_name.toLowerCase().includes(searchTerm.toLowerCase())),
  )

  const myProfileFromList = profiles.find((profile) => profile.user_id === currentUserId)

  const aircraftOptions = aircraft.map((plane) => ({
    value: plane.make_model,
    label: `${plane.aircraft_code} - ${plane.make_model} (${plane.aircraft_type})`,
    searchTerms: `${plane.aircraft_code} ${plane.make_model} ${plane.aircraft_type}`.toLowerCase(),
  }))

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <Users className="w-12 h-12 text-primary mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Loading community...</p>
        </div>
      </div>
    )
  }

  if (showAuthPrompt) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-2xl shadow-lg mx-auto mb-4">
              <Users className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl">Join the Pilot Community</CardTitle>
            <CardDescription className="text-base">
              Sign in to connect with fellow pilots, share your experience, and help shape FlightMentor
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3 text-sm text-muted-foreground">
              <div className="flex items-start gap-2">
                <MessageSquare className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <p>Basic AI Flight Mentor (5 questions per day)</p>
              </div>
              <div className="flex items-start gap-2">
                <Users className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <p>Community access - connect with pilots nationwide</p>
              </div>
              <div className="flex items-start gap-2">
                <ThumbsUp className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <p>Basic progress tracking</p>
              </div>
            </div>
            <Separator />
            <div className="flex gap-2">
              <Button onClick={() => router.push("/")} className="flex-1 gap-2">
                <LogIn className="w-4 h-4" />
                Sign In
              </Button>
              <Button onClick={() => router.push("/")} variant="outline" className="flex-1">
                Go Home
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center w-20 h-20 bg-gradient-to-br from-primary to-secondary rounded-2xl shadow-lg mx-auto">
            <Users className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-5xl font-bold text-foreground">Pilot Community</h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Connect with fellow pilots, share your flying experience, and help shape the future of FlightMentor
          </p>
        </div>

        {/* Pilot Directory Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl flex items-center gap-2">
                  <Plane className="w-6 h-6 text-primary" />
                  Pilot Directory
                </CardTitle>
                <CardDescription>Connect with pilots in your area and across the country</CardDescription>
              </div>
              {!myProfile && (
                <Button onClick={() => setShowProfileForm(!showProfileForm)} className="gap-2">
                  <Plus className="w-4 h-4" />
                  Join Directory
                </Button>
              )}
              {myProfile && (
                <Button onClick={() => setShowProfileForm(!showProfileForm)} variant="outline" className="gap-2">
                  Edit Profile
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {myProfileFromList && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                  <User className="w-4 h-4" />
                  My Profile
                </div>
                <Card className="bg-primary/5 border-primary/20">
                  <CardContent className="pt-6 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-bold text-xl text-foreground">{myProfileFromList.profiles.full_name}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{myProfileFromList.profiles.email}</p>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground mt-2">
                          <MapPin className="w-3 h-3" />
                          {myProfileFromList.home_airport}
                        </div>
                      </div>
                      <Badge variant="default" className="gap-1">
                        <Plane className="w-3 h-3" />
                        You
                      </Badge>
                    </div>
                    <Separator />
                    <div className="space-y-2">
                      <div className="text-sm">
                        <span className="font-medium">Aircraft:</span> {myProfileFromList.aircraft_flown}
                      </div>
                      <div className="text-sm">
                        <span className="font-medium">Training Level:</span>{" "}
                        {myProfileFromList.training_level === "student"
                          ? "Student Pilot"
                          : myProfileFromList.training_level === "private"
                            ? "Private Pilot"
                            : myProfileFromList.training_level === "instrument"
                              ? "Instrument Rating"
                              : myProfileFromList.training_level === "commercial"
                                ? "Commercial Pilot"
                                : myProfileFromList.training_level === "cfi"
                                  ? "Certified Flight Instructor"
                                  : myProfileFromList.training_level === "atp"
                                    ? "Airline Transport Pilot"
                                    : myProfileFromList.training_level}
                      </div>
                      {myProfileFromList.bio && (
                        <>
                          <Separator />
                          <p className="text-sm text-muted-foreground">{myProfileFromList.bio}</p>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
                <Separator className="my-6" />
                <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                  <Users className="w-4 h-4" />
                  Other Pilots
                </div>
              </div>
            )}

            {/* Profile Form */}
            {showProfileForm && (
              <Card className="bg-muted/50">
                <CardContent className="pt-6 space-y-4">
                  {userProfile && (
                    <div className="space-y-3 p-4 bg-background rounded-lg border">
                      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                        <User className="w-4 h-4" />
                        Your Profile Information
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <label className="text-xs font-medium text-muted-foreground">Name</label>
                          <div className="text-sm font-medium">{userProfile.full_name || "Not set"}</div>
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-medium text-muted-foreground">Email</label>
                          <div className="text-sm font-medium">{userProfile.email || "Not set"}</div>
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-medium text-muted-foreground">Phone</label>
                          <div className="text-sm font-medium">{userProfile.phone || "Not set"}</div>
                        </div>
                      </div>
                      {(!userProfile.full_name || !userProfile.email || !userProfile.phone) && (
                        <p className="text-xs text-muted-foreground">
                          Missing information? Update your profile in Settings to complete your directory listing.
                        </p>
                      )}
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Home Airport</label>
                    <Combobox
                      options={airports.map((airport) => ({
                        value: airport.icao_code,
                        label: `${airport.icao_code} - ${airport.airport_name} (${airport.city}, ${airport.state})`,
                        searchTerms:
                          `${airport.icao_code} ${airport.airport_name} ${airport.city} ${airport.state}`.toLowerCase(),
                      }))}
                      value={homeAirport}
                      onValueChange={setHomeAirport}
                      placeholder="Select your home airport"
                      searchPlaceholder="Search airports (e.g., PHX, Phoenix)..."
                      emptyText="No airports found."
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Aircraft You Fly</label>
                    <Combobox
                      options={aircraftOptions}
                      value={aircraftFlown}
                      onValueChange={setAircraftFlown}
                      placeholder="Select your aircraft"
                      searchPlaceholder="Search aircraft (e.g., Cessna, 172)..."
                      emptyText="No aircraft found."
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Training Level</label>
                    <Select value={trainingLevel} onValueChange={setTrainingLevel}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select your training level" />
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

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Bio (Optional)</label>
                    <Textarea
                      placeholder="Tell us about your flying journey..."
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      rows={3}
                    />
                  </div>

                  {/* Profile Visibility Checkbox */}
                  <div className="flex items-start space-x-3 rounded-lg border p-4 bg-background">
                    <Checkbox
                      id="is-public"
                      checked={isPublic}
                      onCheckedChange={(checked) => setIsPublic(checked as boolean)}
                    />
                    <div className="flex-1 space-y-1">
                      <label
                        htmlFor="is-public"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex items-center gap-2"
                      >
                        {isPublic ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                        Make my profile public
                      </label>
                      <p className="text-sm text-muted-foreground">
                        {isPublic
                          ? "Your profile will be visible to other pilots in the directory"
                          : "Your profile will be private and only visible to you"}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button onClick={handleCreateProfile} className="flex-1">
                      {myProfile ? "Update Profile" : "Create Profile"}
                    </Button>
                    <Button onClick={() => setShowProfileForm(false)} variant="outline">
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by airport, aircraft, or name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Profiles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProfiles.map((profile) => (
                <Card key={profile.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-bold text-xl text-foreground">{profile.profiles.full_name}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{profile.profiles.email}</p>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground mt-2">
                          <MapPin className="w-3 h-3" />
                          {profile.home_airport}
                        </div>
                      </div>
                      <Badge variant="secondary" className="gap-1">
                        <Plane className="w-3 h-3" />
                        Pilot
                      </Badge>
                    </div>
                    <Separator />
                    <div className="space-y-2">
                      <div className="text-sm">
                        <span className="font-medium">Aircraft:</span> {profile.aircraft_flown}
                      </div>
                      <div className="text-sm">
                        <span className="font-medium">Training Level:</span>{" "}
                        {profile.training_level === "student"
                          ? "Student Pilot"
                          : profile.training_level === "private"
                            ? "Private Pilot"
                            : profile.training_level === "instrument"
                              ? "Instrument Rating"
                              : profile.training_level === "commercial"
                                ? "Commercial Pilot"
                                : profile.training_level === "cfi"
                                  ? "Certified Flight Instructor"
                                  : profile.training_level === "atp"
                                    ? "Airline Transport Pilot"
                                    : profile.training_level}
                      </div>
                      {profile.bio && (
                        <>
                          <Separator />
                          <p className="text-sm text-muted-foreground line-clamp-3">{profile.bio}</p>
                        </>
                      )}
                    </div>
                    <Button
                      onClick={() => router.push(`/messages?recipient=${profile.user_id}`)}
                      variant="outline"
                      className="w-full gap-2"
                      size="sm"
                    >
                      <Mail className="w-4 h-4" />
                      Send Message
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredProfiles.length === 0 && (
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No pilots found matching your search</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Separator />

        {/* Feature Suggestions Section */}
        {isAuthenticated && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl flex items-center gap-2">
                    <MessageSquare className="w-6 h-6 text-primary" />
                    Feature Suggestions
                  </CardTitle>
                  <CardDescription>Help us improve FlightMentor with your ideas</CardDescription>
                </div>
                <Button onClick={() => setShowSuggestionForm(!showSuggestionForm)} className="gap-2">
                  <Plus className="w-4 h-4" />
                  New Suggestion
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Suggestion Form */}
              {showSuggestionForm && (
                <Card className="bg-muted/50">
                  <CardContent className="pt-6 space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Your Suggestion</label>
                      <Textarea
                        placeholder="What feature would you like to see?"
                        value={suggestionText}
                        onChange={(e) => setSuggestionText(e.target.value)}
                        rows={4}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Category</label>
                      <select
                        value={suggestionCategory}
                        onChange={(e) => setSuggestionCategory(e.target.value)}
                        className="w-full px-3 py-2 border rounded-md"
                      >
                        <option value="general">General</option>
                        <option value="training">Training Features</option>
                        <option value="ui">User Interface</option>
                        <option value="content">Content</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={handleCreateSuggestion} className="flex-1">
                        Submit Suggestion
                      </Button>
                      <Button onClick={() => setShowSuggestionForm(false)} variant="outline">
                        Cancel
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Suggestions List */}
              <div className="space-y-4">
                {suggestions.map((suggestion) => (
                  <Card key={suggestion.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex gap-4">
                        <div className="flex flex-col items-center gap-1">
                          <Button
                            onClick={() => handleVote(suggestion.id)}
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0"
                          >
                            <ThumbsUp className="w-4 h-4" />
                          </Button>
                          <span className="text-sm font-semibold">{suggestion.votes}</span>
                        </div>
                        <div className="flex-1 space-y-2">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-medium">{suggestion.suggestion_text}</p>
                              <p className="text-sm text-muted-foreground mt-1">
                                by {suggestion.profiles.full_name} •{" "}
                                {new Date(suggestion.created_at).toLocaleDateString()}
                              </p>
                            </div>
                            <Badge variant="secondary">{suggestion.category}</Badge>
                          </div>
                          {suggestion.status !== "pending" && (
                            <Badge
                              variant={
                                suggestion.status === "completed"
                                  ? "default"
                                  : suggestion.status === "in-progress"
                                    ? "secondary"
                                    : "outline"
                              }
                            >
                              {suggestion.status}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {suggestions.length === 0 && (
                <div className="text-center py-12">
                  <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No suggestions yet. Be the first to share your ideas!</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
