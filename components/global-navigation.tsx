"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/lib/auth-context"
import { createClient } from "@/lib/supabase/client"
import Image from "next/image"
import {
  Menu,
  X,
  User,
  Settings,
  HelpCircle,
  Mail,
  Shield,
  FileText,
  LogOut,
  Home,
  MessageSquare,
  FileCheck,
  Radio,
  Star,
  Users,
  LogIn,
  UserPlus,
  Crown,
} from "lucide-react"

export function GlobalNavigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [supabase, setSupabase] = useState<ReturnType<typeof createClient> | null>(null)
  const [isMobile, setIsMobile] = useState(false)
  const { toast } = useToast()
  const router = useRouter()
  const { user, profile, signOut } = useAuth()

  useEffect(() => {
    try {
      setSupabase(createClient())
    } catch (error) {
      console.error("Failed to initialize Supabase client:", error)
    }
  }, [])

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768 || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent))
    }
    checkMobile()
    window.addEventListener("resize", checkMobile)
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  useEffect(() => {
    const routesToPrefetch = [
      "/",
      "/dashboard",
      "/profile",
      "/settings",
      "/pricing",
      "/community",
      "/help",
      "/contact",
      "/privacy",
      "/terms",
      "/checklist",
    ]

    routesToPrefetch.forEach((route) => {
      router.prefetch(route)
    })
  }, [router])

  const handleNavigation = async (path: string) => {
    console.log("[v0] Navigating to:", path, isMobile ? "(mobile)" : "(desktop)")
    setIsMenuOpen(false)

    router.prefetch(path)

    const delay = isMobile ? 150 : 50
    await new Promise((resolve) => setTimeout(resolve, delay))

    router.push(path)
  }

  const handleSignOut = async () => {
    console.log("[v0] Sign out initiated from navigation")
    try {
      setIsMenuOpen(false)
      toast({
        title: "Signed out successfully",
        description: "You have been logged out of your account.",
      })
      await signOut()
      console.log("[v0] Sign out successful, redirecting")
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
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-2 h-10 w-10 hover:bg-primary/10"
              >
                {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>
              <Image
                src="/flightmentor-logo.svg"
                alt="FlightMentor"
                width={180}
                height={40}
                className="h-8 w-auto cursor-pointer"
                priority
                onClick={() => handleNavigation("/")}
              />
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1">
              <Button
                variant="ghost"
                onClick={() => handleNavigation("/?mode=ai-mentor")}
                className="gap-2 hover:bg-primary/10 hover:text-primary transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                FlightMentor
              </Button>
              <Button
                variant="ghost"
                onClick={() => handleNavigation("/?mode=checkride-practice")}
                className="gap-2 hover:bg-orange-600/10 hover:text-orange-600 transition-colors"
              >
                <FileCheck className="w-4 h-4" />
                Checkride Practice
              </Button>
              <Button
                variant="ghost"
                onClick={() => handleNavigation("/?mode=atc-communications")}
                className="gap-2 hover:bg-primary/10 hover:text-primary transition-colors"
              >
                <Radio className="w-4 h-4" />
                ATC Communications
              </Button>
              <Button
                variant="ghost"
                onClick={() => handleNavigation("/pricing")}
                className="gap-2 hover:bg-orange-600/10 hover:text-orange-600 transition-colors"
              >
                <Star className="w-4 h-4" />
                Pricing
              </Button>
              <Button
                variant="ghost"
                onClick={() => handleNavigation("/community")}
                className="gap-2 hover:bg-primary/10 hover:text-primary transition-colors"
              >
                <Users className="w-4 h-4" />
                Community
              </Button>
              <Button
                variant="ghost"
                onClick={() => handleNavigation("/help")}
                className="gap-2 hover:bg-orange-600/10 hover:text-orange-600 transition-colors"
              >
                <HelpCircle className="w-4 h-4" />
                Help
              </Button>
            </nav>

            {/* Auth Buttons / User Info */}
            <div className="flex items-center gap-2">
              {!user ? (
                <>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation("/login")}
                    className="hidden sm:flex gap-2 hover:bg-primary/10"
                  >
                    <LogIn className="w-4 h-4" />
                    Log In
                  </Button>
                  <Button
                    onClick={() => handleNavigation("/create-account")}
                    className="gap-2 bg-primary hover:bg-primary/90"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span className="hidden sm:inline">Sign Up Free</span>
                    <span className="sm:hidden">Sign Up</span>
                  </Button>
                </>
              ) : (
                <>
                  <div className="hidden lg:flex items-center gap-3 mr-2">
                    <span className="text-sm text-muted-foreground">Welcome back!</span>
                    {profile?.subscription_tier && profile.subscription_tier !== "free" && (
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-primary/10 to-orange-600/10 border border-primary/20">
                        <Crown className="w-3.5 h-3.5 text-primary" />
                        <span className="text-xs font-semibold text-primary capitalize">
                          {profile.subscription_tier}
                        </span>
                      </div>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation("/profile")}
                    className="gap-2 hover:bg-primary/10"
                  >
                    <User className="w-4 h-4" />
                    <span className="hidden sm:inline">Profile</span>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Spacer to prevent content from going under fixed header */}
      <div className="h-16" />

      {isMenuOpen && (
        <>
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40" onClick={() => setIsMenuOpen(false)} />

          <Card className="fixed top-20 left-4 z-60 w-80 max-h-[calc(100vh-6rem)] overflow-y-auto glass-effect shadow-xl animate-fade-in">
            <CardContent className="p-6">
              <div className="grid gap-2">
                {/* Navigation */}
                <div className="mb-4">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-2">
                    Navigation
                  </h3>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation("/")}
                    className="justify-start gap-3 h-10 text-sm font-medium w-full mb-1 hover:bg-primary/5 hover:text-primary transition-colors"
                  >
                    <Home className="w-4 h-4" />
                    Home
                  </Button>
                  {user && (
                    <Button
                      variant="ghost"
                      onClick={() => handleNavigation("/dashboard")}
                      className="justify-start gap-3 h-10 text-sm font-medium w-full mb-1 hover:bg-primary/5 hover:text-primary transition-colors"
                    >
                      <User className="w-4 h-4" />
                      Dashboard
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation("/pricing")}
                    className="justify-start gap-3 h-10 text-sm font-medium w-full mb-1 hover:bg-primary/5 hover:text-primary transition-colors"
                  >
                    <Star className="w-4 h-4" />
                    Pricing
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation("/community")}
                    className="justify-start gap-3 h-10 text-sm font-medium w-full mb-4 hover:bg-primary/5 hover:text-primary transition-colors"
                  >
                    <Users className="w-4 h-4" />
                    Community
                  </Button>

                  {/* Training Section */}
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-2">
                    Training
                  </h3>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation("/?mode=ai-mentor")}
                    className="justify-start gap-3 h-11 text-sm font-medium w-full mb-1 hover:bg-primary/5 hover:text-primary transition-colors"
                  >
                    <MessageSquare className="w-5 h-5" />
                    FlightMentor
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation("/?mode=checkride-practice")}
                    className="justify-start gap-3 h-11 text-sm font-medium w-full mb-1 hover:bg-orange-600/5 hover:text-orange-600 transition-colors"
                  >
                    <FileCheck className="w-5 h-5" />
                    Checkride Practice
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation("/?mode=atc-communications")}
                    className="justify-start gap-3 h-11 text-sm font-medium w-full mb-1 hover:bg-primary/5 hover:text-primary transition-colors"
                  >
                    <Radio className="w-5 h-5" />
                    ATC Communications
                  </Button>
                  {user && (
                    <Button
                      variant="ghost"
                      onClick={() => handleNavigation("/checklist")}
                      className="justify-start gap-3 h-11 text-sm font-medium w-full hover:bg-orange-600/5 hover:text-orange-600 transition-colors"
                    >
                      <FileCheck className="w-5 h-5" />
                      Checkride Checklist
                    </Button>
                  )}
                </div>

                <Separator className="my-2" />

                {user ? (
                  <>
                    {/* Account Section */}
                    <div className="mb-4">
                      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-2">
                        Account
                      </h3>
                      <Button
                        variant="ghost"
                        onClick={() => handleNavigation("/profile")}
                        className="justify-start gap-3 h-10 text-sm font-medium w-full hover:bg-primary/5 hover:text-primary transition-colors"
                      >
                        <User className="w-4 h-4" />
                        Profile
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => handleNavigation("/settings")}
                        className="justify-start gap-3 h-10 text-sm font-medium w-full hover:bg-primary/5 hover:text-primary transition-colors"
                      >
                        <Settings className="w-4 h-4" />
                        Settings
                      </Button>
                    </div>

                    <Separator className="my-2" />
                  </>
                ) : (
                  <>
                    {/* Auth Buttons for non-logged in users */}
                    <div className="mb-4">
                      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-2">
                        Get Started
                      </h3>
                      <Button
                        variant="ghost"
                        onClick={() => handleNavigation("/login")}
                        className="justify-start gap-3 h-10 text-sm font-medium w-full mb-2 hover:bg-primary/5 hover:text-primary transition-colors"
                      >
                        <LogIn className="w-4 h-4" />
                        Log In
                      </Button>
                      <Button
                        onClick={() => handleNavigation("/create-account")}
                        className="justify-start gap-3 h-10 text-sm font-medium w-full"
                      >
                        <UserPlus className="w-4 h-4" />
                        Sign Up Free
                      </Button>
                    </div>

                    <Separator className="my-2" />
                  </>
                )}

                {/* Support Section */}
                <div className="mb-4">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-2">
                    Support
                  </h3>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation("/help")}
                    className="justify-start gap-3 h-10 text-sm font-medium w-full hover:bg-primary/5 hover:text-primary transition-colors"
                  >
                    <HelpCircle className="w-4 h-4" />
                    Help Center
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation("/contact")}
                    className="justify-start gap-3 h-10 text-sm font-medium w-full hover:bg-primary/5 hover:text-primary transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                    Contact Us
                  </Button>
                </div>

                <Separator className="my-2" />

                {/* Legal Section */}
                <div className="mb-4">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-2">
                    Legal
                  </h3>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation("/privacy")}
                    className="justify-start gap-3 h-10 text-sm font-medium w-full hover:bg-primary/5 hover:text-primary transition-colors"
                  >
                    <Shield className="w-4 h-4" />
                    Privacy Policy
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation("/terms")}
                    className="justify-start gap-3 h-10 text-sm font-medium w-full hover:bg-primary/5 hover:text-primary transition-colors"
                  >
                    <FileText className="w-4 h-4" />
                    Terms of Service
                  </Button>
                </div>

                {user && (
                  <>
                    <Separator className="my-2" />

                    {/* Sign Out */}
                    <Button
                      variant="ghost"
                      onClick={handleSignOut}
                      className="justify-start gap-3 h-10 text-sm font-medium w-full text-destructive hover:text-destructive hover:bg-destructive/5 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </>
  )
}
