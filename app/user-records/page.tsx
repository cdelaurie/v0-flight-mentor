"use client"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useEffect, useState } from "react"
import Link from "next/link"
import { LogIn, UserPlus, Home, MessageSquare, UserIcon } from "lucide-react"

interface UserProfile {
  id: string
  first_name: string | null
  last_name: string | null
  email: string | null
  phone: string | null
  flight_hours: number | null
  license_type: string | null
  medical_class: string | null
  medical_expiry: string | null
  certificate_number: string | null
  flight_school: string | null
  home_airport: string | null
  aircraft_types: string | null
  instructor: string | null
  created_at: string
  updated_at: string
}

export default function UserRecordsPage() {
  const [users, setUsers] = useState<UserProfile[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isCheckingAuth, setIsCheckingAuth] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession()
      setIsAuthenticated(!!session?.user)
      setIsCheckingAuth(false)
    }
    checkAuth()
  }, [])

  useEffect(() => {
    const fetchUsers = async () => {
      if (!isAuthenticated) return

      try {
        const { data, error } = await supabase.from("profiles").select("*").order("created_at", { ascending: false })

        if (error) throw error
        setUsers(data || [])
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch users")
      } finally {
        setIsLoading(false)
      }
    }

    if (!isCheckingAuth) {
      fetchUsers()
    }
  }, [isAuthenticated, isCheckingAuth])

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Loading...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="max-w-md w-full glass-effect border-primary/20 animate-fade-in">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <UserPlus className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Sign In Required</CardTitle>
            <CardDescription className="text-base mt-2">
              Access to user records requires authentication. Sign in to view and manage user profiles and track
              training progress.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3 text-sm text-muted-foreground">
              <div className="flex items-start gap-2">
                <MessageSquare className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <p>Basic AI Flight Mentor (5 questions per day)</p>
              </div>
              <div className="flex items-start gap-2">
                <UserIcon className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <p>Community access and progress tracking</p>
              </div>
            </div>
            <div className="h-px bg-border my-4" />
            <Link href="/" className="block">
              <Button className="w-full gap-2 bg-primary hover:bg-primary/90">
                <LogIn className="w-4 h-4" />
                Sign In
              </Button>
            </Link>
            <Link href="/" className="block">
              <Button variant="outline" className="w-full gap-2 border-primary/20 bg-transparent">
                <Home className="w-4 h-4" />
                Return Home
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Loading user records...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-7xl mx-auto">
          <Card className="glass-effect">
            <CardContent className="p-6">
              <div className="text-center text-destructive">
                <p className="font-medium">Error loading user records</p>
                <p className="text-sm mt-1">{error}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-primary">User Records</h1>
            <p className="text-muted-foreground mt-1">Total users: {users.length}</p>
          </div>
          <Link href="/">
            <Button variant="outline">Back to Home</Button>
          </Link>
        </div>

        <div className="grid gap-4">
          {users.length === 0 ? (
            <Card className="glass-effect">
              <CardContent className="p-6">
                <div className="text-center text-muted-foreground">
                  <p className="font-medium">No user records found</p>
                  <p className="text-sm mt-1">Users will appear here after creating accounts</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            users.map((user) => (
              <Card key={user.id} className="glass-effect">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">
                        {user.first_name && user.last_name
                          ? `${user.first_name} ${user.last_name}`
                          : user.email || "Unknown User"}
                      </CardTitle>
                      <CardDescription className="mt-1">ID: {user.id}</CardDescription>
                    </div>
                    <Badge variant="secondary">{user.license_type || "No License"}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <h4 className="font-medium text-sm text-muted-foreground mb-2">Contact Info</h4>
                      <div className="space-y-1 text-sm">
                        <p>
                          <span className="font-medium">Email:</span> {user.email || "Not provided"}
                        </p>
                        <p>
                          <span className="font-medium">Phone:</span> {user.phone || "Not provided"}
                        </p>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-sm text-muted-foreground mb-2">Flight Info</h4>
                      <div className="space-y-1 text-sm">
                        <p>
                          <span className="font-medium">Hours:</span> {user.flight_hours || 0}
                        </p>
                        <p>
                          <span className="font-medium">Certificate:</span> {user.certificate_number || "None"}
                        </p>
                        <p>
                          <span className="font-medium">Medical:</span> {user.medical_class || "None"}
                        </p>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-sm text-muted-foreground mb-2">Training Info</h4>
                      <div className="space-y-1 text-sm">
                        <p>
                          <span className="font-medium">School:</span> {user.flight_school || "Not specified"}
                        </p>
                        <p>
                          <span className="font-medium">Airport:</span> {user.home_airport || "Not specified"}
                        </p>
                        <p>
                          <span className="font-medium">Aircraft:</span> {user.aircraft_types || "Not specified"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-border">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Created: {new Date(user.created_at).toLocaleDateString()}</span>
                      <span>Updated: {new Date(user.updated_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
