"use client"

import type React from "react"

import { CardContent } from "@/components/ui/card"

import { CardDescription } from "@/components/ui/card"

import { CardTitle } from "@/components/ui/card"

import { CardHeader } from "@/components/ui/card"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Send,
  Plane,
  Radio,
  BookOpen,
  MessageSquare,
  Sparkles,
  Crown,
  UserIcon,
  LogOut,
  LogIn,
  X,
  Gift,
  FileCheck,
  Loader2,
  ArrowDown,
  UserPlus,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { createClient } from "@/lib/supabase/client"
import { trackSignup, trackLogin, trackQuestionAsked } from "@/lib/analytics"
import { useAuth } from "@/lib/auth-context"

const withTimeout = <T,>(promise: Promise<T>, timeoutMs = 5000): Promise<T> => {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error("Request timeout")), timeoutMs)),
  ])
}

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
  imageUrl?: string
  imageCaption?: string
  // </CHANGE>
  level: TrainingLevel
  timestamp: Date
  questionType?: "oral" | "scenario"
  grade?: "CHECKRIDE_READY" | "REVIEW_NEEDED" | "OUTSTANDING" // Updated grade types
  isFollowUpQuestion?: boolean
  hint?: string // Renamed from guidance, this is the hint that can be revealed
  hintRevealed?: boolean // Track if hint has been revealed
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
  subscription_tier: "free" | "premium" | "pro" | "elite"
  first_name?: string
  last_name?: string
  full_name?: string
  phone?: string
  username?: string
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
  const { user, profile: authProfile, refreshProfile, signOut } = useAuth()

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
  const [conversationHistory, setConversationHistory] = useState<string>("")
  const [atcMessages, setAtcMessages] = useState<ATCMessage[]>([])
  const [atcResponse, setAtcResponse] = useState("")
  const [isAtcLoading, setIsAtcLoading] = useState(false)
  const [selectedCommType, setSelectedCommType] = useState<CommunicationType>("ground")

  // Use AuthContext for user and profile, remove local auth state
  // const [profile, setProfile] = useState<UserProfile | null>(null)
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

  const [showAnalysisUpgrade, setShowAnalysisUpgrade] = useState<string | null>(null)
  const [showUpgradeModal, setShowUpgradeModal] = useState(false) // New state for upgrade modal

  const [hintsUsed, setHintsUsed] = useState(0)
  const [answersRevealed, setAnswersRevealed] = useState(0)
  const [dailyLimit, setDailyLimit] = useState(5)
  const [isRevealingHint, setIsRevealingHint] = useState(false)
  const [isRevealingAnswer, setIsRevealingAnswer] = useState(false)

  const [showLimitModal, setShowLimitModal] = useState(false)
  const [limitModalType, setLimitModalType] = useState<"hint" | "answer">("hint")
  const [showQALimitModal, setShowQALimitModal] = useState(false) // New state for Q&A limit modal
  const [showATCUpgradeModal, setShowATCUpgradeModal] = useState(false) // New state for ATC upgrade modal

  const [currentQuestionTopic, setCurrentQuestionTopic] = useState("")
  const [currentQuestionType, setCurrentQuestionType] = useState<"oral" | "scenario">("oral")
  const [followUpCount, setFollowUpCount] = useState(0)

  const [trialQuestionsUsed, setTrialQuestionsUsed] = useState(0)
  const [showTrialLimitModal, setShowTrialLimitModal] = useState(false)
  const TRIAL_QUESTION_LIMIT = 5

  const [showPromotion, setShowPromotion] = useState(false)

  const supabase = createClient()
  const { toast } = useToast()
  const router = useRouter()
  const [input, setInput] = useState("")

  const aiMentorScrollRef = useRef<HTMLDivElement>(null)
  const checkrideScrollRef = useRef<HTMLDivElement>(null)
  const atcScrollRef = useRef<HTMLDivElement>(null)
  const [showScrollButton, setShowScrollButton] = useState(false)

  // Local profile state
  const [profile, setProfile] = useState(authProfile)

  const authModalTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    console.log("[v0] AuthContext profile changed:", authProfile?.email, authProfile?.subscription_tier)
    setProfile(authProfile)
  }, [authProfile])

  useEffect(() => {
    if (isAuthLoading && authProfile && showAuthModal) {
      console.log("[v0] Profile loaded after sign-in, closing modal")
      if (authModalTimeoutRef.current) {
        clearTimeout(authModalTimeoutRef.current)
        authModalTimeoutRef.current = null
      }
      setShowAuthModal(false)
      setIsAuthLoading(false)
      setEmail("")
      setPassword("")
    }
  }, [authProfile, isAuthLoading, showAuthModal])

  useEffect(() => {
    return () => {
      if (authModalTimeoutRef.current) {
        clearTimeout(authModalTimeoutRef.current)
      }
    }
  }, [])

  // Initial auth check and profile setup
  useEffect(() => {
    // The AuthContext already handles all auth state changes, profile fetching, and session management
    // This prevents race conditions and duplicate profile fetches

    const checkAuth = async () => {
      console.log("[v0] ===== INITIAL AUTH CHECK =====")
      console.log("[v0] Environment:", process.env.NODE_ENV)
      console.log("[v0] Window location:", window.location.hostname)

      const {
        data: { session },
      } = await supabase.auth.getSession()

      console.log("[v0] Initial session check:", {
        hasSession: !!session,
        userId: session?.user?.id,
        email: session?.user?.email,
      })

      if (session?.user) {
        console.log("[v0] Initial session found, user:", session.user.email)
        // CLOSE AUTH MODAL IF USER IS ALREADY SIGNED IN
        setShowAuthModal(false)

        try {
          const { data: profileData, error } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", session.user.id)
            .maybeSingle() // Use maybeSingle() instead of single() to handle missing rows gracefully

          if (profileData) {
            console.log("[v0] Initial profile loaded:", profileData.email)
            setProfile({
              id: session.user.id,
              email: session.user.email!,
              subscription_tier: profileData.subscription_tier || "free",
              first_name: profileData.first_name || "",
              last_name: profileData.last_name || "",
              full_name: profileData.full_name || "",
              phone: profileData.phone || "",
              username: profileData.username || "",
            })
          } else {
            // Profile doesn't exist yet, create default and insert into DB
            console.log("[v0] No profile found, creating one...")
            const defaultProfile = {
              id: session.user.id,
              email: session.user.email!,
              subscription_tier: "free" as const,
              first_name: "",
              last_name: "",
              full_name: "",
              phone: "",
              username: "",
            }

            // Try to insert the profile
            const { error: insertError } = await supabase.from("profiles").insert({
              id: session.user.id,
              email: session.user.email!,
              subscription_tier: "free",
            })

            if (insertError) {
              console.log("[v0] Profile insert failed (might already exist):", insertError.message)
            } else {
              console.log("[v0] Profile created successfully")
            }

            // Set profile state regardless of insert result
            setProfile(defaultProfile)
          }
        } catch (err) {
          console.error("[v0] Profile fetch exception:", err)
          // Set a default profile so UI updates
          setProfile({
            id: session.user.id,
            email: session.user.email!,
            subscription_tier: "free",
            first_name: "",
            last_name: "",
            full_name: "",
            phone: "",
            username: "",
          })
        }
      } else {
        // If no session, ensure auth modal is shown if it was previously hidden by session check
        // This is a fallback, AuthContext should manage this state more directly.
        if (!showAuthModal) {
          console.log("[v0] No session, potentially show auth modal if not already.")
          // Consider if you want to force show it or let user action trigger it
        }
      }
    }

    checkAuth()

    // </CHANGE> Removed duplicate onAuthStateChange listener - AuthContext handles all auth state
    // The component now only syncs with AuthContext's profile via useEffect above

    // const {
    //   data: { subscription },
    // } = supabase.auth.onAuthStateChange(async (event, session) => {
    //   console.log("[v0] Auth state changed:", event)

    //   if (event === "SIGNED_IN" || (event === "INITIAL_SESSION" && session)) {
    //     console.log("[v0] User signed in:", session.user.email)

    //     // Fetch full profile from database and only set profile after verification
    //     try {
    //       console.log("[v0] Fetching profile from database...")
    //       const { data: profileData, error } = await supabase
    //         .from("profiles")
    //         .select("*")
    //         .eq("id", session.user.id)
    //         .single()

    //       if (error) {
    //         console.log("[v0] Profile fetch error:", error.message)
    //         // If profile doesn't exist, try to create it
    //         if (error.code === "PGRST116") {
    //           console.log("[v0] Profile not found, creating...")
    //           const { error: insertError } = await supabase.from("profiles").insert({
    //             id: session.user.id,
    //             email: session.user.email!,
    //             subscription_tier: "free",
    //           })
    //           if (insertError) {
    //             console.log("[v0] Profile creation failed:", insertError.message)
    //           } else {
    //             setProfile({
    //               id: session.user.id,
    //               email: session.user.email!,
    //               subscription_tier: "free",
    //               first_name: "",
    //               last_name: "",
    //               full_name: "",
    //               phone: "",
    //               username: "",
    //             })
    //           }
    //         }
    //       } else if (profileData) {
    //         console.log("[v0] Profile loaded successfully:", profileData.subscription_tier)
    //         setProfile({
    //           id: session.user.id,
    //           email: session.user.email!,
    //           subscription_tier: profileData.subscription_tier || "free",
    //           first_name: profileData.first_name || "",
    //           last_name: profileData.last_name || "",
    //           full_name: profileData.full_name || "",
    //           phone: profileData.phone || "",
    //           username: profileData.username || "",
    //         })
    //       }

    //       if (event === "SIGNED_IN") {
    //         console.log("[v0] Closing auth modal after successful sign-in")
    //         setShowAuthModal(false)
    //         setIsAuthLoading(false)
    //         setEmail("")
    //         setPassword("")
    //       }
    //     } catch (err) {
    //       console.error("[v0] Profile fetch exception:", err)
    //       if (event === "SIGNED_IN") {
    //         setShowAuthModal(false)
    //         setIsAuthLoading(false)
    //       }
    //     }
    //   } else if (event === "SIGNED_OUT") {
    //     console.log("[v0] User signed out")
    //     setProfile(null)
    //     // Clear local storage and session data on sign out
    //     clearAllAuthData()
    //   }
    // })

    // return () => {
    //   subscription.unsubscribe()
    // }
  }, [])

  // useEffect(() => {
  //   if (authProfile) {
  //     setProfile(authProfile)
  //     console.log("[v0] Profile synced from AuthContext:", authProfile.subscription_tier)
  //   } else {
  //     setProfile(null)
  //     console.log("[v0] Profile cleared (user signed out)")
  //   }
  // }, [authProfile])

  useEffect(() => {
    const fetchUsageStats = async () => {
      if (!profile?.id) return

      try {
        const response = await fetch("/api/checkride-practice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "get-usage",
            userId: profile.id,
          }),
        })

        if (response.ok) {
          const data = await response.json()
          setHintsUsed(data.hintsUsed)
          setAnswersRevealed(data.answersRevealed)
          setDailyLimit(data.dailyLimit)
        }
      } catch (error) {
        console.error("[v0] Error fetching usage stats:", error)
      }
    }

    fetchUsageStats()
  }, [profile?.id])

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    const mode = urlParams.get("mode") as NavigationMode
    if (mode && ["ai-mentor", "checkride-practice", "atc-communications"].includes(mode)) {
      setCurrentMode(mode)
    }
  }, [])

  // Check if promotion should be shown
  useEffect(() => {
    const dismissed = localStorage.getItem("proPromotion_dismissed")
    if (!dismissed) {
      setShowPromotion(true)
    }
  }, [])

  const handleDismissPromotion = () => {
    setShowPromotion(false)
    localStorage.setItem("proPromotion_dismissed", "true")
  }

  // Determine if user should see the promotion
  const shouldShowPromotion = () => {
    if (!showPromotion) return false

    // Show to non-signed-in users
    if (!profile) return true

    // Show to free tier users
    if (profile.subscription_tier === "free") return true

    // Show to basic/premium tier users
    if (profile.subscription_tier === "premium") return true

    // Don't show to pro or elite users
    return false
  }

  const handleAuth = async (e: React.FormEvent) => {
    if (e) {
      e.preventDefault()
      e.stopPropagation()
    }
    console.log("[v0] ===== handleAuth CALLED =====")
    console.log("[v0] handleAuth started, mode:", authMode)
    console.log("[v0] Form event:", e?.type)

    setIsAuthLoading(true)
    setAuthError("")

    // Set a timeout for closing the modal as a fallback
    authModalTimeoutRef.current = setTimeout(() => {
      console.log("[v0] Auth modal timeout reached, closing modal and resetting state")
      setShowAuthModal(false)
      setIsAuthLoading(false)
      setEmail("")
      setPassword("")
      setFirstName("")
      setLastName("")
      setPhone("")
      setAuthError("An unexpected error occurred. Please try again.")
    }, 15000) // 15 seconds timeout

    try {
      if (authMode === "signup") {
        console.log("[v0] Attempting signup via API for:", email)
        const response = await fetch("/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email,
            password,
            firstName,
            lastName,
            phone,
          }),
        })

        const result = await response.json()
        console.log("[v0] Signup API response:", result)

        if (!response.ok) {
          throw new Error(result.error || "Failed to create account")
        }

        console.log("[v0] Tracking signup event in analytics")
        trackSignup(result.userId || "new_user", email)

        setAuthError("✅ " + result.message)
        setTimeout(() => {
          setShowAuthModal(false)
          setIsAuthLoading(false)
          setEmail("")
          setPassword("")
          setFirstName("")
          setLastName("")
          setPhone("")
        }, 2000)
        console.log("[v0] Signup successful, will close modal in 2s")
      } else {
        console.log("[v0] Attempting sign in for:", email)
        console.log("[v0] About to call signInWithPassword...")

        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        console.log("[v0] signInWithPassword completed")
        console.log("[v0] Sign in response - has user:", !!data?.user, "has error:", !!error)

        if (error) {
          console.log("[v0] Sign in error:", error.message)
          throw error
        }

        if (data.user && !data.user.email_confirmed_at) {
          console.log("[v0] Email not confirmed, signing out")
          await supabase.auth.signOut()
          throw new Error("Please verify your email before signing in. Check your inbox for the verification link.")
        }

        console.log("[v0] Sign in successful, user:", data.user.email)

        console.log("[v0] Tracking login event in analytics")
        trackLogin(data.user.id, data.user.email || "")

        // The useEffect above will close the modal once authProfile is set
        console.log("[v0] Waiting for profile to load before closing modal...")

        authModalTimeoutRef.current = setTimeout(() => {
          console.log("[v0] Profile load timeout, closing modal anyway")
          setShowAuthModal(false)
          setIsAuthLoading(false)
          setEmail("")
          setPassword("")
        }, 10000) // 10 second timeout
      }
    } catch (error: any) {
      console.log("[v0] Auth error caught:", error.message)
      if (error.message.includes("Invalid login credentials")) {
        setAuthError("Invalid email or password. Please try again.")
      } else if (error.message.includes("Email not confirmed")) {
        setAuthError("Please verify your email before signing in. Check your inbox for the verification link.")
      } else {
        setAuthError(error.message)
      }
      setIsAuthLoading(false)
      console.log("[v0] Error handled, loading set to false")
    }
  }

  const handleSignOut = async () => {
    try {
      console.log("[v0] Sign out initiated")
      // Use AuthContext's signOut which properly handles all cleanup
      // setProfile(null)
      // clearAllAuthData()

      await signOut()

      toast({
        title: "Signed out successfully",
        description: "You have been logged out of your account.",
      })

      // Redirect after a short delay to ensure state updates
      setTimeout(() => {
        window.location.replace("/?t=" + Date.now())
      }, 100)
    } catch (error) {
      console.error("[v0] Sign out error:", error)
      toast({
        title: "Sign out failed",
        description: "There was an error signing out. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault()
    }

    if (!profile) {
      if (trialQuestionsUsed >= TRIAL_QUESTION_LIMIT) {
        setShowTrialLimitModal(true)
        return
      }
    }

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

    if (!profile) {
      const newCount = trialQuestionsUsed + 1
      setTrialQuestionsUsed(newCount)
      if (typeof window !== "undefined") {
        localStorage.setItem("trialQuestionsUsed", newCount.toString())
      }
    }

    try {
      setIsLoading(true)
      trackQuestionAsked(selectedLevel, profile?.id, !profile || profile.subscription_tier === "free")

      console.log("[v0] Submitting question:", question)

      const response = await fetch("/api/flight-qa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: newQuestion.content,
          level: selectedLevel,
        }),
      })

      const responseText = await response.text()
      console.log("[v0] Flight-QA response status:", response.status)
      console.log("[v0] Flight-QA response text:", responseText)

      if (!response.ok) {
        if (response.status === 429) {
          setShowQALimitModal(true)
          setIsLoading(false)
          return
        }
        throw new Error(`Failed to get response: ${responseText}`)
      }

      let data
      try {
        data = JSON.parse(responseText)
      } catch (parseError) {
        console.error("[v0] Error parsing JSON:", parseError)
        console.error("[v0] Invalid JSON response:", responseText)
        throw new Error("Invalid JSON response")
      }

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
      if (error instanceof Error && error.message.includes("Daily question limit reached")) {
        setShowQALimitModal(true)
        return
      }
      const errorMessage: QAMessage = {
        id: (Date.now() + 1).toString(),
        type: "answer",
        content: "Sorry, there was an error processing your question. Please try again.",
        level: selectedLevel,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const generateCheckrideQuestion = async (type: "oral" | "scenario") => {
    if (!profile) {
      // If not logged in, show upgrade modal instead of auth modal for premium features
      // toast({
      //   title: "Sign in required",
      //   description: "Please sign in to use Checkride Practice.",
      //   variant: "default",
      // })
      // setShowAuthModal(true)
      setShowUpgradeModal(true) // Show upgrade modal for premium features
      return
    }

    setIsCheckrideLoading(true)
    setAwaitingAnswer(true)
    setConversationHistory("")
    setFollowUpCount(0)
    setCurrentQuestionType(type)

    try {
      const response = await withTimeout(
        fetch("/api/checkride-practice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            level: selectedLevel,
            questionType: type,
            interactionType: "question",
            userId: profile?.id,
          }),
        }),
        5000,
      )

      if (response.status === 403) {
        const data = await response.json()
        if (data.subscriptionRequired) {
          toast({
            title: "Upgrade Required",
            description: "Checkride Practice is available on Basic, Pro, and Elite plans.",
            variant: "default",
          })
          setShowUpgradeModal(true)
          setIsCheckrideLoading(false)
          setAwaitingAnswer(false)
          return
        }
      }

      if (!response.ok) throw new Error("Failed to generate question")

      const data = await response.json()
      setCurrentQuestionTopic(data.questionTopic || "")

      const question: CheckrideMessage = {
        id: Date.now().toString(),
        type: "question",
        content: data.question,
        level: selectedLevel,
        timestamp: new Date(),
        questionType: type,
        imageUrl: data.imageUrl, // Added from API response
        imageCaption: data.imageCaption, // Added from API response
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

    const newHistory = conversationHistory + `\nStudent: ${answer.content}`
    setConversationHistory(newHistory)

    setCheckrideInput("")
    setIsCheckrideLoading(true)

    try {
      const response = await withTimeout(
        fetch("/api/checkride-practice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "evaluate-answer",
            question: currentCheckrideQuestion,
            answer: answer.content,
            level: selectedLevel,
            interactionType: "evaluate-answer",
            conversationHistory: newHistory,
          }),
        }),
        5000,
      )

      const responseText = await response.text()

      if (!response.ok) {
        throw new Error(`Failed to evaluate answer: ${responseText}`)
      }

      const data = JSON.parse(responseText)

      if (data.needsFollowUp && !data.isComplete) {
        setFollowUpCount((prev) => prev + 1)

        const followUpQuestion: CheckrideMessage = {
          id: (Date.now() + 1).toString(),
          type: "follow-up",
          content: data.followUpQuestion,
          level: selectedLevel,
          timestamp: new Date(),
          isFollowUpQuestion: true,
          hint: data.hint,
          hintRevealed: false,
        }

        setCheckrideMessages((prev) => [...prev, followUpQuestion])
        setConversationHistory(newHistory + `\nDPE: ${data.followUpQuestion}`)
      } else {
        const performanceScore =
          data.grade === "OUTSTANDING"
            ? 100
            : data.grade === "CHECKRIDE_READY"
              ? 90 - followUpCount * 5
              : 50 - followUpCount * 5

        if (profile?.id) {
          await withTimeout(
            fetch("/api/checkride-practice", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                action: "save-question-history",
                userId: profile.id,
                level: selectedLevel,
                questionText: currentCheckrideQuestion,
                questionTopic: currentQuestionTopic,
                questionType: currentQuestionType,
                performanceScore: Math.max(0, Math.min(100, performanceScore)),
                followUpsNeeded: followUpCount,
                gaveUp: false,
                finalGrade: data.grade,
              }),
            }),
            5000,
          )
        }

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
        setConversationHistory("")
        setFollowUpCount(0)
      }
    } catch (error) {
      console.error("[v0] Error evaluating answer:", error)
      const errorMessage: CheckrideMessage = {
        id: (Date.now() + 1).toString(),
        type: "error",
        content: `Sorry, there was an error evaluating your answer: ${error instanceof Error ? error.message : "Unknown error"}. Please try again.`,
        level: selectedLevel,
        timestamp: new Date(),
      }
      setCheckrideMessages((prev) => [...prev, errorMessage])

      toast({
        title: "Error",
        description: "Failed to evaluate your answer. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsCheckrideLoading(false)
    }
  }

  const revealHint = async (messageId: string) => {
    console.log("[v0] Reveal hint clicked for message:", messageId)

    if (!profile?.id) {
      toast({
        title: "Sign in required",
        description: "Please sign in to reveal hints and track your progress.",
        variant: "default",
      })
      setShowAuthModal(true)
      return
    }

    const message = checkrideMessages.find((msg) => msg.id === messageId)
    console.log("[v0] Found message:", message)
    console.log("[v0] Message has hint:", !!message?.hint)
    console.log("[v0] Hint content:", message?.hint)
    console.log("[v0] Hint already revealed:", message?.hintRevealed)

    if (isRevealingHint) {
      console.log("[v0] Already revealing hint, skipping")
      return
    }

    console.log("[v0] Starting hint reveal process")
    setIsRevealingHint(true)

    try {
      console.log("[v0] Making API call to request-hint")
      const response = await withTimeout(
        fetch("/api/checkride-practice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "request-hint",
            userId: profile.id,
            level: selectedLevel,
          }),
        }),
        5000,
      )

      const data = await response.json()
      console.log("[v0] Hint API response:", data)
      console.log("[v0] Response status:", response.status)
      console.log("[v0] Response ok:", response.ok)

      if (!response.ok) {
        console.log("[v0] Response not ok, checking for 429")
        if (response.status === 429) {
          setLimitModalType("hint")
          setShowLimitModal(true)
        } else {
          toast({
            title: "Error",
            description: data.error || "Failed to reveal hint",
            variant: "destructive",
          })
        }
        return
      }

      console.log("[v0] Updating usage stats - hintsUsed:", data.hintsUsed, "dailyLimit:", data.dailyLimit)
      setHintsUsed(data.hintsUsed)
      setDailyLimit(data.dailyLimit)

      toast({
        title: "Hint revealed",
        description: `${data.dailyLimit - data.hintsUsed} hints remaining today`,
      })

      console.log("[v0] Marking hint as revealed for message:", messageId)
      setCheckrideMessages((prev) => {
        const updated = prev.map((msg) => {
          if (msg.id === messageId) {
            console.log("[v0] Found message to update, current hintRevealed:", msg.hintRevealed)
            return { ...msg, hintRevealed: true }
          }
          return msg
        })
        console.log("[v0] Updated messages:", updated)
        return updated
      })

      console.log("[v0] Hint revealed successfully")
    } catch (error) {
      console.error("[v0] Error revealing hint:", error)
      toast({
        title: "Error",
        description: "Failed to reveal hint. Please try again.",
        variant: "destructive",
      })
    } finally {
      console.log("[v0] Setting isRevealingHint to false")
      setIsRevealingHint(false)
    }
  }

  const giveUpOnQuestion = async () => {
    if (!profile?.id) {
      toast({
        title: "Sign in required",
        description: "Please sign in to reveal answers and track your progress.",
        variant: "default",
      })
      setShowAuthModal(true)
      return
    }

    if (isRevealingAnswer || isCheckrideLoading) return

    setIsRevealingAnswer(true)
    setIsCheckrideLoading(true)

    const giveUpMessage: CheckrideMessage = {
      id: Date.now().toString(),
      type: "answer",
      content: "I don't know. Can you explain the answer?",
      level: selectedLevel,
      timestamp: new Date(),
    }

    setCheckrideMessages((prev) => [...prev, giveUpMessage])

    try {
      const response = await withTimeout(
        fetch("/api/checkride-practice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "reveal-answer",
            question: currentCheckrideQuestion,
            level: selectedLevel,
            conversationHistory: conversationHistory,
            userId: profile.id,
          }),
        }),
        5000,
      )

      const data = await response.json()

      if (!response.ok) {
        if (response.status === 429) {
          setLimitModalType("answer")
          setShowLimitModal(true)
          setCheckrideMessages((prev) => prev.filter((msg) => msg.id !== giveUpMessage.id))
          return
        }
        throw new Error(data.error || "Failed to get explanation")
      }

      setAnswersRevealed(data.answersRevealed)
      setDailyLimit(data.dailyLimit)

      await withTimeout(
        fetch("/api/checkride-practice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "save-question-history",
            userId: profile.id,
            level: selectedLevel,
            questionText: currentCheckrideQuestion,
            questionTopic: currentQuestionTopic,
            questionType: currentQuestionType,
            performanceScore: 0,
            followUpsNeeded: followUpCount,
            gaveUp: true,
            finalGrade: data.grade,
          }),
        }),
        5000,
      )

      toast({
        title: "Answer revealed",
        description: `${data.dailyLimit - data.answersRevealed} answer reveals remaining today`,
      })

      const explanation: CheckrideMessage = {
        id: (Date.now() + 1).toString(),
        type: "evaluation",
        content: data.feedback,
        level: selectedLevel,
        timestamp: new Date(),
        grade: data.grade,
      }

      setCheckrideMessages((prev) => [...prev, explanation])
      setAwaitingAnswer(false)
      setConversationHistory("")
      setFollowUpCount(0)
    } catch (error) {
      console.error("[v0] Error getting explanation:", error)
      toast({
        title: "Error",
        description: "Failed to get explanation. Please try again.",
        variant: "destructive",
      })
      setCheckrideMessages((prev) => prev.filter((msg) => msg.id !== giveUpMessage.id))
    } finally {
      setIsCheckrideLoading(false)
      setIsRevealingAnswer(false)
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
      const response = await withTimeout(
        fetch("/api/checkride-practice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "clarify-question",
            originalQuestion: currentCheckrideQuestion,
            clarificationRequest: clarificationRequest.content,
            level: selectedLevel,
          }),
        }),
        5000,
      )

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
    if (!profile) {
      // If not logged in, show upgrade modal instead of auth modal for premium features
      // toast({
      //   title: "Sign in required",
      //   description: "Please sign in to use ATC Communications Practice.",
      //   variant: "default",
      // })
      // setShowAuthModal(true)
      setShowATCUpgradeModal(true) // Show upgrade modal for premium features
      return
    }

    setIsAtcLoading(true)

    try {
      const response = await withTimeout(
        fetch("/api/atc-communications", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "generate-question",
            level: selectedLevel,
            communicationType: selectedCommType,
            userId: profile.id,
          }),
        }),
        5000,
      )

      if (response.status === 429 || response.status === 403) {
        const data = await response.json()
        toast({
          title: "Upgrade Required",
          description: data.message || "ATC Communications is available on Pro and Elite plans.",
          variant: "default",
        })
        setShowATCUpgradeModal(true)
        setIsAtcLoading(false)
        return
      }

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
      toast({
        title: "Error",
        description: "Failed to generate ATC question. Please try again.",
        variant: "destructive",
      })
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
      const apiResponse = await withTimeout(
        fetch("/api/atc-communications", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "evaluate-response",
            question: atcMessages[atcMessages.length - 1]?.content || "",
            userResponse: response.content,
            level: selectedLevel,
            communicationType: selectedCommType,
          }),
        }),
        5000,
      )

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

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const element = e.currentTarget
    const scrollHeight = element.scrollHeight
    const scrollTop = element.scrollTop
    const clientHeight = element.clientHeight
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight

    const isNearBottom = distanceFromBottom < 20
    setShowScrollButton(!isNearBottom)
  }

  const scrollToBottom = () => {
    console.log("[v0] Scroll to bottom clicked")

    const scrollRef =
      currentMode === "ai-mentor"
        ? aiMentorScrollRef
        : currentMode === "checkride-practice"
          ? checkrideScrollRef
          : atcScrollRef

    console.log("[v0] Current mode:", currentMode, "Scroll ref exists:", !!scrollRef.current)

    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      })
      console.log("[v0] Scrolled to:", scrollRef.current.scrollHeight)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>, submitFunction: () => void) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      submitFunction()
    }
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, checkrideMessages, atcMessages])

  const renderAuthModal = () => (
    <div className="fixed inset-0 flex items-center justify-center bg-background/80 p-4">
      <div className="glass-effect bg-background/50 p-4 md:p-8 rounded-lg shadow-lg w-full max-w-md">
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <h2 className="text-lg md:text-2xl font-bold text-foreground">
            {authMode === "signin" ? "Welcome Back" : "Join FlightMentor"}
          </h2>
          <button onClick={() => setShowAuthModal(false)} className="text-destructive hover:text-destructive">
            <X className="w-5 h-5 md:w-6 md:h-6" />
          </button>
        </div>

        <form onSubmit={handleAuth} className="space-y-3 md:space-y-4">
          {authMode === "signup" && (
            <div className="grid grid-cols-2 gap-2 md:gap-3">
              <input
                type="text"
                placeholder="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                className="h-10 md:h-12 text-sm md:text-base"
              />
              <input
                type="text"
                placeholder="Last Name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
                className="h-10 md:h-12 text-sm md:text-base"
              />
            </div>
          )}

          <div className="space-y-2">
            <input
              type="email"
              placeholder={authMode === "signup" ? "Email/Username" : "Email address"}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-10 md:h-12 text-sm md:text-base"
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
                className="h-10 md:h-12 text-sm md:text-base"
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
              className="h-10 md:h-12 text-sm md:text-base"
            />
          </div>

          {authError && (
            <div className="text-xs md:text-sm text-destructive bg-destructive/10 p-2 md:p-3 rounded-lg">
              {authError}
            </div>
          )}

          <Button
            type="submit"
            className="w-full h-10 md:h-12 text-sm md:text-base font-semibold"
            disabled={isAuthLoading}
          >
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
              }}
              className="text-xs md:text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              {authMode === "signin" ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )

  const renderUserMenu = () => {
    console.log(
      "[v0] renderUserMenu called, profile:",
      profile ? `${profile.email} (${profile.subscription_tier})` : "null",
    )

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
          {profile.subscription_tier === "elite" ? (
            <Sparkles className="w-3 h-3 text-yellow-500" />
          ) : profile.subscription_tier === "premium" ? (
            <Crown className="w-3 h-3 text-primary" />
          ) : profile.subscription_tier === "pro" ? (
            <Sparkles className="w-3 h-3 text-primary" />
          ) : (
            <UserIcon className="w-3 h-3 text-muted-foreground" />
          )}
          <span className="text-xs font-medium text-foreground capitalize">{profile.subscription_tier}</span>
        </div>
        <Button onClick={handleSignOut} variant="ghost" size="sm" className="h-8 w-8 p-0">
          <LogOut className="w-3 h-3" />
        </Button>
      </div>
    )
  }

  const isFeatureLocked = (feature: "checkride" | "atc") => {
    // For now, all features are accessible with a free account, but can be extended
    // based on subscription tier.
    return false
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
          <Button onClick={() => setShowUpgradeModal(true)} className="w-full gap-2">
            <Crown className="w-4 h-4" />
            Upgrade to Premium
          </Button>
        </CardContent>
      </Card>
    </div>
  )

  const renderAIQA = () => (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 md:gap-3 mb-3 md:mb-4 p-3 md:p-4 bg-card/50 rounded-xl border animate-fade-in">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <MessageSquare className="w-4 h-4 text-primary flex-shrink-0" />
          <Select value={selectedLevel} onValueChange={(value: TrainingLevel) => setSelectedLevel(value)}>
            <SelectTrigger className="w-full sm:w-40 md:w-48 h-8 md:h-9 bg-background/80 text-sm">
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
        <Badge className="bg-primary/5 text-primary-foreground bg-primary border-primary/30 px-2 md:px-3 py-0.5 md:py-1 text-xs">
          {trainingLevels[selectedLevel].label}
        </Badge>
      </div>

      <div className="relative flex-1 min-h-0">
        <div
          ref={aiMentorScrollRef}
          onScroll={handleScroll}
          className="h-full overflow-y-auto space-y-3 md:space-y-4 mb-3 md:mb-4 pr-1 md:pr-2"
        >
          {messages.length === 0 && (
            <Card className="border-dashed border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-secondary/5 animate-fade-in">
              <CardContent className="flex flex-col items-center justify-center py-8 md:py-12 text-center px-4">
                <div className="w-12 h-12 md:w-16 md:h-16 bg-primary/10 rounded-full flex items-center justify-center mb-3 md:mb-4">
                  <FileCheck className="w-6 h-6 md:w-8 md:h-8 text-primary" />
                </div>
                <h3 className="text-base md:text-lg font-semibold text-foreground mb-2">Ready for Takeoff</h3>
                <p className="text-sm md:text-base text-muted-foreground max-w-md leading-relaxed">
                  Ask me any aviation question based on your current training level. I'll provide detailed,
                  level-appropriate answers to help you excel in your flight training.
                </p>
              </CardContent>
            </Card>
          )}

          {messages.map((message, index) => (
            <div
              key={message.id}
              className={`animate-slide-in ${message.type === "question" ? "ml-2 md:ml-8" : "mr-2 md:mr-8"}`}
            >
              <Card
                className={`${message.type === "question" ? "bg-secondary/10 border-secondary/20" : "bg-primary/5 border-primary/20"} glass-effect`}
              >
                <CardContent className="p-3 md:p-4">
                  <div className="flex items-start gap-2 md:gap-3">
                    <div
                      className={`flex items-center justify-center w-7 h-7 md:w-8 md:h-8 rounded-full ${
                        message.type === "question" ? "bg-secondary" : "bg-primary"
                      } flex-shrink-0`}
                    >
                      {message.type === "question" ? (
                        <span className="text-secondary-foreground text-xs md:text-sm font-bold">Q</span>
                      ) : (
                        <span className="text-primary-foreground text-xs md:text-sm font-bold">A</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-foreground leading-relaxed whitespace-pre-wrap text-sm md:text-base">
                        {message.content}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1.5 md:mt-2">
                        {message.timestamp.toLocaleTimeString([], { hour: "numeric", minute: "numeric" })}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}

          {isLoading && (
            <div className="mr-2 md:mr-8 animate-fade-in">
              <Card className="bg-primary/5 border-primary/20 glass-effect">
                <CardContent className="p-3 md:p-4">
                  <div className="flex items-start gap-2 md:gap-3">
                    <div className="flex items-center justify-center w-7 h-7 md:w-8 md:h-8 rounded-full bg-primary flex-shrink-0">
                      <Loader2 className="w-3 h-3 md:w-4 md:h-4 animate-spin text-primary-foreground" />
                    </div>
                    <div className="flex-1">
                      <p className="text-muted-foreground text-sm md:text-base">Analyzing your question...</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {showScrollButton && (
          <button
            onClick={scrollToBottom}
            className="absolute right-2 bottom-20 z-50 w-10 h-10 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full shadow-xl flex items-center justify-center transition-all duration-200 hover:scale-110 animate-bounce"
            aria-label="Scroll to bottom"
          >
            <ArrowDown className="w-5 h-5" />
          </button>
        )}

        <form onSubmit={handleSubmit} className="space-y-2 md:space-y-3">
          <div className="relative">
            <Textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, () => handleSubmit(e as any))}
              placeholder="Ask your aviation question here... (Press Enter to send, Shift+Enter for new line)"
              className="min-h-[50px] md:min-h-[60px] pr-10 md:pr-12 bg-background/80 border-primary/20 focus:border-primary/40 resize-none text-sm md:text-base"
              disabled={isLoading}
            />
            <Button
              type="submit"
              size="sm"
              disabled={!question.trim() || isLoading}
              className="absolute bottom-1.5 right-1.5 md:bottom-2 md:right-2 h-8 w-8 p-0"
            >
              <Send className="w-3 h-3" />
            </Button>
          </div>
          <p className="text-[10px] md:text-xs text-muted-foreground text-center">
            Ask questions about regulations, procedures, weather, navigation, and more
          </p>
        </form>
      </div>
    </div>
  )

  const renderCheckridePractice = () => (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex flex-col gap-3 md:gap-4 mb-3 md:mb-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 md:gap-3 p-3 md:p-4 bg-card/50 rounded-xl border animate-fade-in">
          <div className="flex items-center gap-2 text-xs md:text-sm text-muted-foreground bg-card/50 px-2 md:px-3 py-1.5 rounded-lg border w-full sm:w-auto justify-center sm:justify-start">
            <span>
              Hints: {hintsUsed}/{dailyLimit === 999999 ? "∞" : dailyLimit}
            </span>
            <span className="text-border">|</span>
            <span>
              Answers: {answersRevealed}/{dailyLimit === 999999 ? "∞" : dailyLimit}
            </span>
          </div>
          <Select value={selectedLevel} onValueChange={setSelectedLevel}>
            <SelectTrigger className="w-full sm:w-40 md:w-48 bg-background/80 border-primary/20 h-8 md:h-9 text-sm">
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

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 md:gap-3 p-3 md:p-4 bg-card/50 rounded-xl border animate-fade-in">
          <Button
            onClick={() => generateCheckrideQuestion("oral")}
            disabled={isCheckrideLoading}
            variant="default"
            size="lg"
            className="gap-2 w-full sm:flex-1 sm:max-w-xs bg-primary hover:bg-primary/90 h-10 md:h-12 text-sm md:text-base"
          >
            <FileCheck className="w-4 h-4 md:w-5 md:h-5" />
            Oral Question
          </Button>
          <Button
            onClick={() => generateCheckrideQuestion("scenario")}
            disabled={isCheckrideLoading}
            variant="default"
            size="lg"
            className="gap-2 w-full sm:flex-1 sm:max-w-xs bg-secondary hover:bg-secondary/90 h-10 md:h-12 text-sm md:text-base"
          >
            <BookOpen className="w-4 h-4 md:w-5 md:h-5" />
            Scenario Question
          </Button>
        </div>
      </div>

      <div className="relative flex-1 min-h-0">
        <div
          ref={checkrideScrollRef}
          onScroll={handleScroll}
          className="h-full overflow-y-auto space-y-3 md:space-y-4 mb-3 md:mb-4 pr-1 md:pr-2"
        >
          {checkrideMessages.length === 0 && (
            <Card className="border-dashed border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-secondary/5 animate-fade-in">
              <CardContent className="flex flex-col items-center justify-center py-8 md:py-12 text-center px-4">
                <div className="w-12 h-12 md:w-16 md:h-16 bg-primary/10 rounded-full flex items-center justify-center mb-3 md:mb-4">
                  <FileCheck className="w-6 h-6 md:w-8 md:h-8 text-primary" />
                </div>
                <h3 className="text-base md:text-lg font-semibold text-foreground mb-2">
                  Realistic Checkride Preparation
                </h3>
                <p className="text-sm md:text-base text-muted-foreground max-w-md leading-relaxed">
                  Practice with a realistic DPE who asks follow-up questions and digs deeper to ensure you truly
                  understand. The AI tracks your progress and focuses on areas needing improvement while maintaining
                  variety.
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
                      ? "bg-green-50/50 border-green-200/50 ml-2 md:ml-8"
                      : message.type === "evaluation"
                        ? message.grade === "OUTSTANDING"
                          ? "bg-blue-50/50 border-blue-200/50"
                          : message.grade === "CHECKRIDE_READY"
                            ? "bg-green-50/50 border-green-200/50"
                            : "bg-orange-50/50 border-orange-200/50"
                        : message.type === "clarification-request"
                          ? "bg-purple-50/50 border-purple-200/50 ml-2 md:ml-8"
                          : message.type === "clarification-response"
                            ? "bg-purple-50/50 border-purple-200/50"
                            : "bg-red-50/50 border-red-200/50"
                }`}
              >
                <CardContent className="p-3 md:p-4">
                  <div className="flex items-start gap-2 md:gap-3">
                    <div
                      className={`flex items-center justify-center w-7 h-7 md:w-8 md:h-8 rounded-full flex-shrink-0 ${
                        message.type === "question" || message.type === "follow-up"
                          ? "bg-blue-500"
                          : message.type === "answer"
                            ? "bg-green-500"
                            : message.type === "evaluation"
                              ? message.grade === "OUTSTANDING"
                                ? "bg-blue-600"
                                : message.grade === "CHECKRIDE_READY"
                                  ? "bg-green-600"
                                  : "bg-orange-500"
                              : message.type === "clarification-request" || message.type === "clarification-response"
                                ? "bg-purple-500"
                                : "bg-red-500"
                      }`}
                    >
                      <span className="text-white text-xs md:text-sm font-bold">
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
                      {message.isFollowUpQuestion && (
                        <Badge className="mb-1.5 md:mb-2 bg-blue-100 text-blue-800 text-xs">Follow-up Question</Badge>
                      )}

                      <p className="text-foreground leading-relaxed whitespace-pre-wrap text-sm md:text-base">
                        {message.content}
                      </p>

                      {message.imageUrl && (
                        <div className="mt-3 md:mt-4 rounded-lg overflow-hidden border border-border">
                          <img
                            src={message.imageUrl || "/placeholder.svg"}
                            alt={message.imageCaption || "Question reference image"}
                            className="w-full h-auto"
                          />
                          {message.imageCaption && (
                            <p className="text-xs text-muted-foreground p-2 bg-muted/50 text-center">
                              {message.imageCaption}
                            </p>
                          )}
                        </div>
                      )}
                      {/* </CHANGE> */}

                      {message.hint && message.type === "follow-up" && (
                        <div className="mt-2 md:mt-3">
                          {console.log(
                            "[v0] Rendering hint section for message:",
                            message.id,
                            "hintRevealed:",
                            message.hintRevealed,
                            "hint:",
                            message.hint,
                          )}
                          {message.hintRevealed ? (
                            <div className="p-2 md:p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm animate-fade-in">
                              {console.log("[v0] Rendering revealed hint")}
                              <div className="flex items-center gap-1.5 md:gap-2 mb-1">
                                <Sparkles className="w-3 h-3 md:w-4 md:h-4 text-blue-600" />
                                <span className="font-semibold text-blue-900 text-sm md:text-base">Hint:</span>
                              </div>
                              <p className="text-blue-800 leading-relaxed text-sm md:text-base">{message.hint}</p>
                            </div>
                          ) : (
                            <>
                              {console.log("[v0] Rendering hint button")}
                              <Button
                                onClick={() => {
                                  console.log("[v0] Hint button clicked for message:", message.id)
                                  revealHint(message.id)
                                }}
                                disabled={isRevealingHint || (profile && hintsUsed >= dailyLimit)}
                                size="sm"
                                variant="outline"
                                className="gap-1.5 md:gap-2 border-blue-300 text-blue-700 hover:bg-blue-50 hover:border-blue-400 transition-all text-xs md:text-sm"
                              >
                                <Sparkles className="w-3 h-3" />
                                {!profile
                                  ? "Show Hint (Sign in)"
                                  : isRevealingHint
                                    ? "Revealing hint..."
                                    : hintsUsed >= dailyLimit
                                      ? "Daily limit reached"
                                      : `Show Hint (${dailyLimit - hintsUsed} remaining)`}
                              </Button>
                            </>
                          )}
                        </div>
                      )}

                      {message.grade && (
                        <Badge
                          className={`mt-1.5 md:mt-2 ${
                            message.grade === "OUTSTANDING"
                              ? "bg-blue-100 text-blue-800 border-blue-300"
                              : message.grade === "CHECKRIDE_READY"
                                ? "bg-green-100 text-green-800 border-green-300"
                                : "bg-orange-100 text-orange-800 border-orange-300"
                          }`}
                        >
                          {message.grade === "OUTSTANDING"
                            ? "🌟 Outstanding"
                            : message.grade === "CHECKRIDE_READY"
                              ? "✓ Checkride Ready"
                              : "📚 Review Needed"}
                        </Badge>
                      )}
                      <p className="text-xs text-muted-foreground mt-1.5 md:mt-2">
                        {message.timestamp.toLocaleTimeString([], { hour: "numeric", minute: "numeric" })}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}

          {isCheckrideLoading && (
            <div className="animate-fade-in">
              <Card className="bg-blue-50/50 border-blue-200/50 glass-effect">
                <CardContent className="p-3 md:p-4">
                  <div className="flex items-start gap-2 md:gap-3">
                    <div className="flex items-center justify-center w-7 h-7 md:w-8 md:h-8 rounded-full bg-blue-500 flex-shrink-0">
                      <Loader2 className="w-3 h-3 md:w-4 md:h-4 animate-spin text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="text-muted-foreground text-sm md:text-base">DPE is reviewing your answer...</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {showScrollButton && (
          <button
            onClick={() => {
              console.log("[v0] Scroll button clicked")
              scrollToBottom()
            }}
            className="fixed right-2 bottom-32 z-50 w-10 h-10 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full shadow-xl flex items-center justify-center transition-all duration-200 hover:scale-110"
            aria-label="Scroll to bottom"
          >
            <ArrowDown className="w-5 h-5" />
          </button>
        )}
      </div>

      {awaitingAnswer && (
        <div className="space-y-2 md:space-y-3">
          <div className="relative">
            <Textarea
              value={checkrideInput}
              onChange={(e) => setCheckrideInput(e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, submitCheckrideAnswer)}
              placeholder="Type your answer to the DPE's question... (Press Enter to send, Shift+Enter for new line)"
              className="min-h-[70px] md:min-h-[80px] pr-10 md:pr-12 bg-background/80 border-primary/20 focus:border-primary/40 resize-none text-sm md:text-base"
              disabled={isCheckrideLoading}
            />
            <Button
              onClick={submitCheckrideAnswer}
              size="sm"
              disabled={!checkrideInput.trim() || isCheckrideLoading}
              className="absolute bottom-1.5 right-1.5 md:bottom-2 md:right-2 h-8 w-8 p-0"
            >
              <Send className="w-3 h-3" />
            </Button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 md:gap-2">
            <div className="flex-1 relative">
              <input
                value={clarificationQuestion}
                onChange={(e) => setClarificationQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    askForClarification()
                  }
                }}
                placeholder="Ask for clarification... (Press Enter to send)"
                className="w-full h-10 px-3 pr-20 bg-background/80 border border-primary/20 focus:border-primary/40 rounded-md text-sm"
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
            <Button
              onClick={giveUpOnQuestion}
              size="sm"
              variant="outline"
              disabled={isRevealingAnswer || isCheckrideLoading}
              className="h-10 px-3 text-xs md:text-sm border-orange-300 text-orange-700 hover:bg-orange-50 bg-transparent whitespace-nowrap transition-all w-full sm:w-auto"
            >
              {!profile
                ? "Show Explanation (Sign in)"
                : isRevealingAnswer
                  ? "Loading explanation..."
                  : "Show Explanation"}
            </Button>
          </div>

          <p className="text-[10px] md:text-xs text-muted-foreground text-center">
            Answer as if you're in a real checkride. The DPE will ask follow-up questions to test your understanding.
          </p>
        </div>
      )}
    </div>
  )

  const renderATCCommunications = () => (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex flex-col gap-3 md:gap-4 mb-3 md:mb-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 md:gap-3">
          <Button
            onClick={generateATCQuestion}
            disabled={isAtcLoading}
            className="h-10 md:h-12 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transition-all duration-200 group text-sm md:text-base"
          >
            <Radio className="w-4 h-4 md:w-5 md:h-5 mr-2 group-hover:scale-110 transition-transform" />
            {isAtcLoading ? "Generating..." : "Generate ATC Question"}
          </Button>

          <div className="flex items-center gap-2 md:gap-3 p-2 md:p-3 bg-card/50 rounded-lg border">
            <Radio className="w-4 h-4 text-primary flex-shrink-0" />
            <span className="text-xs md:text-sm text-muted-foreground">Practice radio communications</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 md:gap-4 p-3 md:p-4 bg-card/50 rounded-xl border animate-fade-in">
          <div className="flex items-center gap-2 md:gap-3 w-full sm:w-auto">
            <Radio className="w-4 h-4 text-primary flex-shrink-0" />
            <Select value={selectedLevel} onValueChange={(value: TrainingLevel) => setSelectedLevel(value)}>
              <SelectTrigger className="w-full sm:w-32 md:w-40 h-8 md:h-9 bg-background/80 text-sm">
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

          <div className="flex items-center gap-2 md:gap-3 w-full sm:w-auto">
            <Radio className="w-4 h-4 text-primary flex-shrink-0" />
            <Select value={selectedCommType} onValueChange={(value: CommunicationType) => setSelectedCommType(value)}>
              <SelectTrigger className="w-full sm:w-40 md:w-48 h-8 md:h-9 bg-background/80 text-sm">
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
      </div>

      <div className="relative flex-1 min-h-0">
        <div
          ref={atcScrollRef}
          onScroll={handleScroll}
          className="h-full overflow-y-auto space-y-3 md:space-y-4 mb-3 md:mb-4 pr-1 md:pr-2"
        >
          {atcMessages.length === 0 && (
            <Card className="border-dashed border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-secondary/5 animate-fade-in">
              <CardContent className="p-6 md:p-8 text-center">
                <Radio className="w-10 h-10 md:w-12 md:h-12 text-primary/40 mx-auto mb-3 md:mb-4" />
                <h3 className="text-base md:text-lg font-medium text-muted-foreground mb-2">Ready for ATC Practice</h3>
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
                      ? "bg-green-50/50 border-green-200/50 ml-2 md:ml-8"
                      : "bg-purple-50/50 border-purple-200/50"
                }`}
              >
                <CardContent className="p-3 md:p-4">
                  <div className="flex items-start gap-2 md:gap-3">
                    <div
                      className={`flex items-center justify-center w-7 h-7 md:w-8 md:h-8 rounded-full flex-shrink-0 ${
                        message.type === "scenario"
                          ? "bg-blue-500"
                          : message.type === "response"
                            ? "bg-green-500"
                            : "bg-purple-500"
                      }`}
                    >
                      <span className="text-white text-xs md:text-sm font-bold">
                        {message.type === "scenario" ? "ATC" : message.type === "response" ? "YOU" : "✓"}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-foreground leading-relaxed whitespace-pre-wrap font-mono text-sm md:text-base">
                        {message.content}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1.5 md:mt-2">
                        {message.timestamp.toLocaleTimeString([], { hour: "numeric", minute: "numeric" })}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}

          {isAtcLoading && (
            <div className="animate-fade-in">
              <Card className="bg-blue-50/50 border-blue-200/50 glass-effect">
                <CardContent className="p-3 md:p-4">
                  <div className="flex items-start gap-2 md:gap-3">
                    <div className="flex items-center justify-center w-7 h-7 md:w-8 md:h-8 rounded-full bg-blue-500 flex-shrink-0">
                      <Loader2 className="w-3 h-3 md:w-4 md:h-4 animate-spin text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="text-muted-foreground text-sm md:text-base">ATC is responding...</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {showScrollButton && (
          <button
            onClick={scrollToBottom}
            className="fixed right-2 bottom-32 z-50 w-10 h-10 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full shadow-xl flex items-center justify-center transition-all duration-200 hover:scale-110"
            aria-label="Scroll to bottom"
          >
            <ArrowDown className="w-5 h-5" />
          </button>
        )}
      </div>

      {atcMessages.length > 0 && atcMessages[atcMessages.length - 1].type !== "response" && (
        <div className="space-y-2 md:space-y-3">
          <div className="relative">
            <Textarea
              value={atcResponse}
              onChange={(e) => setAtcResponse(e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, submitATCResponse)}
              placeholder="Respond to ATC using proper phraseology... (Press Enter to send, Shift+Enter for new line)"
              className="min-h-[50px] md:min-h-[60px] pr-10 md:pr-12 bg-background/80 border-primary/20 focus:border-primary/40 resize-none font-mono text-sm md:text-base"
              disabled={isAtcLoading}
            />
            <Button
              onClick={submitATCResponse}
              size="sm"
              disabled={!atcResponse.trim() || isAtcLoading}
              className="absolute bottom-1.5 right-1.5 md:bottom-2 md:right-2 h-8 w-8 p-0"
            >
              <Send className="w-3 h-3" />
            </Button>
          </div>
          <p className="text-[10px] md:text-xs text-muted-foreground text-center">
            Use standard aviation phraseology and proper radio procedures
          </p>
        </div>
      )}
    </div>
  )

  const renderCurrentMode = () => {
    switch (currentMode) {
      case "ai-mentor":
        return renderAIQA()
      case "checkride-practice":
        return renderCheckridePractice()
      case "atc-communications":
        return renderATCCommunications()
      default:
        return renderAIQA()
    }
  }

  const renderLimitModal = () => (
    <div className="fixed inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-50">
      <div className="glass-effect bg-background/95 p-6 md:p-8 rounded-lg shadow-2xl w-full max-w-md border-2 border-primary/20 animate-fade-in">
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
              <Crown className="w-5 h-5 md:w-6 md:h-6 text-white" />
            </div>
            <h2 className="text-lg md:text-2xl font-bold text-foreground">Daily Limit Reached</h2>
          </div>
          <button
            onClick={() => setShowLimitModal(false)}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5 md:w-6 md:h-6" />
          </button>
        </div>

        <div className="space-y-3 md:space-y-4 mb-4 md:mb-6">
          <p className="text-foreground leading-relaxed text-sm md:text-base">
            You've used all <strong>{dailyLimit}</strong> {limitModalType === "hint" ? "hints" : "answer reveals"} for
            today on the <strong className="capitalize">{profile?.subscription_tier || "free"}</strong> plan.
          </p>

          <div className="bg-primary/10 border border-primary/20 rounded-lg p-3 md:p-4">
            <h3 className="font-semibold text-foreground mb-1.5 md:mb-2 flex items-center gap-1.5 md:gap-2 text-sm md:text-base">
              <Sparkles className="w-3 h-3 md:w-4 md:h-4 text-primary" />
              Upgrade for More
            </h3>
            <ul className="space-y-1.5 md:space-y-2 text-xs md:text-sm text-muted-foreground">
              <li className="flex items-center gap-1.5 md:gap-2">
                <span className="w-1 h-1 md:w-1.5 h-1.5 bg-primary rounded-full"></span>
                <span>
                  <strong>Basic:</strong> 10 hints & explanations/day
                </span>
              </li>
              <li className="flex items-center gap-1.5 md:gap-2">
                <span className="w-1 h-1 md:w-1.5 h-1.5 bg-primary rounded-full"></span>
                <span>
                  <strong>Pro:</strong> 15 hints & explanations/day
                </span>
              </li>
              <li className="flex items-center gap-1.5 md:gap-2">
                <span className="w-1 h-1 md:w-1.5 h-1.5 bg-primary rounded-full"></span>
                <span>
                  <strong>Elite:</strong> Unlimited hints & explanations
                </span>
              </li>
            </ul>
          </div>

          <p className="text-xs md:text-sm text-muted-foreground">
            Your limit will reset tomorrow. Upgrade now to continue practicing without interruption!
          </p>
        </div>

        <div className="flex gap-2 md:gap-3">
          <Button
            onClick={() => setShowLimitModal(false)}
            variant="outline"
            className="flex-1 border-primary/20 hover:bg-primary/5 text-sm md:text-base"
          >
            Maybe Later
          </Button>
          <Button
            onClick={() => {
              window.location.href = "/pricing"
            }}
            className="flex-1 gap-2 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-sm md:text-base"
          >
            <Crown className="w-4 h-4" />
            View Plans
          </Button>
        </div>
      </div>
    </div>
  )

  const renderTrialLimitModal = () => (
    <div className="fixed inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-50">
      <div className="glass-effect bg-background/95 p-6 md:p-8 rounded-lg shadow-2xl w-full max-w-md border-2 border-primary/20 animate-fade-in">
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
              <MessageSquare className="w-5 h-5 md:w-6 md:h-6 text-white" />
            </div>
            <h2 className="text-lg md:text-2xl font-bold text-foreground">Trial Expired - Sign Up for Free</h2>
          </div>
          <button
            onClick={() => setShowTrialLimitModal(false)}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5 md:w-6 md:h-6" />
          </button>
        </div>

        <div className="space-y-3 md:space-y-4 mb-4 md:mb-6">
          <p className="text-foreground leading-relaxed text-sm md:text-base">
            You've used all <strong>{TRIAL_QUESTION_LIMIT}</strong> trial questions. Create a free account to continue
            using FlightMentor and unlock additional features!
          </p>

          <div className="bg-primary/10 border border-primary/20 rounded-lg p-3 md:p-4">
            <h3 className="font-semibold text-foreground mb-1.5 md:mb-2 flex items-center gap-1.5 md:gap-2 text-sm md:text-base">
              <Sparkles className="w-3 h-3 md:w-4 md:h-4 text-primary" />
              Free Account Benefits
            </h3>
            <ul className="space-y-1.5 md:space-y-2 text-xs md:text-sm text-muted-foreground">
              <li className="flex items-center gap-1.5 md:gap-2">
                <span className="w-1 h-1 md:w-1.5 h-1.5 bg-primary rounded-full"></span>
                <span>Basic AI Flight Mentor (5 questions per day)</span>
              </li>
              <li className="flex items-center gap-1.5 md:gap-2">
                <span className="w-1 h-1 md:w-1.5 h-1.5 bg-primary rounded-full"></span>
                <span>Basic progress tracking</span>
              </li>
              <li className="flex items-center gap-1.5 md:gap-2">
                <span className="w-1 h-1 md:w-1.5 h-1.5 bg-primary rounded-full"></span>
                <span>Community access</span>
              </li>
            </ul>
          </div>

          <p className="text-xs md:text-sm text-muted-foreground">
            Sign up now to continue your aviation training journey with FlightMentor!
          </p>
        </div>

        <div className="flex gap-2 md:gap-3">
          <Button
            onClick={() => setShowTrialLimitModal(false)}
            variant="outline"
            className="flex-1 border-primary/20 hover:bg-primary/5 text-sm md:text-base"
          >
            Maybe Later
          </Button>
          <Button
            onClick={() => {
              router.push("/create-account")
            }}
            className="flex-1 gap-2 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-sm md:text-base"
          >
            <UserPlus className="w-4 h-4" />
            Create Account
          </Button>
        </div>
      </div>
    </div>
  )

  // New render function for the upgrade modal
  const renderUpgradeModal = () => (
    <div className="fixed inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-50">
      <div className="glass-effect bg-background/95 p-6 md:p-8 rounded-lg shadow-2xl w-full max-w-md border-2 border-primary/20 animate-fade-in">
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
              <Crown className="w-5 h-5 md:w-6 md:h-6 text-white" />
            </div>
            <h2 className="text-lg md:text-2xl font-bold text-foreground">Upgrade Your Plan</h2>
          </div>
          <button
            onClick={() => setShowUpgradeModal(false)}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5 md:w-6 md:h-6" />
          </button>
        </div>

        <div className="space-y-3 md:space-y-4 mb-4 md:mb-6">
          <p className="text-foreground leading-relaxed text-sm md:text-base">
            To access **Checkride Practice**, please upgrade your subscription. Our paid plans offer enhanced features
            and capabilities to accelerate your learning.
          </p>

          <div className="bg-primary/10 border border-primary/20 rounded-lg p-3 md:p-4">
            <h3 className="font-semibold text-foreground mb-1.5 md:mb-2 flex items-center gap-1.5 md:gap-2 text-sm md:text-base">
              <Sparkles className="w-3 h-3 md:w-4 md:h-4 text-primary" />
              Plan Benefits
            </h3>
            <ul className="space-y-1.5 md:space-y-2 text-xs md:text-sm text-muted-foreground">
              <li className="flex items-center gap-1.5 md:gap-2">
                <span className="w-1 h-1 md:w-1.5 h-1.5 bg-primary rounded-full"></span>
                <span>
                  <strong>Basic:</strong> Priority support, advanced analytics, 50% more questions daily
                </span>
              </li>
              <li className="flex items-center gap-1.5 md:gap-2">
                <span className="w-1 h-1 md:w-1.5 h-1.5 bg-primary rounded-full"></span>
                <span>
                  <strong>Pro:</strong> All Basic features + unlimited questions, exclusive content
                </span>
              </li>
              <li className="flex items-center gap-1.5 md:gap-2">
                <span className="w-1 h-1 md:w-1.5 h-1.5 bg-primary rounded-full"></span>
                <span>
                  <strong>Elite:</strong> All Pro features + personalized coaching, early access to new features
                </span>
              </li>
            </ul>
          </div>

          <p className="text-xs md:text-sm text-muted-foreground">
            Choose the plan that best fits your training needs and take your aviation knowledge to the next level!
          </p>
        </div>

        <div className="flex gap-2 md:gap-3">
          <Button
            onClick={() => setShowUpgradeModal(false)}
            variant="outline"
            className="flex-1 border-primary/20 hover:bg-primary/5 text-sm md:text-base"
          >
            Not Now
          </Button>
          <Button
            onClick={() => {
              window.location.href = "/pricing" // Assuming a pricing page exists
            }}
            className="flex-1 gap-2 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-sm md:text-base"
          >
            <Crown className="w-4 h-4" />
            View Plans & Upgrade
          </Button>
        </div>
      </div>
    </div>
  )

  const renderQALimitModal = () => (
    <div className="fixed inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-50">
      <div className="glass-effect bg-background/95 p-6 md:p-8 rounded-lg shadow-2xl w-full max-w-md border-2 border-primary/20 animate-fade-in">
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
              <Crown className="w-5 h-5 md:w-6 md:h-6 text-white" />
            </div>
            <h2 className="text-lg md:text-2xl font-bold text-foreground">Daily Limit Reached</h2>
          </div>
          <button
            onClick={() => setShowQALimitModal(false)}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5 md:w-6 md:h-6" />
          </button>
        </div>

        <div className="space-y-3 md:space-y-4 mb-4 md:mb-6">
          <p className="text-foreground leading-relaxed text-sm md:text-base">
            You've used all <strong>5 questions</strong> for today on the <strong>Free</strong> plan.
          </p>

          <div className="bg-primary/10 border border-primary/20 rounded-lg p-3 md:p-4">
            <h3 className="font-semibold text-foreground mb-1.5 md:mb-2 flex items-center gap-1.5 md:gap-2 text-sm md:text-base">
              <Sparkles className="w-3 h-3 md:w-4 md:h-4 text-primary" />
              Upgrade for Unlimited Questions
            </h3>
            <ul className="space-y-1.5 md:space-y-2 text-xs md:text-sm text-muted-foreground">
              <li className="flex items-center gap-1.5 md:gap-2">
                <span className="w-1 h-1 md:w-1.5 h-1.5 bg-primary rounded-full"></span>
                <span>
                  <strong>Basic:</strong> Unlimited AI Q&A + Checkride Practice
                </span>
              </li>
              <li className="flex items-center gap-1.5 md:gap-2">
                <span className="w-1 h-1 md:w-1.5 h-1.5 bg-primary rounded-full"></span>
                <span>
                  <strong>Pro:</strong> Everything in Basic + ATC Communications
                </span>
              </li>
              <li className="flex items-center gap-1.5 md:gap-2">
                <span className="w-1 h-1 md:w-1.5 h-1.5 bg-primary rounded-full"></span>
                <span>
                  <strong>Elite:</strong> All features + Priority support
                </span>
              </li>
            </ul>
          </div>

          <p className="text-xs md:text-sm text-muted-foreground">
            Your limit will reset tomorrow. Upgrade now to continue learning without interruption!
          </p>
        </div>

        <div className="flex gap-2 md:gap-3">
          <Button
            onClick={() => setShowQALimitModal(false)}
            variant="outline"
            className="flex-1 border-primary/20 hover:bg-primary/5 text-sm md:text-base"
          >
            Maybe Later
          </Button>
          <Button
            onClick={() => {
              window.location.href = "/pricing"
            }}
            className="flex-1 gap-2 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-sm md:text-base"
          >
            <Crown className="w-4 h-4" />
            View Plans
          </Button>
        </div>
      </div>
    </div>
  )

  const renderATCUpgradeModal = () => (
    <div className="fixed inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-50">
      <div className="glass-effect bg-background/95 p-6 md:p-8 rounded-lg shadow-2xl w-full max-w-md border-2 border-primary/20 animate-fade-in">
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
              <Crown className="w-5 h-5 md:w-6 md:h-6 text-white" />
            </div>
            <h2 className="text-lg md:text-2xl font-bold text-foreground">Upgrade Required</h2>
          </div>
          <button
            onClick={() => setShowATCUpgradeModal(false)}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5 md:w-6 md:h-6" />
          </button>
        </div>

        <div className="space-y-3 md:space-y-4 mb-4 md:mb-6">
          <p className="text-foreground leading-relaxed text-sm md:text-base">
            <strong>ATC Communications Training</strong> is available on Pro and Elite plans. Master real-world radio
            phraseology with realistic scenarios.
          </p>

          <div className="bg-primary/10 border border-primary/20 rounded-lg p-3 md:p-4">
            <h3 className="font-semibold text-foreground mb-1.5 md:mb-2 flex items-center gap-1.5 md:gap-2 text-sm md:text-base">
              <Sparkles className="w-3 h-3 md:w-4 md:h-4 text-primary" />
              What You'll Get
            </h3>
            <ul className="space-y-1.5 md:space-y-2 text-xs md:text-sm text-muted-foreground">
              <li className="flex items-center gap-1.5 md:gap-2">
                <span className="w-1 h-1 md:w-1.5 h-1.5 bg-primary rounded-full"></span>
                <span>Realistic ATC scenarios for all phases of flight</span>
              </li>
              <li className="flex items-center gap-1.5 md:gap-2">
                <span className="w-1 h-1 md:w-1.5 h-1.5 bg-primary rounded-full"></span>
                <span>Ground, Tower, Approach, Center, and Flight Service practice</span>
              </li>
              <li className="flex items-center gap-1.5 md:gap-2">
                <span className="w-1 h-1 md:w-1.5 h-1.5 bg-primary rounded-full"></span>
                <span>AI-powered feedback on your radio phraseology</span>
              </li>
              <li className="flex items-center gap-1.5 md:gap-2">
                <span className="w-1 h-1 md:w-1.5 h-1.5 bg-primary rounded-full"></span>
                <span>Build confidence for real-world communications</span>
              </li>
            </ul>
          </div>

          <p className="text-xs md:text-sm text-muted-foreground">
            Upgrade to Pro or Elite to access ATC Communications Training and accelerate your aviation journey!
          </p>
        </div>

        <div className="flex gap-2 md:gap-3">
          <Button
            onClick={() => setShowATCUpgradeModal(false)}
            variant="outline"
            className="flex-1 border-primary/20 hover:bg-primary/5 text-sm md:text-base"
          >
            Not Now
          </Button>
          <Button
            onClick={() => {
              window.location.href = "/pricing"
            }}
            className="flex-1 gap-2 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-sm md:text-base"
          >
            <Crown className="w-4 h-4" />
            View Plans
          </Button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Header */}
      <div className="max-w-6xl mx-auto pt-4 px-2 pb-2 md:p-4">
        <Card className="mb-4 md:mb-6 p-3 md:p-4 glass-effect border-primary/20 shadow-lg">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 md:gap-3 ml-12 sm:ml-0">
              <div className="flex items-center justify-center w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-primary to-secondary rounded-xl shadow-lg flex-shrink-0">
                <Plane className="w-4 h-4 md:w-5 md:h-5 text-white" />
              </div>
              <div>
                <h1 className="text-base md:text-xl font-bold text-foreground">FlightMentor</h1>
                <p className="text-[10px] md:text-xs text-muted-foreground">Professional Aviation Training</p>
              </div>
            </div>

            <div className="flex items-center gap-2 md:gap-3 w-full sm:w-auto">
              {!profile && trialQuestionsUsed < TRIAL_QUESTION_LIMIT && (
                <div className="flex items-center gap-1.5 md:gap-2 px-2 md:px-4 py-1.5 md:py-2 bg-gradient-to-r from-secondary/20 to-primary/20 rounded-full border border-primary/30 shadow-sm flex-1 sm:flex-initial justify-center">
                  <MessageSquare className="w-3 h-3 md:w-4 md:h-4 text-primary flex-shrink-0" />
                  <span className="text-xs md:text-sm font-semibold text-foreground whitespace-nowrap">
                    {TRIAL_QUESTION_LIMIT - trialQuestionsUsed} Free Left
                  </span>
                </div>
              )}
              {!profile && trialQuestionsUsed >= TRIAL_QUESTION_LIMIT && (
                <button
                  onClick={() => router.push("/create-account")}
                  className="flex items-center gap-1.5 md:gap-2 px-2 md:px-4 py-1.5 md:py-2 bg-orange-100 rounded-full border border-orange-300 hover:bg-orange-200 transition-colors cursor-pointer flex-1 sm:flex-initial justify-center"
                >
                  <MessageSquare className="w-3 h-3 md:w-4 md:h-4 text-orange-600 flex-shrink-0" />
                  <span className="text-xs md:text-sm font-semibold text-orange-800 whitespace-nowrap">
                    Sign Up Free
                  </span>
                </button>
              )}
              {renderUserMenu()}
            </div>
          </div>
        </Card>

        {shouldShowPromotion() && (
          <Card className="mb-4 md:mb-6 p-3 md:p-4 glass-effect border-primary/30 shadow-lg bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 relative overflow-hidden">
            <button
              onClick={handleDismissPromotion}
              className="absolute top-2 right-2 p-1 hover:bg-primary/10 rounded-full transition-colors"
              aria-label="Dismiss promotion"
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </button>

            <div className="flex items-start gap-3 pr-8">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                <Gift className="w-5 h-5 text-primary" />
              </div>

              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-foreground text-sm md:text-base">
                    Limited Time Offer: First Month Free!
                  </h3>
                  <Badge variant="secondary" className="bg-primary/20 text-primary border-primary/30 text-xs">
                    Pro Plan
                  </Badge>
                </div>

                <p className="text-xs md:text-sm text-muted-foreground leading-relaxed">
                  Upgrade to Pro and get your first month completely free. Enjoy 15 daily hints, unlimited questions,
                  and advanced checkride practice.
                </p>

                <Button
                  onClick={() => (window.location.href = "/pricing")}
                  size="sm"
                  className="mt-2 gap-2 h-8 text-xs md:text-sm"
                >
                  <Sparkles className="w-3 h-3" />
                  Claim Free Month
                </Button>
              </div>
            </div>
          </Card>
        )}

        <div className="flex-1 min-h-0">{renderCurrentMode()}</div>
      </div>
      {showAuthModal && renderAuthModal()}
      {showLimitModal && renderLimitModal()}
      {showUpgradeModal && renderUpgradeModal()}
      {showQALimitModal && renderQALimitModal()}
      {showATCUpgradeModal && renderATCUpgradeModal()}
    </div>
  )
}

export { FlightQAInterface }
