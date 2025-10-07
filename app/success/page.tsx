"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function SuccessPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [countdown, setCountdown] = useState(5)
  const sessionId = searchParams.get("session_id")

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          router.push("/")
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-orange-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4">
      <Card className="max-w-md w-full shadow-xl">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-green-600 dark:text-green-400" />
          </div>
          <CardTitle className="text-2xl font-bold">Thank You for Your Purchase!</CardTitle>
          <CardDescription className="text-base">
            Your subscription has been successfully activated. Welcome to FlightMentor Premium!
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 space-y-2">
            <h3 className="font-semibold text-blue-900 dark:text-blue-100">What's Next?</h3>
            <ul className="space-y-1 text-sm text-blue-800 dark:text-blue-200">
              <li>• Access unlimited AI-powered flight training</li>
              <li>• Practice with realistic checkride scenarios</li>
              <li>• Master ATC communications</li>
              <li>• Track your progress and improvement</li>
            </ul>
          </div>

          {sessionId && (
            <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
              Order ID: {sessionId.slice(0, 20)}...
            </div>
          )}

          <div className="space-y-3">
            <Button
              onClick={() => router.push("/")}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              size="lg"
            >
              Start Training Now
            </Button>

            <div className="text-center text-sm text-gray-500 dark:text-gray-400">
              Redirecting to home in {countdown} second{countdown !== 1 ? "s" : ""}...
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
