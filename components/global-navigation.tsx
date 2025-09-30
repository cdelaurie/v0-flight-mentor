"use client"

import { useState } from "react"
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
} from "lucide-react"

export function GlobalNavigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const supabase = createClient()
  const { toast } = useToast()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    setIsMenuOpen(false)
    toast({
      title: "Signed out successfully",
      description: "You have been logged out of your account.",
    })
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        className="fixed top-4 left-4 z-50 p-2 h-10 w-10 hover:bg-primary/10 bg-background/80 backdrop-blur-sm border border-primary/20"
      >
        {isMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
      </Button>

      {isMenuOpen && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40" onClick={() => setIsMenuOpen(false)} />

          {/* Menu Card */}
          <Card className="fixed top-16 left-4 z-50 w-80 glass-effect border-primary/20 animate-fade-in">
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
                  <h3 className="text-sm font-semibold text-muted-foreground mb-2 px-2">Training</h3>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      window.location.href = "/"
                      setIsMenuOpen(false)
                    }}
                    className="justify-start gap-3 h-12 text-base font-medium w-full"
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
                    className="justify-start gap-3 h-12 text-base font-medium w-full"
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
                    className="justify-start gap-3 h-12 text-base font-medium w-full"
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
