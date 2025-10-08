"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/hooks/use-toast"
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
  const { toast } = useToast()

  useEffect(() => {
    try {
      setSupabase(createClient())
    } catch (error) {
      console.error("Failed to initialize Supabase client:", error)
    }
  }, [])

  const handleSignOut = async () => {
    if (!supabase) return

    console.log("[v0] Sign out initiated from navigation")
    try {
      await supabase.auth.signOut()
      setIsMenuOpen(false)
      console.log("[v0] Sign out successful, reloading page")
      toast({
        title: "Signed out successfully",
        description: "You have been logged out of your account.",
      })
      // Reload the page to clear all state and ensure clean sign-in
      setTimeout(() => {
        window.location.href = "/"
      }, 500)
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
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        className="fixed top-4 left-4 z-50 p-2 h-10 w-10 hover:bg-primary/10 bg-background/80 backdrop-blur-sm border border-primary/20 transition-all duration-200"
      >
        {isMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
      </Button>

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
                    onClick={() => {
                      window.location.href = "/"
                      setIsMenuOpen(false)
                    }}
                    className="justify-start gap-3 h-10 text-sm font-medium w-full mb-2"
                  >
                    <Home className="w-4 h-4" />
                    Home
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      window.location.href = "/dashboard"
                      setIsMenuOpen(false)
                    }}
                    className="justify-start gap-3 h-10 text-sm font-medium w-full mb-2"
                  >
                    <User className="w-4 h-4" />
                    Dashboard
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      window.location.href = "/pricing"
                      setIsMenuOpen(false)
                    }}
                    className="justify-start gap-3 h-10 text-sm font-medium w-full mb-2"
                  >
                    <Star className="w-4 h-4" />
                    Pricing
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      window.location.href = "/community"
                      setIsMenuOpen(false)
                    }}
                    className="justify-start gap-3 h-10 text-sm font-medium w-full mb-2"
                  >
                    <Users className="w-4 h-4" />
                    Community
                  </Button>
                  <h3 className="text-sm font-semibold text-muted-foreground mb-2 px-2">Training</h3>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      window.location.href = "/"
                      setIsMenuOpen(false)
                    }}
                    className="justify-start gap-3 h-12 text-base font-medium w-full mb-2"
                  >
                    <MessageSquare className="w-5 h-5" />
                    AI Flight Mentor
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      window.location.href = "/?mode=checkride-practice"
                      setIsMenuOpen(false)
                    }}
                    className="justify-start gap-3 h-12 text-base font-medium w-full mb-2"
                  >
                    <FileCheck className="w-5 h-5" />
                    Checkride Practice
                    <Crown className="w-4 h-4 ml-auto text-primary" />
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      window.location.href = "/?mode=atc-communications"
                      setIsMenuOpen(false)
                    }}
                    className="justify-start gap-3 h-12 text-base font-medium w-full mb-2"
                  >
                    <Radio className="w-5 h-5" />
                    ATC Communications
                    <Crown className="w-4 h-4 ml-auto text-primary" />
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      window.location.href = "/checklist"
                      setIsMenuOpen(false)
                    }}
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
                    onClick={() => {
                      window.location.href = "/profile"
                      setIsMenuOpen(false)
                    }}
                    className="justify-start gap-3 h-10 text-sm font-medium w-full"
                  >
                    <User className="w-4 h-4" />
                    Profile
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      window.location.href = "/settings"
                      setIsMenuOpen(false)
                    }}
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
                    onClick={() => {
                      window.location.href = "/help"
                      setIsMenuOpen(false)
                    }}
                    className="justify-start gap-3 h-10 text-sm font-medium w-full"
                  >
                    <HelpCircle className="w-4 h-4" />
                    Help Center
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      window.location.href = "/contact"
                      setIsMenuOpen(false)
                    }}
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
                    onClick={() => {
                      window.location.href = "/privacy"
                      setIsMenuOpen(false)
                    }}
                    className="justify-start gap-3 h-10 text-sm font-medium w-full"
                  >
                    <Shield className="w-4 h-4" />
                    Privacy Policy
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      window.location.href = "/terms"
                      setIsMenuOpen(false)
                    }}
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
