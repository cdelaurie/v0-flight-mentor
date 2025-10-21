"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { MessageSquare, Plus, Send } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function CommunityPage() {
  const [showSuggestionForm, setShowSuggestionForm] = useState(false)
  const [suggestionText, setSuggestionText] = useState("")
  const [suggestionCategory, setSuggestionCategory] = useState("general")
  const [isSubmittingSuggestion, setIsSubmittingSuggestion] = useState(false)
  const [userName, setUserName] = useState("")
  const [userEmail, setUserEmail] = useState("")
  const { toast } = useToast()

  useEffect(() => {
    loadUserInfo()
  }, [])

  const loadUserInfo = async () => {
    try {
      const { createClient } = await import("@/lib/supabase/client")
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        // Get user profile for name
        const { data: profile } = await supabase.from("profiles").select("full_name, email").eq("id", user.id).single()

        setUserName(profile?.full_name || "Anonymous User")
        setUserEmail(profile?.email || user.email || "")
      }
    } catch (error) {
      console.error("[v0] Error loading user info:", error)
    }
  }

  const handleCreateSuggestion = async () => {
    if (!suggestionText.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter your suggestion",
        variant: "destructive",
      })
      return
    }

    try {
      setIsSubmittingSuggestion(true)

      // Send email via API
      const response = await fetch("/api/suggestions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: userName || "Anonymous User",
          email: userEmail || "no-reply@flightmentor.app",
          category: suggestionCategory,
          suggestion: suggestionText,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to submit suggestion")
      }

      toast({
        title: "Suggestion Submitted!",
        description: "Thank you for your feedback. We'll review your suggestion and get back to you.",
      })

      setSuggestionText("")
      setSuggestionCategory("general")
      setShowSuggestionForm(false)
    } catch (error) {
      console.error("[v0] Error submitting suggestion:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to submit suggestion",
        variant: "destructive",
      })
    } finally {
      setIsSubmittingSuggestion(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-primary to-secondary rounded-2xl shadow-lg mx-auto">
            <MessageSquare className="w-8 h-8 md:w-10 md:h-10 text-white" />
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-foreground">Share Your Ideas</h1>
          <p className="text-base md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Help us improve FlightMentor by sharing your suggestions and feedback
          </p>
        </div>

        {/* Feature Suggestions Section */}
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <CardTitle className="text-xl md:text-2xl flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 md:w-6 md:h-6 text-primary" />
                  Submit a Suggestion
                </CardTitle>
                <CardDescription className="mt-2">
                  Your suggestions are reviewed privately by our team. We value your feedback and will respond directly.
                </CardDescription>
              </div>
              {!showSuggestionForm && (
                <Button onClick={() => setShowSuggestionForm(true)} className="gap-2 w-full md:w-auto">
                  <Plus className="w-4 h-4" />
                  New Suggestion
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Suggestion Form */}
            {showSuggestionForm ? (
              <Card className="bg-muted/50">
                <CardContent className="pt-6 space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Category</label>
                    <Select value={suggestionCategory} onValueChange={setSuggestionCategory}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">General Feedback</SelectItem>
                        <SelectItem value="training">Training Features</SelectItem>
                        <SelectItem value="ui">User Interface</SelectItem>
                        <SelectItem value="content">Content & Questions</SelectItem>
                        <SelectItem value="bug">Bug Report</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Your Suggestion</label>
                    <Textarea
                      placeholder="What feature or improvement would you like to see? Be as detailed as you'd like..."
                      value={suggestionText}
                      onChange={(e) => setSuggestionText(e.target.value)}
                      rows={8}
                      className="resize-none"
                    />
                    <p className="text-xs text-muted-foreground">
                      We'll review your suggestion and respond to you at {userEmail || "your email"}
                    </p>
                  </div>

                  <div className="flex flex-col-reverse md:flex-row gap-2">
                    <Button
                      onClick={() => {
                        setShowSuggestionForm(false)
                        setSuggestionText("")
                        setSuggestionCategory("general")
                      }}
                      variant="outline"
                      disabled={isSubmittingSuggestion}
                      className="w-full md:w-auto"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleCreateSuggestion}
                      className="flex-1 gap-2"
                      disabled={isSubmittingSuggestion || !suggestionText.trim()}
                    >
                      <Send className="w-4 h-4" />
                      {isSubmittingSuggestion ? "Submitting..." : "Submit Suggestion"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="text-center py-12">
                <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg font-medium text-foreground mb-2">We Value Your Feedback</p>
                <p className="text-muted-foreground max-w-md mx-auto mb-6">
                  Your suggestions help us build a better training experience for pilots. Share your ideas and we'll
                  review them personally.
                </p>
                <Button onClick={() => setShowSuggestionForm(true)} className="gap-2">
                  <Plus className="w-4 h-4" />
                  Submit a Suggestion
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <div className="flex items-center justify-center w-10 h-10 bg-primary/10 rounded-lg flex-shrink-0">
                  <MessageSquare className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Private & Confidential</h3>
                  <p className="text-sm text-muted-foreground">
                    All suggestions are reviewed privately by our team and kept confidential.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <div className="flex items-center justify-center w-10 h-10 bg-primary/10 rounded-lg flex-shrink-0">
                  <Send className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Direct Response</h3>
                  <p className="text-sm text-muted-foreground">
                    We'll respond to your suggestions directly via email within 48 hours.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
