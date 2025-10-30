"use client"

import type React from "react"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { ArrowRight, Radio, FileCheck, BookOpen, CheckCircle2, Star, Users, X, Sparkles } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"

export function LandingHero() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [scrollY, setScrollY] = useState(0)
  const [showModeModal, setShowModeModal] = useState(false)
  const [requestedMode, setRequestedMode] = useState<string | null>(null)
  const heroRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mode = searchParams.get("mode")
    if (mode && ["ai-mentor", "checkride-practice", "atc-communications"].includes(mode)) {
      setRequestedMode(mode)
      setShowModeModal(true)
    }
  }, [searchParams])

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY)
    }
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const opacity = Math.max(0, 1 - scrollY / 500)
  const scale = Math.max(0.8, 1 - scrollY / 2000)

  const getFeatureName = (mode: string) => {
    switch (mode) {
      case "ai-mentor":
        return "FlightMentor AI"
      case "checkride-practice":
        return "Checkride Practice"
      case "atc-communications":
        return "ATC Communications"
      default:
        return "this feature"
    }
  }

  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-background via-background to-primary/5 pt-20">
      {showModeModal && requestedMode && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl p-8 max-w-md w-full shadow-2xl relative">
            <button
              onClick={() => {
                setShowModeModal(false)
                router.push("/")
              }}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                {requestedMode === "checkride-practice" && <FileCheck className="h-8 w-8 text-primary" />}
                {requestedMode === "atc-communications" && <Radio className="h-8 w-8 text-attitude-orange" />}
                {requestedMode === "ai-mentor" && <BookOpen className="h-8 w-8 text-primary" />}
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-3">
                Sign up to access {getFeatureName(requestedMode)}
              </h3>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Create a free account to start using {getFeatureName(requestedMode)} and all our premium training
                features.
              </p>
              <div className="flex flex-col gap-3">
                <Button
                  size="lg"
                  className="w-full btn-blue"
                  onClick={() =>
                    router.push("/create-account?redirect=" + encodeURIComponent("/?mode=" + requestedMode))
                  }
                >
                  Sign Up Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full bg-transparent"
                  onClick={() => router.push("/login?redirect=" + encodeURIComponent("/?mode=" + requestedMode))}
                >
                  Log In
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section
        ref={heroRef}
        className="relative min-h-screen flex items-center justify-center px-6 bg-grid-pattern"
        style={{
          opacity,
          transform: `scale(${scale})`,
        }}
      >
        <div className="container mx-auto max-w-6xl text-center relative z-10">
          <div className="mb-6 inline-flex items-center gap-3 px-6 py-3 rounded-full bg-gradient-to-r from-attitude-orange/20 via-attitude-orange/10 to-attitude-orange/20 backdrop-blur-sm border-2 border-attitude-orange/30 shadow-lg animate-pulse-subtle">
            <Sparkles className="h-5 w-5 text-attitude-orange animate-spin-slow" />
            <span className="text-base font-bold text-attitude-orange">Limited Time: Get 1 Month Free with Pro</span>
            <Sparkles className="h-5 w-5 text-attitude-orange animate-spin-slow" />
          </div>

          <div className="mb-8 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 backdrop-blur-sm border border-primary/20">
            <Star className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-primary">AI-Powered Flight Training</span>
          </div>

          <h1 className="text-6xl md:text-7xl lg:text-8xl font-bold text-foreground mb-6 tracking-tight text-balance">
            Master the skies with{" "}
            <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-gradient">
              FlightMentor
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-3xl mx-auto leading-relaxed text-balance">
            Your AI-powered flight instructor. Practice checkrides, master ATC communications, and ace your FAA exam
            with confidence.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Button
              size="lg"
              className="text-lg px-8 py-6 h-auto shadow-lg hover:shadow-xl transition-all group btn-blue"
              onClick={() => router.push("/dashboard")}
            >
              Start Training Free
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button
              size="lg"
              className="text-lg px-8 py-6 h-auto shadow-lg hover:shadow-xl transition-all group btn-orange"
              onClick={() => {
                document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })
              }}
            >
              Learn More
            </Button>
          </div>

          <div className="flex items-center justify-center gap-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              <span>Instant access</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-32 px-6 relative bg-background">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-20">
            <h2 className="text-5xl md:text-6xl font-bold text-foreground mb-6 tracking-tight text-balance">
              Everything you need to succeed
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Comprehensive training tools designed by pilots, for pilots
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<FileCheck className="h-8 w-8" />}
              title="Checkride Practice"
              description="Realistic oral exam scenarios with instant feedback. Practice with an AI examiner that adapts to your skill level."
              delay={0}
              accentColor="blue"
            />
            <FeatureCard
              icon={<Radio className="h-8 w-8" />}
              title="ATC Communications"
              description="Master radio communications with realistic ATC scenarios. Build confidence before your first solo."
              delay={100}
              accentColor="orange"
            />
            <FeatureCard
              icon={<BookOpen className="h-8 w-8" />}
              title="Flight Knowledge"
              description="Get instant answers to any aviation question. Your personal flight instructor, available 24/7."
              delay={200}
              accentColor="blue"
            />
          </div>
        </div>
      </section>

      <section className="py-32 px-6 bg-primary/5 relative">
        <div className="container mx-auto max-w-7xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <StatCard
              icon={<FileCheck className="h-10 w-10" />}
              title="Authentic Checkride Questions"
              description="from a DPE inspired AI"
              accentColor="blue"
            />
            <StatCard
              icon={<Radio className="h-10 w-10" />}
              title="Real World ATC Radio"
              description="Communications Practice before your first solo and beyond."
              accentColor="orange"
            />
            <StatCard
              icon={<Users className="h-10 w-10" />}
              title="CFII/ATP Pilot Support"
              description="To Help Guide You Through This Life Changing Process"
              accentColor="blue"
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 px-6 relative bg-background">
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-5xl md:text-6xl font-bold text-foreground mb-6 tracking-tight text-balance">
            Ready to take flight?
          </h2>
          <p className="text-xl text-muted-foreground mb-12 leading-relaxed">
            Join thousands of student pilots who are training smarter with FlightMentor
          </p>
          <Button
            size="lg"
            className="text-lg px-8 py-6 h-auto shadow-lg hover:shadow-xl transition-all group btn-orange"
            onClick={() => router.push("/dashboard")}
          >
            Get Started Now
            <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </section>
    </div>
  )
}

