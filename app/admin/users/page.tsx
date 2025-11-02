"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Trash2, RefreshCw } from "lucide-react"

export const dynamic = "force-dynamic"

interface UserRecord {
  id: string
  email: string
  first_name: string
  last_name: string
  phone: string
  created_at: string
  flight_hours: number
  license_type: string
  home_airport: string
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const fetchUsers = async () => {
    setLoading(true)
    setError("")

    try {
      const supabase = createClient()
      const { data, error } = await supabase.from("profiles").select("*").order("created_at", { ascending: false })

      if (error) throw error
      setUsers(data || [])
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const deleteUser = async (userId: string) => {
    if (!confirm("Are you sure you want to delete this user?")) return

    try {
      const supabase = createClient()
      const { error } = await supabase.from("profiles").delete().eq("id", userId)

      if (error) throw error
      await fetchUsers() // Refresh the list
    } catch (err: any) {
      setError(err.message)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center py-12">
            <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto mb-4" />
            <p className="text-white/70">Loading user records...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">User Records</h1>
            <p className="text-white/70">Manage FlightMentor user accounts</p>
          </div>
          <Button onClick={fetchUsers} variant="outline" className="gap-2 bg-transparent">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-6">
            <p className="text-red-400">{error}</p>
          </div>
        )}

        <div className="grid gap-4">
          {users.length === 0 ? (
            <Card className="glass-effect border-white/10">
              <CardContent className="p-8 text-center">
                <p className="text-white/70">No user records found</p>
              </CardContent>
            </Card>
          ) : (
            users.map((user) => (
              <Card key={user.id} className="glass-effect border-white/10">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-white text-lg">
                      {user.first_name} {user.last_name}
                    </CardTitle>
                    <Button
                      onClick={() => deleteUser(user.id)}
                      variant="ghost"
                      size="sm"
                      className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <p className="text-white/50 text-sm">Email</p>
                      <p className="text-white font-mono">{user.email}</p>
                    </div>
                    <div>
                      <p className="text-white/50 text-sm">Phone</p>
                      <p className="text-white">{user.phone || "Not provided"}</p>
                    </div>
                    <div>
                      <p className="text-white/50 text-sm">Flight Hours</p>
                      <p className="text-white">{user.flight_hours || 0} hours</p>
                    </div>
                    <div>
                      <p className="text-white/50 text-sm">License Type</p>
                      <Badge variant="secondary" className="bg-white/10 text-white">
                        {user.license_type || "Not specified"}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-white/50 text-sm">Home Airport</p>
                      <p className="text-white">{user.home_airport || "Not specified"}</p>
                    </div>
                    <div>
                      <p className="text-white/50 text-sm">Created</p>
                      <p className="text-white">{new Date(user.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-white/10">
                    <p className="text-white/50 text-sm">User ID</p>
                    <p className="text-white/70 font-mono text-xs">{user.id}</p>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        <div className="mt-8 text-center">
          <p className="text-white/50 text-sm">
            Total Users: <span className="text-white font-semibold">{users.length}</span>
          </p>
        </div>
      </div>
    </div>
  )
}
