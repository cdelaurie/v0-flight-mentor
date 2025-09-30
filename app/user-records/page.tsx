"use client"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useEffect, useState } from "react"
import Link from "next/link"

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

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const supabase = createClient()
        const { data, error } = await supabase.from("profiles").select("*").order("created_at", { ascending: false })

        if (error) throw error
        setUsers(data || [])
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch users")
      } finally {
        setIsLoading(false)
      }
    }

    fetchUsers()
  }, [])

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