function FeatureCard({
  icon,
  title,
  description,
  delay,
  accentColor,
}: {
  icon: React.ReactNode
  title: string
  description: string
  delay: number
  accentColor: "blue" | "orange"
}) {
  const [isVisible, setIsVisible] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setIsVisible(true), delay)
        }
      },
      { threshold: 0.1 },
    )

    if (ref.current) {
      observer.observe(ref.current)
    }

    return () => observer.disconnect()
  }, [delay])

  const bgColor = accentColor === "blue" ? "bg-primary/10" : "bg-attitude-orange/10"
  const textColor = accentColor === "blue" ? "text-primary" : "text-attitude-orange"
  const borderColor = accentColor === "blue" ? "hover:border-primary/30" : "hover:border-attitude-orange/30"

  return (
    <div
      ref={ref}
      className={`group p-8 rounded-2xl bg-card border border-border ${borderColor} transition-all duration-500 hover:shadow-lg ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
      }`}
    >
      <div
        className={`w-16 h-16 rounded-2xl ${bgColor} flex items-center justify-center mb-6 ${textColor} group-hover:scale-110 transition-transform`}
      >
        {icon}
      </div>
      <h3 className="text-2xl font-bold text-foreground mb-4">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </div>
  )
}

function StatCard({
  icon,
  title,
  description,
  accentColor,
}: { icon: React.ReactNode; title: string; description: string; accentColor: "blue" | "orange" }) {
  const [isVisible, setIsVisible] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
        }
      },
      { threshold: 0.1 },
    )

    if (ref.current) {
      observer.observe(ref.current)
    }

    return () => observer.disconnect()
  }, [])

  const bgColor = accentColor === "blue" ? "bg-primary/10" : "bg-attitude-orange/10"
  const textColor = accentColor === "blue" ? "text-primary" : "text-attitude-orange"

  return (
    <div
      ref={ref}
      className={`text-center transition-all duration-700 ${isVisible ? "opacity-100 scale-100" : "opacity-0 scale-95"}`}
    >
      <div className={`w-20 h-20 rounded-2xl ${bgColor} flex items-center justify-center mb-6 ${textColor} mx-auto`}>
        {icon}
      </div>
      <div className="text-2xl md:text-3xl font-bold text-foreground mb-3">{title}</div>
      <div className="text-lg text-muted-foreground leading-relaxed">{description}</div>
    </div>
  )
}
