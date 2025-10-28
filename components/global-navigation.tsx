"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/lib/auth-context"
import { createClient } from "@/lib/supabase/client"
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
  Crown,
  Star,
  Users,
} from "lucide-react"

export function GlobalNavigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [supabase, setSupabase] = useState<ReturnType<typeof createClient> | null>(null)
  const [isMobile, setIsMobile] = useState(false)
  const { toast } = useToast()
  const router = useRouter()
  const { signOut } = useAuth()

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
      <div className="fixed top-4 left-4 z-50">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="p-2 h-10 w-10 hover:bg-primary/10 bg-background/80 backdrop-blur-sm border border-primary/20 transition-all duration-200"
        >
          {isMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </Button>
      </div>

      {isMenuOpen && (
        <>
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40" onClick={() => setIsMenuOpen(false)} />

          <Card className="fixed top-4 left-16 z-60 w-80 max-h-[calc(100vh-2rem)] overflow-y-auto glass-effect border-primary/20 animate-fade-in">
            <CardContent className="p-4">
              <div className="grid gap-2">
                {/* Navigation */}
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-muted-foreground mb-2 px-2">Navigation</h3>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation("/")}
                    className="justify-start gap-3 h-10 text-sm font-medium w-full mb-2"
                  >
                    <Home className="w-4 h-4" />
                    Home
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation("/dashboard")}
                    className="justify-start gap-3 h-10 text-sm font-medium w-full mb-2"
                  >
                    <User className="w-4 h-4" />
                    Dashboard
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation("/pricing")}
                    className="justify-start gap-3 h-10 text-sm font-medium w-full mb-2"
                  >
                    <Star className="w-4 h-4" />
                    Pricing
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation("/community")}
                    className="justify-start gap-3 h-10 text-sm font-medium w-full mb-2"
                  >
                    <Users className="w-4 h-4" />
                    Community
                  </Button>
                  <h3 className="text-sm font-semibold text-muted-foreground mb-2 px-2">Training</h3>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation("/")}
                    className="justify-start gap-3 h-12 text-base font-medium w-full mb-2"
                  >
                    <MessageSquare className="w-5 h-5" />
                    AI Flight Mentor
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation("/?mode=checkride-practice")}
                    className="justify-start gap-3 h-12 text-base font-medium w-full mb-2"
                  >
                    <FileCheck className="w-5 h-5" />
                    Checkride Practice
                    <Crown className="w-4 h-4 ml-auto text-primary" />
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation("/?mode=atc-communications")}
                    className="justify-start gap-3 h-12 text-base font-medium w-full mb-2"
                  >
                    <Radio className="w-5 h-5" />
                    ATC Communications
                    <Crown className="w-4 h-4 ml-auto text-primary" />
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation("/checklist")}
                    className="justify-start gap-3 h-12 text-base font-medium w-full"
                  >
                    <FileCheck className="w-5 h-5" />
                    Checkride Checklist
                  </Button>
                </div>

                <Separator className="my-2" />

                {/* Account Section */}
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-muted-foreground mb-2 px-2">Account</h3>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation("/profile")}
                    className="justify-start gap-3 h-10 text-sm font-medium w-full"
                  >
                    <User className="w-4 h-4" />
                    Profile
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation("/settings")}
                    className="justify-start gap-3 h-10 text-sm font-medium w-full"
                  >
                    <Settings className="w-4 h-4" />
                    Settings
                  </Button>
                </div>

                <Separator className="my-2" />

                {/* Support Section */}
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-muted-foreground mb-2 px-2">Support</h3>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation("/help")}
                    className="justify-start gap-3 h-10 text-sm font-medium w-full"
                  >
                    <HelpCircle className="w-4 h-4" />
                    Help Center
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation("/contact")}
                    className="justify-start gap-3 h-10 text-sm font-medium w-full"
                  >
                    <Mail className="w-4 h-4" />
                    Contact Us
                  </Button>
                </div>

                <Separator className="my-2" />

                {/* Legal Section */}
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-muted-foreground mb-2 px-2">Legal</h3>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation("/privacy")}
                    className="justify-start gap-3 h-10 text-sm font-medium w-full"
                  >
                    <Shield className="w-4 h-4" />
                    Privacy Policy
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => handleNavigation("/terms")}
                    className="justify-start gap-3 h-10 text-sm font-medium w-full"
                  >
                    <FileText className="w-4 h-4" />
                    Terms of Service
                  </Button>
                </div>

                <Separator className="my-2" />

                {/* Sign Out */}
                <Button
                  variant="ghost"
                  onClick={handleSignOut}
                  className="justify-start gap-3 h-10 text-sm font-medium w-full text-destructive hover:text-destructive"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </>
  )
}
