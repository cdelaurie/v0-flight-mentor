"use client"

import { useEffect, useState } from "react"
import type { User } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { GlobalNavigation } from "@/components/global-navigation"
import { Trophy, Target, TrendingUp, Award, BookOpen, Radio, FileCheck, Zap, Calendar, BarChart3 } from "lucide-react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface UserProgress {
  module_type: string
  total_questions_attempted: number
  total_questions_correct: number
  average_score: number
  best_score: number
  current_streak: number
  longest_streak: number
  last_activity: string
  sessions_count: number
}

interface DashboardContentProps {
  user?: User | null // Made user optional to handle no-auth case
}

export function DashboardContent({ user }: DashboardContentProps) {
  const [progress, setProgress] = useState<UserProgress[]>([])
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState<any>(null)
  const supabase = createClient()

  useEffect(() => {
    async function fetchData() {
      try {
        if (user?.id) {
          // Fetch user profile
          const { data: profileData } = await supabase.from("profiles").select("*").eq("id", user.id).single()
          setProfile(profileData)

          // Fetch user progress
          const { data: progressData } = await supabase
            .from("user_progress")
            .select("*")
            .eq("user_id", user.id)
            .order("last_activity", { ascending: false })

          setProgress(progressData || [])
        } else {
          setProfile({ first_name: "Demo User" })
          setProgress([
            {
              module_type: "atc-communications",
              total_questions_attempted: 45,
              total_questions_correct: 38,
              average_score: 84.4,
              best_score: 95.0,
              current_streak: 7,
              longest_streak: 12,
              last_activity: "2024-01-15",
              sessions_count: 8,
            },
            {
              module_type: "checkride-practice",
              total_questions_attempted: 32,
              total_questions_correct: 26,
              average_score: 81.3,
              best_score: 90.0,
              current_streak: 3,
              longest_streak: 8,
              last_activity: "2024-01-14",
              sessions_count: 5,
            },
            {
              module_type: "flight-knowledge",
              total_questions_attempted: 28,
              total_questions_correct: 24,
              average_score: 85.7,
              best_score: 92.0,
              current_streak: 5,
              longest_streak: 9,
              last_activity: "2024-01-13",
              sessions_count: 6,
            },
          ])
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [user?.id, supabase]) // Updated dependency to handle optional user

  const totalQuestions = progress.reduce((sum, p) => sum + p.total_questions_attempted, 0)
  const totalCorrect = progress.reduce((sum, p) => sum + p.total_questions_correct, 0)
  const overallAccuracy = totalQuestions > 0 ? (totalCorrect / totalQuestions) * 100 : 0
  const totalSessions = progress.reduce((sum, p) => sum + p.sessions_count, 0)
  const maxStreak = Math.max(...progress.map((p) => p.longest_streak), 0)

  const moduleIcons = {
    "atc-communications": Radio,
    "checkride-practice": FileCheck,
    "flight-knowledge": BookOpen,
  }

  const moduleNames = {
    "atc-communications": "ATC Communications",
    "checkride-practice": "Checkride Practice",
    "flight-knowledge": "Flight Knowledge",
  }

  // Sample chart data - in real app this would come from training_sessions
  const chartData = [
    { name: "Week 1", score: 65 },
    { name: "Week 2", score: 72 },
    { name: "Week 3", score: 78 },
    { name: "Week 4", score: 85 },
    { name: "Week 5", score: 88 },
    { name: "Week 6", score: 92 },
  ]

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <GlobalNavigation />

      <div className="container mx-auto px-6 py-8 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Welcome back, {profile?.first_name || "Pilot"}!</h1>
          <p className="text-muted-foreground">Track your flight training progress and achievements</p>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="glass-effect">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Overall Accuracy</CardTitle>
              <Target className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">{overallAccuracy.toFixed(1)}%</div>
              <Progress value={overallAccuracy} className="mt-2" />
            </CardContent>
          </Card>

          <Card className="glass-effect">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Questions Answered</CardTitle>
              <BookOpen className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-accent">{totalQuestions}</div>
              <p className="text-xs text-muted-foreground mt-1">{totalCorrect} correct answers</p>
            </CardContent>
          </Card>

          <Card className="glass-effect">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Training Sessions</CardTitle>
              <Calendar className="h-4 w-4 text-chart-3" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-chart-3">{totalSessions}</div>
              <p className="text-xs text-muted-foreground mt-1">Total completed</p>
            </CardContent>
          </Card>

          <Card className="glass-effect">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Best Streak</CardTitle>
              <Zap className="h-4 w-4 text-secondary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-secondary">{maxStreak}</div>
              <p className="text-xs text-muted-foreground mt-1">Consecutive correct</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Progress Chart */}
          <Card className="lg:col-span-2 glass-effect">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Performance Trend
              </CardTitle>
              <CardDescription>Your progress over the last 6 weeks</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="hsl(var(--primary))"
                    strokeWidth={3}
                    dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Achievements */}
          <Card className="glass-effect">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-accent" />
                Achievements
              </CardTitle>
              <CardDescription>Your recent milestones</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Award className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">First Solo</p>
                  <p className="text-sm text-muted-foreground">Completed 100 questions</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                  <Zap className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <p className="font-medium">Hot Streak</p>
                  <p className="text-sm text-muted-foreground">10 correct in a row</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center">
                  <Radio className="h-5 w-5 text-secondary" />
                </div>
                <div>
                  <p className="font-medium">Radio Master</p>
                  <p className="text-sm text-muted-foreground">ATC communications expert</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Module Progress */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {progress.map((module) => {
            const IconComponent = moduleIcons[module.module_type as keyof typeof moduleIcons] || BookOpen
            const moduleName = moduleNames[module.module_type as keyof typeof moduleNames] || module.module_type

            return (
              <Card key={module.module_type} className="glass-effect">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <IconComponent className="h-5 w-5 text-primary" />
                    {moduleName}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Average Score</span>
                    <Badge variant="secondary" className="bg-primary/10 text-primary">
                      {module.average_score.toFixed(1)}%
                    </Badge>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Best Score</span>
                    <Badge variant="secondary" className="bg-accent/10 text-accent">
                      {module.best_score.toFixed(1)}%
                    </Badge>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Current Streak</span>
                    <Badge variant="outline">{module.current_streak}</Badge>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Questions</span>
                    <span className="text-sm font-medium">
                      {module.total_questions_correct}/{module.total_questions_attempted}
                    </span>
                  </div>

                  <Progress
                    value={(module.total_questions_correct / module.total_questions_attempted) * 100}
                    className="mt-2"
                  />

                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full mt-4 bg-transparent"
                    onClick={() => {
                      if (module.module_type === "atc-communications") {
                        window.location.href = "/?mode=atc-communications"
                      } else if (module.module_type === "checkride-practice") {
                        window.location.href = "/?mode=checkride-practice"
                      } else {
                        window.location.href = "/"
                      }
                    }}
                  >
                    Continue Training
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Quick Actions */}
        <Card className="glass-effect">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Quick Actions
            </CardTitle>
            <CardDescription>Jump into your training modules</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button
                className="h-16 flex flex-col gap-2"
                onClick={() => (window.location.href = "/?mode=atc-communications")}
              >
                <Radio className="h-5 w-5" />
                ATC Practice
              </Button>

              <Button
                variant="secondary"
                className="h-16 flex flex-col gap-2"
                onClick={() => (window.location.href = "/?mode=checkride-practice")}
              >
                <FileCheck className="h-5 w-5" />
                Checkride Prep
              </Button>

              <Button
                variant="outline"
                className="h-16 flex flex-col gap-2 bg-transparent"
                onClick={() => (window.location.href = "/")}
              >
                <BookOpen className="h-5 w-5" />
                Flight Knowledge
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
