"use client"
import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Radio, MessageSquare, FileCheck } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { createClient } from "@/lib/supabase/client"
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
  level: TrainingLevel
  timestamp: Date
  questionType?: "oral" | "scenario"
  grade?: "CHECKRIDE_READY" | "REVIEW_NEEDED" | "OUTSTANDING"
  isFollowUpQuestion?: boolean
  hint?: string
  hintRevealed?: boolean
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

const FlightQAInterface = () => {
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

  const [showAnalysisUpgrade, setShowAnalysisUpgrade] = useState<string | null>(null)
  const [showUpgradeModal, setShowUpgradeModal] = useState(false)

  const [hintsUsed, setHintsUsed] = useState(0)
  const [answersRevealed, setAnswersRevealed] = useState(0)
  const [dailyLimit, setDailyLimit] = useState(5)
  const [isRevealingHint, setIsRevealingHint] = useState(false)
  const [isRevealingAnswer, setIsRevealingAnswer] = useState(false)

  const [showLimitModal, setShowLimitModal] = useState(false)
  const [limitModalType, setLimitModalType] = useState<"hint" | "answer">("hint")
  const [showQALimitModal, setShowQALimitModal] = useState(false)
  const [showATCUpgradeModal, setShowATCUpgradeModal] = useState(false)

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

  const { signOut: authSignOut } = useAuth()

  const clearAllAuthData = () => {
    console.log("[v0] Clearing all auth data...")
    localStorage.removeItem("supabase.auth.token")
    sessionStorage.clear()
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith("supabase.auth.")) {
        localStorage.removeItem(key)
        console.log(`[v0] Removed localStorage item: ${key}`)
      }
    })
  }

  useEffect(() => {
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
        setShowAuthModal(false)

        try {
          const { data: profileData, error } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", session.user.id)
            .maybeSingle()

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

            setProfile(defaultProfile)
          }
        } catch (err) {
          console.error("[v0] Profile fetch exception:", err)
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
      }
    }

    checkAuth()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log("[v0] Auth state changed:", event)
      console.log("[v0] Session exists:", !!session)
      console.log("[v0] User ID:", session?.user?.id)
      console.log("[v0] Email confirmed:", session?.user?.email_confirmed_at)

      if (event === "SIGNED_IN" && session?.user) {
        console.log("[v0] Starting profile fetch for user:", session.user.id)
        console.log("[v0] Closing auth modal from SIGNED_IN event")
        setShowAuthModal(false)
        setIsAuthLoading(false)
        setEmail("")
        setPassword("")
        setFirstName("")
        setLastName("")
        setPhone("")
        setAuthError("")

        const immediateProfile = {
          id: session.user.id,
          email: session.user.email!,
          subscription_tier: "free" as const,
          first_name: "",
          last_name: "",
          full_name: "",
          phone: "",
          username: "",
        }
        setProfile(immediateProfile)
        console.log("[v0] Profile set immediately from session, UI should update now")

        const fetchWithTimeout = async () => {
          const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error("Profile fetch timeout")), 15000),
          )

          const fetchPromise = (async () => {
            console.log("[v0] Fetching full profile from database...")
            const { data: profileData, error } = await supabase
              .from("profiles")
              .select("*")
              .eq("id", session.user.id)
              .maybeSingle()

            console.log("[v0] Profile fetch result:", {
              hasData: !!profileData,
              error: error?.message,
            })

            return { profileData, error }
          })()

          return Promise.race([fetchPromise, timeoutPromise])
        }

        try {
          const result = await fetchWithTimeout()
          const { profileData, error } = result as any

          if (profileData) {
            console.log("[v0] Full profile loaded, updating with database data")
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
          } else if (error) {
            console.log("[v0] Profile not found in database, attempting to create")
            const { error: insertError } = await supabase.from("profiles").insert({
              id: session.user.id,
              email: session.user.email!,
              subscription_tier: "free",
            })

            if (insertError) {
              console.log("[v0] Profile insert failed:", insertError.message)
            } else {
              console.log("[v0] Profile created in database")
            }
          }
        } catch (err) {
          console.error("[v0] Profile fetch error or timeout:", err)
          console.log("[v0] Using session-based profile (fetch failed)")
        }
      } else if (event === "SIGNED_OUT") {
        console.log("[v0] User signed out, clearing profile")
        setProfile(null)
        clearAllAuthData()
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const handleSignOut = async () => {
    console.log("[v0] Sign out initiated")
    try {
      await authSignOut()
      setProfile(null)
      console.log("[v0] Sign out successful, reloading page")
      toast({
        title: "Signed out successfully",
        description: "You have been logged out of your account.",
      })
      window.location.replace("/?t=" + Date.now())
    } catch (error) {
      console.error("[v0] Sign out error:", error)
      toast({
        title: "Sign out failed",
        description: "There was an error signing out. Please try again.",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* All existing JSX */}
    </div>
  )
}

export { FlightQAInterface }
