"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import type { User } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { GlobalNavigation } from "@/components/global-navigation"
import {
  Target,
  TrendingUp,
  BookOpen,
  Radio,
  FileCheck,
  Zap,
  Calendar,
  BarChart3,
  Flame,
  CheckCircle2,
  Clock,
  ArrowRight,
} from "lucide-react"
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

interface DailyChallenge {
  id: string
  title: string
  description: string
  target: number
  current: number
  reward: string
  completed: boolean
}

interface RecentActivity {
  id: string
  type: string
  description: string
  timestamp: string
  score?: number
}

interface DashboardContentProps {
  user?: User | null
  profile: {
    id: string
    email: string
    subscription_tier: "free" | "premium" | "pro" | "elite"
    first_name?: string
    last_name?: string
    full_name?: string
    phone?: string
    username?: string
    training_level: string
  } | null
}

export function DashboardContent({ user, profile: globalProfile }: DashboardContentProps) {
  const router = useRouter()
  const [progress, setProgress] = useState<UserProgress[]>([])
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState<any>(globalProfile)
  const [dailyChallenges, setDailyChallenges] = useState<DailyChallenge[]>([])
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
  const [usageStats, setUsageStats] = useState<any>(null)
  const supabase = createClient()

  useEffect(() => {
    async function fetchData() {
      try {
        if (user?.id) {
          if (!globalProfile) {
            const { data: profileData } = await supabase.from("profiles").select("*").eq("id", user.id).single()
            setProfile(profileData)
          }

          const { data: progressData } = await supabase
            .from("user_progress")
            .select("*")
            .eq("user_id", user.id)
            .order("last_activity", { ascending: false })

          setProgress(progressData || [])

          const today = new Date().toISOString().split("T")[0]
          const { data: qaUsage } = await supabase
            .from("qa_usage")
            .select("questions_asked")
            .eq("user_id", user.id)
            .eq("usage_date", today)
            .single()

          const { data: checkrideUsage } = await supabase
            .from("checkride_usage")
            .select("*")
            .eq("user_id", user.id)
            .eq("usage_date", today)
            .single()

          const { data: atcUsage } = await supabase
            .from("atc_usage")
            .select("questions_asked")
            .eq("user_id", user.id)
            .eq("usage_date", today)
            .single()

          setUsageStats({
            qa: qaUsage?.questions_asked || 0,
            checkride: checkrideUsage?.hints_used || 0,
            atc: atcUsage?.questions_asked || 0,
          })

          const challenges = generateDailyChallenges(profile, progressData || [], {
            qa: qaUsage?.questions_asked || 0,
            checkride: checkrideUsage?.hints_used || 0,
            atc: atcUsage?.questions_asked || 0,
          })
          setDailyChallenges(challenges)

          const { data: recentQuestions } = await supabase
            .from("checkride_question_history")
            .select("*")
            .eq("user_id", user.id)
            .order("asked_at", { ascending: false })
            .limit(5)

          const activities: RecentActivity[] = (recentQuestions || []).map((q: any) => ({
            id: q.id,
            type: q.question_type,
            description: `Answered ${q.question_type} question on ${q.question_topic}`,
            timestamp: q.asked_at,
            score: q.performance_score,
          }))

          setRecentActivity(activities)
        } else {
          setProfile({ first_name: "Demo User", training_level: "student", subscription_tier: "free" })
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
          ])
          setDailyChallenges([
            {
              id: "1",
              title: "Morning Briefing",
              description: "Answer 5 questions correctly",
              target: 5,
              current: 2,
              reward: "+10 XP",
              completed: false,
            },
            {
              id: "2",
              title: "Perfect Landing",
              description: "Get 3 questions right in a row",
              target: 3,
              current: 1,
              reward: "+15 XP",
              completed: false,
            },
          ])
          setRecentActivity([
            {
              id: "1",
              type: "oral",
              description: "Answered oral question on Weather Theory",
              timestamp: new Date().toISOString(),
              score: 85,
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
  }, [user?.id, supabase, globalProfile])

  function generateDailyChallenges(profile: any, progress: UserProgress[], usage: any): DailyChallenge[] {
    const challenges: DailyChallenge[] = []
    const trainingLevel = profile?.training_level || "student"

    const questionGoal = trainingLevel === "student" ? 5 : trainingLevel === "private" ? 10 : 15
    const totalToday = usage.qa + usage.checkride + usage.atc
    challenges.push({
      id: "daily-questions",
      title: "Daily Flight Briefing",
      description: `Answer ${questionGoal} questions today`,
      target: questionGoal,
      current: totalToday,
      reward: "+20 XP",
      completed: totalToday >= questionGoal,
    })

    const avgAccuracy =
      progress.length > 0 ? progress.reduce((sum, p) => sum + p.average_score, 0) / progress.length : 0
    challenges.push({
      id: "accuracy-boost",
      title: "Precision Flying",
      description: "Maintain 85% accuracy today",
      target: 85,
      current: Math.round(avgAccuracy),
      reward: "+25 XP",
      completed: avgAccuracy >= 85,
    })

    const maxStreak = Math.max(...progress.map((p) => p.current_streak), 0)
    challenges.push({
      id: "streak-master",
      title: "Hot Streak",
      description: "Get 5 correct answers in a row",
      target: 5,
      current: maxStreak,
      reward: "+30 XP",
      completed: maxStreak >= 5,
    })

    const weakestModule = progress.sort((a, b) => a.average_score - b.average_score)[0]
    if (weakestModule) {
      challenges.push({
        id: "module-focus",
        title: "Skill Builder",
        description: `Practice ${weakestModule.module_type.replace("-", " ")}`,
        target: 3,
        current: 0,
        reward: "+15 XP",
        completed: false,
      })
    }

    return challenges
  }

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

  const chartData =
    progress.length > 0
      ? progress
          .slice(0, 6)
          .reverse()
          .map((p, i) => ({
            name: `Session ${i + 1}`,
            score: p.average_score,
          }))
      : [
          { name: "Week 1", score: 65 },
          { name: "Week 2", score: 72 },
          { name: "Week 3", score: 78 },
          { name: "Week 4", score: 85 },
          { name: "Week 5", score: 88 },
          { name: "Week 6", score: 92 },
        ]

  const trainingLevels = ["student", "private", "instrument", "commercial", "cfi", "atp"]
  const currentLevelIndex = trainingLevels.indexOf(profile?.training_level || "student")
  const trainingProgress = ((currentLevelIndex + 1) / trainingLevels.length) * 100

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-primary border-t-transparent"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <GlobalNavigation />

      <div className="container mx-auto px-6 py-8 max-w-7xl">
        <div className="mb-10">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-4xl font-bold text-foreground mb-2 tracking-tight">
                Welcome back, {profile?.first_name || "Pilot"}!
              </h1>
              <p className="text-base text-muted-foreground leading-relaxed">
                Track your flight training progress and achievements
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="text-sm px-4 py-1.5 font-medium border-primary/30">
                {profile?.training_level?.toUpperCase() || "STUDENT"}
              </Badge>
              <Badge variant="secondary" className="text-sm px-4 py-1.5 font-medium bg-primary text-primary-foreground">
                {profile?.subscription_tier?.toUpperCase() || "FREE"} TIER
              </Badge>
            </div>
          </div>

          <div className="mt-6">
            <div className="flex items-center justify-between text-sm mb-3">
              <span className="text-muted-foreground font-medium">Training Progress</span>
              <span className="text-foreground font-semibold">
                {profile?.training_level?.charAt(0).toUpperCase() + profile?.training_level?.slice(1) || "Student"}{" "}
                Pilot
              </span>
            </div>
            <Progress value={trainingProgress} className="h-2.5" />
          </div>
        </div>

        <Card className="glass-effect mb-10 border shadow-sm hover-lift">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-xl">
              <Flame className="h-5 w-5 text-secondary" />
              Daily Challenges
            </CardTitle>
            <CardDescription className="text-base">
              Complete challenges to earn rewards and improve your skills
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dailyChallenges.map((challenge) => (
                <div
                  key={challenge.id}
                  className={`p-5 rounded-xl border transition-all ${
                    challenge.completed
                      ? "bg-primary/5 border-primary/30 shadow-sm"
                      : "bg-card border-border hover:border-primary/20"
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h4 className="font-semibold text-base flex items-center gap-2">
                        {challenge.title}
                        {challenge.completed && <CheckCircle2 className="h-4 w-4 text-primary" />}
                      </h4>
                      <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{challenge.description}</p>
                    </div>
                    <Badge variant="secondary" className="bg-secondary/10 text-secondary font-medium">
                      {challenge.reward}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground font-medium">Progress</span>
                      <span className="font-semibold text-foreground">
                        {challenge.current}/{challenge.target}
                      </span>
                    </div>
                    <Progress value={(challenge.current / challenge.target) * 100} className="h-2.5" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <Card className="glass-effect shadow-sm hover-lift border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold text-muted-foreground">Overall Accuracy</CardTitle>
              <Target className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{overallAccuracy.toFixed(1)}%</div>
              <Progress value={overallAccuracy} className="mt-3 h-2" />
            </CardContent>
          </Card>

          <Card className="glass-effect shadow-sm hover-lift border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold text-muted-foreground">Questions Answered</CardTitle>
              <BookOpen className="h-5 w-5 text-attitude-orange" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-attitude-orange">{totalQuestions}</div>
              <p className="text-sm text-muted-foreground mt-2 font-medium">{totalCorrect} correct answers</p>
            </CardContent>
          </Card>

          <Card className="glass-effect shadow-sm hover-lift border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold text-muted-foreground">Training Sessions</CardTitle>
              <Calendar className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{totalSessions}</div>
              <p className="text-sm text-muted-foreground mt-2 font-medium">Total completed</p>
            </CardContent>
          </Card>

          <Card className="glass-effect shadow-sm hover-lift border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Zap className="h-5 w-5 text-attitude-orange" />
                Best Streak
              </CardTitle>
              <CardDescription className="text-base">Consecutive correct answers</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-attitude-orange">{maxStreak}</div>
              <p className="text-sm text-muted-foreground mt-2 font-medium">Current streak</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
          <Card className="lg:col-span-2 glass-effect shadow-sm border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <TrendingUp className="h-5 w-5 text-primary" />
                Performance Trend
              </CardTitle>
              <CardDescription className="text-base">Your progress over recent sessions</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "0.75rem",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="hsl(var(--primary))"
                    strokeWidth={3}
                    dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 5 }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="glass-effect shadow-sm border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Clock className="h-5 w-5 text-attitude-orange" />
                Recent Activity
              </CardTitle>
              <CardDescription className="text-base">Your latest training sessions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentActivity.length > 0 ? (
                recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <FileCheck className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate leading-relaxed">{activity.description}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <p className="text-xs text-muted-foreground">
                          {new Date(activity.timestamp).toLocaleDateString()}
                        </p>
                        {activity.score && (
                          <Badge variant="secondary" className="text-xs bg-attitude-orange/10 text-attitude-orange">
                            {activity.score}%
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-10 text-muted-foreground">
                  <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-40" />
                  <p className="text-sm font-medium">No recent activity</p>
                  <p className="text-xs mt-1">Start training to see your progress here</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          {progress.map((module, index) => {
            const IconComponent = moduleIcons[module.module_type as keyof typeof moduleIcons] || BookOpen
            const moduleName = moduleNames[module.module_type as keyof typeof moduleNames] || module.module_type
            const isBlue = index % 2 === 0
            const accentColor = isBlue ? "hsl(var(--primary))" : "hsl(var(--attitude-orange))"

            return (
              <Card key={module.module_type} className="glass-effect shadow-sm hover-lift border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <IconComponent className="h-5 w-5" style={{ color: accentColor }} />
                    {moduleName}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground font-medium">Average Score</span>
                    <Badge
                      variant="secondary"
                      className="font-semibold"
                      style={{ backgroundColor: `${accentColor}15`, color: accentColor }}
                    >
                      {module.average_score.toFixed(1)}%
                    </Badge>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground font-medium">Best Score</span>
                    <Badge
                      variant="secondary"
                      className="font-semibold"
                      style={{ backgroundColor: `${accentColor}15`, color: accentColor }}
                    >
                      {module.best_score.toFixed(1)}%
                    </Badge>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground font-medium">Current Streak</span>
                    <Badge variant="outline" className="font-semibold">
                      {module.current_streak}
                    </Badge>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground font-medium">Questions</span>
                    <span className="text-sm font-semibold text-foreground">
                      {module.total_questions_correct}/{module.total_questions_attempted}
                    </span>
                  </div>

                  <Progress
                    value={(module.total_questions_correct / module.total_questions_attempted) * 100}
                    className="mt-2 h-2"
                  />

                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full mt-4 group transition-all bg-transparent"
                    style={{
                      borderColor: `${accentColor}30`,
                      color: accentColor,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = accentColor
                      e.currentTarget.style.color = "white"
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "transparent"
                      e.currentTarget.style.color = accentColor
                    }}
                    onClick={() => {
                      if (module.module_type === "atc-communications") {
                        router.push("/?mode=atc-communications")
                      } else if (module.module_type === "checkride-practice") {
                        router.push("/?mode=checkride-practice")
                      } else {
                        router.push("/")
                      }
                    }}
                  >
                    Continue Training
                    <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <Card className="glass-effect shadow-sm border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <BarChart3 className="h-5 w-5 text-primary" />
              Quick Actions
            </CardTitle>
            <CardDescription className="text-base">Jump into your training modules</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button
                className="h-20 flex flex-col gap-2 text-base font-semibold shadow-sm hover:shadow-md transition-all bg-primary hover:bg-primary/90 text-white"
                onClick={() => router.push("/?mode=atc-communications")}
              >
                <Radio className="h-6 w-6" />
                ATC Practice
              </Button>

              <Button
                className="h-20 flex flex-col gap-2 text-base font-semibold shadow-sm hover:shadow-md transition-all bg-attitude-orange hover:bg-attitude-orange/90 text-white"
                onClick={() => router.push("/?mode=checkride-practice")}
              >
                <FileCheck className="h-6 w-6" />
                Checkride Prep
              </Button>

              <Button
                className="h-20 flex flex-col gap-2 text-base font-semibold shadow-sm hover:shadow-md transition-all bg-primary hover:bg-primary/90 text-white"
                onClick={() => router.push("/")}
              >
                <BookOpen className="h-6 w-6" />
                Flight Knowledge
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
