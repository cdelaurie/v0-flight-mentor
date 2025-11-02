"use client"

import { useState } from "react"
import type { User } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { useRouter } from "next/navigation"
import {
  Plane,
  UserIcon,
  Target,
  BookOpen,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Radio,
  FileCheck,
  Trophy,
} from "lucide-react"

interface OnboardingFlowProps {
  user: User
}

interface OnboardingData {
  experience_level: string
  license_type: string
  home_airport: string
  flight_hours: number
  goals: string
  preferred_modules: string[]
}

export function OnboardingFlow({ user }: OnboardingFlowProps) {
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState<OnboardingData>({
    experience_level: "",
    license_type: "",
    home_airport: "",
    flight_hours: 0,
    goals: "",
    preferred_modules: [],
  })
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const totalSteps = 4
  const progress = (currentStep / totalSteps) * 100

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleModuleToggle = (module: string) => {
    setFormData((prev) => ({
      ...prev,
      preferred_modules: prev.preferred_modules.includes(module)
        ? prev.preferred_modules.filter((m) => m !== module)
        : [...prev.preferred_modules, module],
    }))
  }

  const handleComplete = async () => {
    setIsLoading(true)
    try {
      const { error: profileError } = await supabase
        .from("profiles")
        .update({
          training_level: formData.experience_level,
          license_type: formData.license_type,
          home_airport: formData.home_airport,
          flight_hours: formData.flight_hours,
          goals: formData.goals,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id)

      if (profileError) throw profileError

      // Create initial progress records for selected modules
      const progressRecords = formData.preferred_modules.map((module) => ({
        user_id: user.id,
        module_type: module,
        total_questions_attempted: 0,
        total_questions_correct: 0,
        average_score: 0,
        best_score: 0,
        current_streak: 0,
        longest_streak: 0,
        last_activity: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }))

      if (progressRecords.length > 0) {
        const { error: progressError } = await supabase
          .from("user_progress")
          .upsert(progressRecords, { onConflict: "user_id,module_type" })

        if (progressError) throw progressError
      }

      router.push("/checkride-practice")
    } catch (error) {
      console.error("Error completing onboarding:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <Card className="glass-effect">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                <UserIcon className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="text-2xl font-bold">Welcome to FlightMentor!</CardTitle>
              <CardDescription>Let's get to know you better to personalize your training experience</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="experience">What's your current experience level?</Label>
                <Select
                  value={formData.experience_level}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, experience_level: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select your experience level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="student">Student Pilot</SelectItem>
                    <SelectItem value="private">Private Pilot</SelectItem>
                    <SelectItem value="instrument">Instrument Rated</SelectItem>
                    <SelectItem value="commercial">Commercial Pilot</SelectItem>
                    <SelectItem value="cfi">Certified Flight Instructor</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="license">Current License/Certificate</Label>
                <Select
                  value={formData.license_type}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, license_type: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select your license type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No License Yet</SelectItem>
                    <SelectItem value="student">Student Pilot Certificate</SelectItem>
                    <SelectItem value="sport">Sport Pilot</SelectItem>
                    <SelectItem value="recreational">Recreational Pilot</SelectItem>
                    <SelectItem value="private">Private Pilot</SelectItem>
                    <SelectItem value="instrument">Instrument Rating</SelectItem>
                    <SelectItem value="commercial">Commercial Pilot</SelectItem>
                    <SelectItem value="atp">Airline Transport Pilot</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="airport">Home Airport</Label>
                  <Input
                    id="airport"
                    placeholder="e.g., KORD"
                    value={formData.home_airport}
                    onChange={(e) => setFormData((prev) => ({ ...prev, home_airport: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hours">Flight Hours</Label>
                  <Input
                    id="hours"
                    type="number"
                    placeholder="0"
                    value={formData.flight_hours}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, flight_hours: Number.parseInt(e.target.value) || 0 }))
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        )

      case 2:
        return (
          <Card className="glass-effect">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center">
                <Target className="w-8 h-8 text-accent" />
              </div>
              <CardTitle className="text-2xl font-bold">What are your goals?</CardTitle>
              <CardDescription>Tell us what you want to achieve with FlightMentor</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="goals">Training Goals</Label>
                <Textarea
                  id="goals"
                  placeholder="e.g., Pass my private pilot checkride, improve ATC communications, prepare for instrument rating..."
                  value={formData.goals}
                  onChange={(e) => setFormData((prev) => ({ ...prev, goals: e.target.value }))}
                  rows={4}
                />
              </div>

              <div className="space-y-4">
                <Label>What would you like to focus on first?</Label>
                <div className="grid gap-3">
                  <div
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      formData.preferred_modules.includes("checkride-practice")
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                    onClick={() => handleModuleToggle("checkride-practice")}
                  >
                    <div className="flex items-center gap-3">
                      <FileCheck className="w-5 h-5 text-primary" />
                      <div>
                        <h3 className="font-medium">Checkride Practice</h3>
                        <p className="text-sm text-muted-foreground">Prepare for your practical exam</p>
                      </div>
                      {formData.preferred_modules.includes("checkride-practice") && (
                        <CheckCircle className="w-5 h-5 text-primary ml-auto" />
                      )}
                    </div>
                  </div>

                  <div
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      formData.preferred_modules.includes("atc-communications")
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                    onClick={() => handleModuleToggle("atc-communications")}
                  >
                    <div className="flex items-center gap-3">
                      <Radio className="w-5 h-5 text-primary" />
                      <div>
                        <h3 className="font-medium">ATC Communications</h3>
                        <p className="text-sm text-muted-foreground">Master radio phraseology and procedures</p>
                      </div>
                      {formData.preferred_modules.includes("atc-communications") && (
                        <CheckCircle className="w-5 h-5 text-primary ml-auto" />
                      )}
                    </div>
                  </div>

                  <div
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      formData.preferred_modules.includes("flight-knowledge")
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                    onClick={() => handleModuleToggle("flight-knowledge")}
                  >
                    <div className="flex items-center gap-3">
                      <BookOpen className="w-5 h-5 text-primary" />
                      <div>
                        <h3 className="font-medium">Flight Knowledge</h3>
                        <p className="text-sm text-muted-foreground">General aviation knowledge and regulations</p>
                      </div>
                      {formData.preferred_modules.includes("flight-knowledge") && (
                        <CheckCircle className="w-5 h-5 text-primary ml-auto" />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )

      case 3:
        return (
          <Card className="glass-effect">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center">
                <BookOpen className="w-8 h-8 text-secondary" />
              </div>
              <CardTitle className="text-2xl font-bold">How FlightMentor Works</CardTitle>
              <CardDescription>Learn about our AI-powered training system</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4">
                <div className="flex gap-4 p-4 bg-primary/5 rounded-lg">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-primary-foreground font-bold text-sm">1</span>
                  </div>
                  <div>
                    <h3 className="font-medium mb-1">Personalized Questions</h3>
                    <p className="text-sm text-muted-foreground">
                      Our AI adapts to your knowledge level and focuses on areas where you need improvement.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 p-4 bg-accent/5 rounded-lg">
                  <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-accent-foreground font-bold text-sm">2</span>
                  </div>
                  <div>
                    <h3 className="font-medium mb-1">Real-time Feedback</h3>
                    <p className="text-sm text-muted-foreground">
                      Get instant explanations and learn from your mistakes with detailed feedback.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 p-4 bg-secondary/5 rounded-lg">
                  <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-secondary-foreground font-bold text-sm">3</span>
                  </div>
                  <div>
                    <h3 className="font-medium mb-1">Track Progress</h3>
                    <p className="text-sm text-muted-foreground">
                      Monitor your improvement with detailed analytics and achievement badges.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-muted/50 rounded-lg">
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-accent" />
                  Pro Tips for Success
                </h3>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Practice regularly - even 10 minutes daily makes a difference</li>
                  <li>• Focus on understanding concepts, not just memorizing answers</li>
                  <li>• Use the explanations to learn from incorrect answers</li>
                  <li>• Track your weak areas and spend extra time on them</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        )

      case 4:
        return (
          <Card className="glass-effect">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                <Plane className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="text-2xl font-bold">Ready for Takeoff!</CardTitle>
              <CardDescription>Your personalized training plan is ready</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h3 className="font-medium">Your Training Summary:</h3>

                <div className="grid gap-3">
                  <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                    <span className="text-sm">Experience Level</span>
                    <Badge variant="secondary">{formData.experience_level}</Badge>
                  </div>

                  <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                    <span className="text-sm">License Type</span>
                    <Badge variant="secondary">{formData.license_type}</Badge>
                  </div>

                  <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                    <span className="text-sm">Flight Hours</span>
                    <Badge variant="secondary">{formData.flight_hours}</Badge>
                  </div>

                  <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                    <span className="text-sm">Selected Modules</span>
                    <div className="flex gap-1">
                      {formData.preferred_modules.map((module) => (
                        <Badge key={module} variant="outline" className="text-xs">
                          {module.replace("-", " ")}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-primary/5 rounded-lg">
                <h3 className="font-medium mb-2 text-primary">What's Next?</h3>
                <p className="text-sm text-muted-foreground">
                  We'll take you to your personalized dashboard where you can start training immediately. Your progress
                  will be tracked automatically, and you'll earn achievements as you improve.
                </p>
              </div>
            </CardContent>
          </Card>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium">
              Step {currentStep} of {totalSteps}
            </span>
            <span className="text-sm text-muted-foreground">{Math.round(progress)}% Complete</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Step Content */}
        <div className="mb-8">{renderStep()}</div>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 1}
            className="flex items-center gap-2 bg-transparent"
          >
            <ArrowLeft className="w-4 h-4" />
            Previous
          </Button>

          {currentStep < totalSteps ? (
            <Button
              onClick={handleNext}
              disabled={
                (currentStep === 1 && (!formData.experience_level || !formData.license_type)) ||
                (currentStep === 2 && formData.preferred_modules.length === 0)
              }
              className="flex items-center gap-2"
            >
              Next
              <ArrowRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button onClick={handleComplete} disabled={isLoading} className="flex items-center gap-2">
              {isLoading ? "Setting up..." : "Complete Setup"}
              <CheckCircle className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
