"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { createClient } from "@/lib/supabase/client"
import {
  Plane,
  MessageSquare,
  FileCheck,
  Radio,
  Send,
  Loader2,
  X,
  LogOut,
  LogIn,
  Crown,
  Sparkles,
  UserIcon,
  BookOpen,
} from "lucide-react"

type TrainingLevel = "student-pilot" | "ppl" | "ifr" | "csel" | "cmel" | "atp"
type NavigationMode = "ai-mentor" | "checkride-practice" | "atc-communications"

interface QAMessage {
  id: string
  type: "question" | "answer"
  content: string
  level: TrainingLevel
  timestamp: Date
}

interface CheckrideMessage {
  id: string
  type:
    | "question"
    | "answer"
    | "clarification-request"
    | "clarification-response"
    | "evaluation"
    | "follow-up"
    | "error"
  content: string
  level: TrainingLevel
  timestamp: Date
  questionType?: "oral" | "scenario"
  grade?: "SATISFACTORY" | "NEEDS IMPROVEMENT" | "UNSATISFACTORY" | "FOLLOW-UP NEEDED"
  isFollowUpQuestion?: boolean
}

interface ATCMessage {
  id: string
  type: "scenario" | "response" | "feedback"
  content: string
  level: TrainingLevel
  timestamp: Date
  communicationType?: CommunicationType
}

type CommunicationType = "ground" | "tower" | "approach" | "center" | "flight-service"

interface UserProfile {
  id: string
  email: string
  subscription_tier: "free" | "premium" | "pro"
}

const trainingLevels = {
  "student-pilot": { label: "Student Pilot", color: "bg-blue-50 text-blue-900 border-blue-300" },
  ppl: { label: "Private Pilot", color: "bg-green-50 text-green-900 border-green-300" },
  ifr: { label: "Instrument Rating", color: "bg-purple-50 text-purple-900 border-purple-300" },
  csel: { label: "Commercial SEL", color: "bg-orange-50 text-orange-900 border-orange-300" },
  cmel: { label: "Commercial MEL", color: "bg-red-50 text-red-900 border-red-300" },
  atp: { label: "Airline Transport", color: "bg-yellow-50 text-yellow-900 border-yellow-300" },
}

const navigationModes = {
  "ai-mentor": { label: "AI Flight Mentor", icon: MessageSquare },
  "checkride-practice": { label: "Checkride Practice", icon: FileCheck },
  "atc-communications": { label: "ATC Communications", icon: Radio },
}

const communicationTypes = {
  ground: { label: "Ground Control", color: "bg-blue-100 text-blue-800 border-blue-200" },
  tower: { label: "Control Tower", color: "bg-green-100 text-green-800 border-green-200" },
  approach: { label: "Approach Control", color: "bg-purple-100 text-purple-800 border-purple-200" },
  center: { label: "Air Route Traffic Control Center", color: "bg-orange-100 text-orange-800 border-orange-200" },
  "flight-service": { label: "Flight Service Station", color: "bg-red-100 text-red-800 border-red-200" },
}

function FlightQAInterface() {
  const [selectedLevel, setSelectedLevel] = useState<TrainingLevel>("student-pilot")
  const [question, setQuestion] = useState("")
  const [messages, setMessages] = useState<QAMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [currentMode, setCurrentMode] = useState<NavigationMode>("ai-mentor")
  const [checkrideMessages, setCheckrideMessages] = useState<CheckrideMessage[]>([])
  const [checkrideInput, setCheckrideInput] = useState("")
  const [clarificationQuestion, setClarificationQuestion] = useState("")
  const [isCheckrideLoading, setIsCheckrideLoading] = useState(false)
  const [currentCheckrideQuestion, setCurrentCheckrideQuestion] = useState("")
  const [awaitingAnswer, setAwaitingAnswer] = useState(false)
  const [atcMessages, setAtcMessages] = useState<ATCMessage[]>([])
  const [atcResponse, setAtcResponse] = useState("")
  const [isAtcLoading, setIsAtcLoading] = useState(false)
  const [selectedCommType, setSelectedCommType] = useState<CommunicationType>("ground")
  const [pendingFollowUp, setPendingFollowUp] = useState(false)

  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [phone, setPhone] = useState("")
  const [username, setUsername] = useState("")
  const [isAuthLoading, setIsAuthLoading] = useState(false)
  const [authError, setAuthError] = useState("")

  const supabase = createClient()
  const { toast } = useToast()

  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession()
      if (session?.user) {
        setProfile({
          id: session.user.id,
          email: session.user.email!,
          subscription_tier: "free", // Default tier, would be fetched from user profile
        })
      }
    }
    checkAuth()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        setProfile({
          id: session.user.id,
          email: session.user.email!,
          subscription_tier: "free",
        })
      } else {
        setProfile(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [supabase.auth])

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    const mode = urlParams.get("mode") as NavigationMode
    if (mode && ["ai-mentor", "checkride-practice", "atc-communications"].includes(mode)) {
      setCurrentMode(mode)
    }
  }, [])

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsAuthLoading(true)
    setAuthError("")

    try {
      if (authMode === "signup") {
        console.log("[v0] Checking for existing email:", email)

        // Check both auth.users and profiles table for existing email
        const { data: existingProfiles, error: profileError } = await supabase
          .from("profiles")
          .select("email")
          .eq("email", email)

        console.log("[v0] Existing profiles check:", existingProfiles, profileError)

        if (existingProfiles && existingProfiles.length > 0) {
          console.log("[v0] Email already exists in profiles table")
          setAuthError("An account with this email already exists. Please use a different email or sign in instead.")
          setIsAuthLoading(false)
          return
        }

        console.log("[v0] Attempting Supabase signup")
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || window.location.origin,
            data: {
              first_name: firstName,
              last_name: lastName,
              phone: phone,
              username: username,
            },
          },
        })

        console.log("[v0] Supabase signup result:", data, error)

        if (error) {
          console.log("[v0] Supabase signup error:", error.message)
          throw error
        }

        // Check if user was actually created (Supabase might return success even for existing emails)
        if (data.user && !data.user.email_confirmed_at && data.user.identities && data.user.identities.length === 0) {
          console.log("[v0] User already exists but signup returned success")
          setAuthError("An account with this email already exists. Please sign in instead.")
          setIsAuthLoading(false)
          return
        }

        setAuthError("Check your email for verification link!")
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) throw error
        setShowAuthModal(false)
        setEmail("")
        setPassword("")
        setFirstName("")
        setLastName("")
        setPhone("")
        setUsername("")
      }
    } catch (error: any) {
      console.log("[v0] Auth error caught:", error.message)
      if (error.message.includes("User already registered") || error.message.includes("already registered")) {
        setAuthError("An account with this email already exists. Please sign in instead.")
      } else if (error.message.includes("email") || error.message.includes("already exists")) {
        setAuthError("This email is already in use. Please use a different email address.")
      } else {
        setAuthError(error.message)
      }
    } finally {
      setIsAuthLoading(false)
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    setProfile(null)
    toast({
      title: "Signed out successfully",
      description: "You have been logged out of your account.",
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!question.trim() || isLoading) return

    const newQuestion: QAMessage = {
      id: Date.now().toString(),
      type: "question",
      content: question.trim(),
      level: selectedLevel,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, newQuestion])
    setQuestion("")
    setIsLoading(true)

    try {
      const response = await fetch("/api/flight-qa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: newQuestion.content,
          level: selectedLevel,
        }),
      })

      if (!response.ok) throw new Error("Failed to get response")

      const data = await response.json()
      const answer: QAMessage = {
        id: (Date.now() + 1).toString(),
        type: "answer",
        content: data.answer,
        level: selectedLevel,
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, answer])
    } catch (error) {
      console.error("Error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const generateCheckrideQuestion = async (type: "oral" | "scenario") => {
    setIsCheckrideLoading(true)
    setAwaitingAnswer(true)
    setPendingFollowUp(false)

    try {
      const response = await fetch("/api/checkride-practice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          level: selectedLevel,
          questionType: type,
          interactionType: "question",
        }),
      })

      if (!response.ok) throw new Error("Failed to generate question")

      const data = await response.json()
      const question: CheckrideMessage = {
        id: Date.now().toString(),
        type: "question",
        content: data.question,
        level: selectedLevel,
        timestamp: new Date(),
        questionType: type,
      }

      setCheckrideMessages([question])
      setCurrentCheckrideQuestion(data.question)
    } catch (error) {
      console.error("Error generating question:", error)
      setCheckrideMessages([
        {
          id: Date.now().toString(),
          type: "error",
          content: "Sorry, I couldn't generate a question right now. Please try again.",
          level: selectedLevel,
          timestamp: new Date(),
        },
      ])
    } finally {
      setIsCheckrideLoading(false)
    }
  }

  const submitCheckrideAnswer = async () => {
    if (!checkrideInput.trim() || isCheckrideLoading) return

    const answer: CheckrideMessage = {
      id: Date.now().toString(),
      type: "answer",
      content: checkrideInput.trim(),
      level: selectedLevel,
      timestamp: new Date(),
    }

    setCheckrideMessages((prev) => [...prev, answer])
    setCheckrideInput("")
    setIsCheckrideLoading(true)

    try {
      const response = await fetch("/api/checkride-practice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "evaluate-answer",
          question: currentCheckrideQuestion,
          answer: answer.content,
          level: selectedLevel,
        }),
      })

      if (!response.ok) throw new Error("Failed to evaluate answer")

      const data = await response.json()

      if (data.needsFollowUp) {
        const followUpQuestion: CheckrideMessage = {
          id: (Date.now() + 1).toString(),
          type: "follow-up",
          content: data.followUpQuestion,
          level: selectedLevel,
          timestamp: new Date(),
          isFollowUpQuestion: true,
        }
        setCheckrideMessages((prev) => [...prev, followUpQuestion])
        setCurrentCheckrideQuestion(data.followUpQuestion)
        setPendingFollowUp(true)
      } else {
        const evaluation: CheckrideMessage = {
          id: (Date.now() + 1).toString(),
          type: "evaluation",
          content: data.feedback,
          level: selectedLevel,
          timestamp: new Date(),
          grade: data.grade,
        }
        setCheckrideMessages((prev) => [...prev, evaluation])
        setAwaitingAnswer(false)
        setPendingFollowUp(false)
      }
    } catch (error) {
      console.error("Error evaluating answer:", error)
    } finally {
      setIsCheckrideLoading(false)
    }
  }

  const askForClarification = async () => {
    if (!clarificationQuestion.trim() || isCheckrideLoading) return

    const clarificationRequest: CheckrideMessage = {
      id: Date.now().toString(),
      type: "clarification-request",
      content: clarificationQuestion.trim(),
      level: selectedLevel,
      timestamp: new Date(),
    }

    setCheckrideMessages((prev) => [...prev, clarificationRequest])
    setClarificationQuestion("")
    setIsCheckrideLoading(true)

    try {
      const response = await fetch("/api/checkride-practice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "clarify-question",
          originalQuestion: currentCheckrideQuestion,
          clarificationRequest: clarificationRequest.content,
          level: selectedLevel,
        }),
      })

      if (!response.ok) throw new Error("Failed to get clarification")

      const data = await response.json()
      const clarificationResponse: CheckrideMessage = {
        id: (Date.now() + 1).toString(),
        type: "clarification-response",
        content: data.clarification,
        level: selectedLevel,
        timestamp: new Date(),
      }

      setCheckrideMessages((prev) => [...prev, clarificationResponse])
    } catch (error) {
      console.error("Error getting clarification:", error)
    } finally {
      setIsCheckrideLoading(false)
    }
  }

  const generateATCQuestion = async () => {
    setIsAtcLoading(true)

    try {
      const response = await fetch("/api/atc-communications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate-question",
          level: selectedLevel,
          communicationType: selectedCommType,
        }),
      })

      if (!response.ok) throw new Error("Failed to generate question")

      const data = await response.json()
      const question: ATCMessage = {
        id: Date.now().toString(),
        type: "scenario",
        content: data.question,
        level: selectedLevel,
        timestamp: new Date(),
        communicationType: selectedCommType,
      }

      setAtcMessages([question])
    } catch (error) {
      console.error("Error generating ATC question:", error)
    } finally {
      setIsAtcLoading(false)
    }
  }

  const submitATCResponse = async () => {
    if (!atcResponse.trim() || isAtcLoading) return

    const response: ATCMessage = {
      id: Date.now().toString(),
      type: "response",
      content: atcResponse.trim(),
      level: selectedLevel,
      timestamp: new Date(),
      communicationType: selectedCommType,
    }

    setAtcMessages((prev) => [...prev, response])
    setAtcResponse("")
    setIsAtcLoading(true)

    try {
      const apiResponse = await fetch("/api/atc-communications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "evaluate-response",
          question: atcMessages[atcMessages.length - 1]?.content || "", // Changed from scenario to question
          userResponse: response.content, // Changed from response to userResponse to match API
          level: selectedLevel,
          communicationType: selectedCommType,
        }),
      })

      if (!apiResponse.ok) throw new Error("Failed to evaluate response")

      const data = await apiResponse.json()
      const feedback: ATCMessage = {
        id: (Date.now() + 1).toString(),
        type: "feedback",
        content: data.feedback,
        level: selectedLevel,
        timestamp: new Date(),
        communicationType: selectedCommType,
      }

      setAtcMessages((prev) => [...prev, feedback])
    } catch (error) {
      console.error("Error evaluating response:", error)
    } finally {
      setIsAtcLoading(false)
    }
  }

  const renderAuthModal = () => (
    <div className="fixed inset-0 flex items-center justify-center bg-background/80">
      <div className="glass-effect bg-background/50 p-8 rounded-lg shadow-lg w-full max-w-md">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-foreground">
            {authMode === "signin" ? "Welcome Back" : "Join FlightMentor"}
          </h2>
          <button onClick={() => setShowAuthModal(false)} className="text-destructive hover:text-destructive">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          {authMode === "signup" && (
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                className="h-12 text-base"
              />
              <input
                type="text"
                placeholder="Last Name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
                className="h-12 text-base"
              />
            </div>
          )}

          <div className="space-y-2">
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-12 text-base"
            />
          </div>

          {authMode === "signup" && (
            <>
              <input
                type="tel"
                placeholder="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="h-12 text-base"
              />
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="h-12 text-base"
              />
            </>
          )}

          <div className="space-y-2">
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="h-12 text-base"
            />
          </div>

          {authError && <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-lg">{authError}</div>}

          <Button type="submit" className="w-full h-12 text-base font-semibold" disabled={isAuthLoading}>
            {isAuthLoading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                {authMode === "signin" ? "Signing In..." : "Creating Account..."}
              </div>
            ) : authMode === "signin" ? (
              "Sign In"
            ) : (
              "Create Account"
            )}
          </Button>

          <div className="text-center">
            <button
              type="button"
              onClick={() => {
                setAuthMode(authMode === "signin" ? "signup" : "signin")
                setAuthError("")
                setFirstName("")
                setLastName("")
                setPhone("")
                setUsername("")
              }}
              className="text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              {authMode === "signin" ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )

  const renderUserMenu = () => {
    if (!profile) {
      return (
        <Button
          onClick={() => setShowAuthModal(true)}
          variant="outline"
          size="sm"
          className="gap-2 h-8 px-3 glass-effect border-primary/20 hover:bg-primary/5"
        >
          <LogIn className="w-3 h-3" />
          Sign In
        </Button>
      )
    }

    return (
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full">
          {profile.subscription_tier === "premium" ? (
            <Crown className="w-3 h-3 text-primary" />
          ) : profile.subscription_tier === "pro" ? (
            <Sparkles className="w-3 h-3 text-primary" />
          ) : (
            <UserIcon className="w-3 h-3 text-muted-foreground" />
          )}
          <span className="text-xs font-medium text-foreground">
            {profile.subscription_tier === "free" ? "Free" : profile.subscription_tier}
          </span>
        </div>
        <Button onClick={handleSignOut} variant="ghost" size="sm" className="h-8 w-8 p-0">
          <LogOut className="w-3 h-3" />
        </Button>
      </div>
    )
  }

  const isFeatureLocked = (feature: "checkride" | "atc") => {
    return false // Temporarily unlock all features for testing
  }

  const renderFeatureGate = (feature: "checkride" | "atc") => (
    <div className="flex-1 flex items-center justify-center p-8">
      <Card className="max-w-md text-center glass-effect border-primary/20">
        <CardHeader>
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <Crown className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-xl">Premium Feature</CardTitle>
          <CardDescription>
            {feature === "checkride"
              ? "Checkride Practice with realistic DPE questions and grading"
              : "ATC Communications training with real-world scenarios"}{" "}
            is available for Premium subscribers.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={() => setShowAuthModal(true)} className="w-full gap-2">
            <Crown className="w-4 h-4" />
            Upgrade to Premium
          </Button>
        </CardContent>
      </Card>
    </div>
  )

  const renderAIMentor = () => (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex items-center gap-3 mb-4 p-4 bg-card/50 rounded-xl border animate-fade-in">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-primary" />
          <Select value={selectedLevel} onValueChange={(value: TrainingLevel) => setSelectedLevel(value)}>
            <SelectTrigger className="w-48 h-9 bg-background/80">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(trainingLevels).map(([key, level]) => (
                <SelectItem key={key} value={key}>
                  {level.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Badge className="bg-primary/5 text-primary-foreground bg-primary border-primary/30 px-3 py-1">
          {trainingLevels[selectedLevel].label}
        </Badge>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 mb-4 min-h-0">
        {messages.length === 0 && (
          <Card className="border-dashed border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-secondary/5 animate-fade-in">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <FileCheck className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Ready for Takeoff</h3>
              <p className="text-muted-foreground max-w-md leading-relaxed">
                Ask me any aviation question based on your current training level. I'll provide detailed,
                level-appropriate answers to help you excel in your flight training.
              </p>
            </CardContent>
          </Card>
        )}

        {messages.map((message, index) => (
          <div key={message.id} className={`animate-slide-in ${message.type === "question" ? "ml-8" : "mr-8"}`}>
            <Card
              className={`${message.type === "question" ? "bg-secondary/10 border-secondary/20" : "bg-primary/5 border-primary/20"} glass-effect`}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div
                    className={`flex items-center justify-center w-8 h-8 rounded-full ${
                      message.type === "question" ? "bg-secondary" : "bg-primary"
                    }`}
                  >
                    {message.type === "question" ? (
                      <span className="text-secondary-foreground text-sm font-bold">Q</span>
                    ) : (
                      <span className="text-primary-foreground text-sm font-bold">A</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-foreground leading-relaxed whitespace-pre-wrap">{message.content}</p>
                    <p className="text-xs text-muted-foreground mt-2">{message.timestamp.toLocaleTimeString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ))}

        {isLoading && (
          <div className="mr-8 animate-fade-in">
            <Card className="bg-primary/5 border-primary/20 glass-effect">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary">
                    <Loader2 className="w-4 h-4 animate-spin" />
                  </div>
                  <div className="flex-1">
                    <p className="text-muted-foreground">Analyzing your question...</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="relative">
          <Textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask your aviation question here..."
            className="min-h-[60px] pr-12 bg-background/80 border-primary/20 focus:border-primary/40 resize-none"
            disabled={isLoading}
          />
          <Button
            type="submit"
            size="sm"
            disabled={!question.trim() || isLoading}
            className="absolute bottom-2 right-2 h-8 w-8 p-0"
          >
            <Send className="w-3 h-3" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground text-center">
          Ask questions about regulations, procedures, weather, navigation, and more
        </p>
      </form>
    </div>
  )

  const renderCheckridePractice = () => {
    if (isFeatureLocked("checkride")) {
      return renderFeatureGate("checkride")
    }

    return (
      <div className="flex flex-col flex-1 min-h-0">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-foreground">Checkride Practice</h2>
            <Select value={selectedLevel} onValueChange={setSelectedLevel}>
              <SelectTrigger className="w-48 bg-background/80 border-primary/20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(trainingLevels).map(([key, level]) => (
                  <SelectItem key={key} value={key}>
                    {level.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-center gap-3 p-4 bg-card/50 rounded-xl border mb-4 animate-fade-in">
            <Button
              onClick={() => generateCheckrideQuestion("oral")}
              disabled={isCheckrideLoading}
              variant="default"
              size="lg"
              className="gap-2 flex-1 max-w-xs bg-primary hover:bg-primary/90"
            >
              <FileCheck className="w-5 h-5" />
              Oral Question
            </Button>
            <Button
              onClick={() => generateCheckrideQuestion("scenario")}
              disabled={isCheckrideLoading}
              variant="default"
              size="lg"
              className="gap-2 flex-1 max-w-xs bg-secondary hover:bg-secondary/90"
            >
              <BookOpen className="w-5 h-5" />
              Scenario Question
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-4 mb-4 min-h-0">
          {checkrideMessages.length === 0 && (
            <Card className="border-dashed border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-secondary/5 animate-fade-in">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <FileCheck className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">Checkride Preparation</h3>
                <p className="text-muted-foreground max-w-md leading-relaxed">
                  Practice with realistic DPE questions. Choose between oral questions for knowledge testing or
                  scenario-based questions for practical application.
                </p>
              </CardContent>
            </Card>
          )}

          {checkrideMessages.map((message) => (
            <div key={message.id} className="animate-slide-in">
              <Card
                className={`glass-effect ${
                  message.type === "question" || message.type === "follow-up"
                    ? "bg-blue-50/50 border-blue-200/50"
                    : message.type === "answer"
                      ? "bg-green-50/50 border-green-200/50 ml-8"
                      : message.type === "evaluation"
                        ? "bg-purple-50/50 border-purple-200/50"
                        : "bg-orange-50/50 border-orange-200/50"
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex items-center justify-center w-8 h-8 rounded-full ${
                        message.type === "question" || message.type === "follow-up"
                          ? "bg-blue-500"
                          : message.type === "answer"
                            ? "bg-green-500"
                            : message.type === "evaluation"
                              ? "bg-purple-500"
                              : "bg-orange-500"
                      }`}
                    >
                      <span className="text-white text-sm font-bold">
                        {message.type === "question" || message.type === "follow-up"
                          ? "DPE"
                          : message.type === "answer"
                            ? "YOU"
                            : message.type === "evaluation"
                              ? "✓"
                              : "?"}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-foreground leading-relaxed whitespace-pre-wrap">{message.content}</p>
                      {message.grade && (
                        <Badge
                          className={`mt-2 ${
                            message.grade === "SATISFACTORY"
                              ? "bg-green-100 text-green-800"
                              : message.grade === "NEEDS IMPROVEMENT"
                                ? "bg-yellow-100 text-yellow-800"
                                : message.grade === "UNSATISFACTORY"
                                  ? "bg-red-100 text-red-800"
                                  : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {message.grade}
                        </Badge>
                      )}
                      <p className="text-xs text-muted-foreground mt-2">{message.timestamp.toLocaleTimeString()}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}

          {isCheckrideLoading && (
            <div className="animate-fade-in">
              <Card className="bg-blue-50/50 border-blue-200/50 glass-effect">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-500">
                      <Loader2 className="w-4 h-4 animate-spin" />
                    </div>
                    <div className="flex-1">
                      <p className="text-muted-foreground">DPE is reviewing...</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {awaitingAnswer && (
          <div className="space-y-3">
            <div className="relative">
              <Textarea
                value={checkrideInput}
                onChange={(e) => setCheckrideInput(e.target.value)}
                placeholder="Type your answer to the DPE's question, or ask for clarification..."
                className="min-h-[80px] pr-12 bg-background/80 border-primary/20 focus:border-primary/40 resize-none"
                disabled={isCheckrideLoading}
              />
              <Button
                onClick={submitCheckrideAnswer}
                size="sm"
                disabled={!checkrideInput.trim() || isCheckrideLoading}
                className="absolute bottom-2 right-2 h-8 w-8 p-0"
              >
                <Send className="w-3 h-3" />
              </Button>
            </div>

            <div className="flex gap-2">
              <div className="flex-1 relative">
                <input
                  value={clarificationQuestion}
                  onChange={(e) => setClarificationQuestion(e.target.value)}
                  placeholder="Ask for clarification..."
                  className="pr-12 bg-background/80 border-primary/20 focus:border-primary/40"
                  disabled={isCheckrideLoading}
                />
                <Button
                  onClick={askForClarification}
                  size="sm"
                  variant="outline"
                  disabled={!clarificationQuestion.trim() || isCheckrideLoading}
                  className="absolute right-1 top-1 h-8 px-3 text-xs bg-transparent"
                >
                  Ask
                </Button>
              </div>
            </div>

            <p className="text-xs text-muted-foreground text-center">
              Answer as if you're in a real checkride, ask for clarification if needed
            </p>
          </div>
        )}
      </div>
    )
  }

  const renderATCCommunications = () => {
    if (isFeatureLocked("atc")) {
      return renderFeatureGate("atc")
    }

    return (
      <div className="flex flex-col flex-1 min-h-0">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          <Button
            onClick={generateATCQuestion}
            disabled={isAtcLoading}
            className="h-12 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transition-all duration-200 group"
          >
            <Radio className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
            {isAtcLoading ? "Generating Question..." : "Generate ATC Question"}
          </Button>

          <div className="flex items-center gap-3 p-3 bg-card/50 rounded-lg border">
            <Radio className="w-4 h-4 text-primary" />
            <span className="text-sm text-muted-foreground">Practice radio communications</span>
          </div>
        </div>

        <div className="flex items-center gap-4 p-4 bg-card/50 rounded-xl border mb-4 animate-fade-in">
          <div className="flex items-center gap-3">
            <Radio className="w-4 h-4 text-primary" />
            <Select value={selectedLevel} onValueChange={(value: TrainingLevel) => setSelectedLevel(value)}>
              <SelectTrigger className="w-40 h-9 bg-background/80">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(trainingLevels).map(([key, level]) => (
                  <SelectItem key={key} value={key}>
                    {level.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-3">
            <Radio className="w-4 h-4 text-primary" />
            <Select value={selectedCommType} onValueChange={(value: CommunicationType) => setSelectedCommType(value)}>
              <SelectTrigger className="w-48 h-9 bg-background/80">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(communicationTypes).map(([key, type]) => (
                  <SelectItem key={key} value={key}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-4 mb-4 min-h-0">
          {atcMessages.length === 0 && (
            <Card className="border-dashed border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-secondary/5 animate-fade-in">
              <CardContent className="p-8 text-center">
                <Radio className="w-12 h-12 text-primary/40 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-muted-foreground mb-2">Ready for ATC Practice</h3>
                <p className="text-sm text-muted-foreground/80 max-w-md mx-auto">
                  Click "Generate ATC Question" to practice proper radio phraseology and communication procedures.
                </p>
              </CardContent>
            </Card>
          )}

          {atcMessages.map((message) => (
            <div key={message.id} className="animate-slide-in">
              <Card
                className={`glass-effect ${
                  message.type === "scenario"
                    ? "bg-blue-50/50 border-blue-200/50"
                    : message.type === "response"
                      ? "bg-green-50/50 border-green-200/50 ml-8"
                      : "bg-purple-50/50 border-purple-200/50"
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex items-center justify-center w-8 h-8 rounded-full ${
                        message.type === "scenario"
                          ? "bg-blue-500"
                          : message.type === "response"
                            ? "bg-green-500"
                            : "bg-purple-500"
                      }`}
                    >
                      <span className="text-white text-sm font-bold">
                        {message.type === "scenario" ? "ATC" : message.type === "response" ? "YOU" : "✓"}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-foreground leading-relaxed whitespace-pre-wrap font-mono text-sm">
                        {message.content}
                      </p>
                      <p className="text-xs text-muted-foreground mt-2">{message.timestamp.toLocaleTimeString()}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}

          {isAtcLoading && (
            <div className="animate-fade-in">
              <Card className="bg-blue-50/50 border-blue-200/50 glass-effect">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-500">
                      <Loader2 className="w-4 h-4 animate-spin" />
                    </div>
                    <div className="flex-1">
                      <p className="text-muted-foreground">ATC is responding...</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {atcMessages.length > 0 && atcMessages[atcMessages.length - 1].type !== "response" && (
          <div className="space-y-3">
            <div className="relative">
              <Textarea
                value={atcResponse}
                onChange={(e) => setAtcResponse(e.target.value)}
                placeholder="Respond to ATC using proper phraseology..."
                className="min-h-[60px] pr-12 bg-background/80 border-primary/20 focus:border-primary/40 resize-none font-mono"
                disabled={isAtcLoading}
              />
              <Button
                onClick={submitATCResponse}
                size="sm"
                disabled={!atcResponse.trim() || isAtcLoading}
                className="absolute bottom-2 right-2 h-8 w-8 p-0"
              >
                <Send className="w-3 h-3" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground text-center">
              Use standard aviation phraseology and proper radio procedures
            </p>
          </div>
        )}
      </div>
    )
  }

  const renderCurrentMode = () => {
    switch (currentMode) {
      case "ai-mentor":
        return renderAIMentor()
      case "checkride-practice":
        return renderCheckridePractice()
      case "atc-communications":
        return renderATCCommunications()
      default:
        return renderAIMentor()
    }
  }

  return (
    <div className="flex flex-col h-screen max-w-5xl mx-auto p-4 bg-gradient-to-br from-background via-background to-primary/5">
      <div className="flex items-center justify-between mb-6 p-4 bg-card/50 rounded-xl border glass-effect animate-fade-in">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3 ml-12">
            <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl shadow-lg">
              <Plane className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">FlightMentor</h1>
              <p className="text-xs text-muted-foreground">Professional Aviation Training</p>
            </div>
          </div>
        </div>

        {renderUserMenu()}
      </div>

      <div className="flex-1 min-h-0">{renderCurrentMode()}</div>

      {showAuthModal && renderAuthModal()}
    </div>
  )
}

export { FlightQAInterface }
