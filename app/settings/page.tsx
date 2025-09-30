"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Settings, Bell, Shield, Palette, Download, Trash2, Moon, Sun, Volume2, VolumeX } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useTheme } from "@/components/theme-provider"

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    notifications: {
      email: true,
      push: false,
      training_reminders: true,
      progress_updates: true,
      marketing: false,
    },
    privacy: {
      profile_visibility: true,
      progress_sharing: false,
      analytics: true,
    },
    preferences: {
      dark_mode: false,
      sound_effects: true,
      auto_save: true,
      difficulty_adaptive: true,
    },
  })
  const [saving, setSaving] = useState(false)
  const { toast } = useToast()
  const { setTheme } = useTheme()

  useEffect(() => {
    const savedSettings = localStorage.getItem("flightmentor-settings")
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings)
        setSettings(parsed)

        // Apply dark mode immediately if enabled
        if (parsed.preferences?.dark_mode) {
          setTheme("dark")
        } else {
          setTheme("light")
        }
      } catch (error) {
        console.error("Failed to parse saved settings:", error)
      }
    }
  }, [])

  const updateSetting = (category: string, key: string, value: boolean) => {
    setSettings((prev) => {
      const newSettings = {
        ...prev,
        [category]: {
          ...prev[category as keyof typeof prev],
          [key]: value,
        },
      }

      if (category === "preferences" && key === "dark_mode") {
        setTheme(value ? "dark" : "light")
      }

      return newSettings
    })
  }

  const saveSettings = async () => {
    setSaving(true)

    try {
      localStorage.setItem("flightmentor-settings", JSON.stringify(settings))

      // Simulate API call for future backend integration
      await new Promise((resolve) => setTimeout(resolve, 1000))

      toast({
        title: "Settings Saved",
        description: "Your preferences have been updated successfully.",
      })
    } catch (error) {
      toast({
        title: "Error Saving Settings",
        description: "Failed to save your preferences. Please try again.",
        variant: "destructive",
      })
    }

    setSaving(false)
  }

  const exportData = () => {
    const exportData = {
      settings,
      profile: JSON.parse(localStorage.getItem("flightmentor-profile") || "{}"),
      checklistProgress: JSON.parse(localStorage.getItem("flightmentor-checklist") || "{}"),
      exportDate: new Date().toISOString(),
    }

    const dataStr = JSON.stringify(exportData, null, 2)
    const dataBlob = new Blob([dataStr], { type: "application/json" })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement("a")
    link.href = url
    link.download = `flightmentor-data-${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    toast({
      title: "Data Exported",
      description: "Your data has been downloaded as a JSON file.",
    })
  }

  const deleteAccount = () => {
    if (window.confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
      // Clear all stored data
      localStorage.removeItem("flightmentor-settings")
      localStorage.removeItem("flightmentor-profile")
      localStorage.removeItem("flightmentor-checklist")

      toast({
        title: "Account Data Cleared",
        description: "All local data has been removed. Contact support for full account deletion.",
        variant: "destructive",
      })

      // Reset settings to defaults
      setSettings({
        notifications: {
          email: true,
          push: false,
          training_reminders: true,
          progress_updates: true,
          marketing: false,
        },
        privacy: {
          profile_visibility: true,
          progress_sharing: false,
          analytics: true,
        },
        preferences: {
          dark_mode: false,
          sound_effects: true,
          auto_save: true,
          difficulty_adaptive: true,
        },
      })

      setTheme("light")
    }
  }

  useEffect(() => {
    if (settings.preferences.auto_save) {
      const timeoutId = setTimeout(() => {
        localStorage.setItem("flightmentor-settings", JSON.stringify(settings))
      }, 1000) // Debounce auto-save by 1 second

      return () => clearTimeout(timeoutId)
    }
  }, [settings])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-xl shadow-lg">
            <Settings className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Settings</h1>
            <p className="text-muted-foreground">Customize your FlightMentor experience</p>
          </div>
        </div>

        <div className="grid gap-6">
          {/* Notifications */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Notifications
              </CardTitle>
              <CardDescription>Manage how you receive updates and reminders</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="email-notifications">Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">Receive important updates via email</p>
                </div>
                <Switch
                  id="email-notifications"
                  checked={settings.notifications.email}
                  onCheckedChange={(checked) => updateSetting("notifications", "email", checked)}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="push-notifications">Push Notifications</Label>
                  <p className="text-sm text-muted-foreground">Get notified on your device</p>
                </div>
                <Switch
                  id="push-notifications"
                  checked={settings.notifications.push}
                  onCheckedChange={(checked) => updateSetting("notifications", "push", checked)}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="training-reminders">Training Reminders</Label>
                  <p className="text-sm text-muted-foreground">Reminders to continue your training</p>
                </div>
                <Switch
                  id="training-reminders"
                  checked={settings.notifications.training_reminders}
                  onCheckedChange={(checked) => updateSetting("notifications", "training_reminders", checked)}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="progress-updates">Progress Updates</Label>
                  <p className="text-sm text-muted-foreground">Weekly progress summaries</p>
                </div>
                <Switch
                  id="progress-updates"
                  checked={settings.notifications.progress_updates}
                  onCheckedChange={(checked) => updateSetting("notifications", "progress_updates", checked)}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="marketing">Marketing Communications</Label>
                  <p className="text-sm text-muted-foreground">Product updates and offers</p>
                </div>
                <Switch
                  id="marketing"
                  checked={settings.notifications.marketing}
                  onCheckedChange={(checked) => updateSetting("notifications", "marketing", checked)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Privacy */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Privacy & Security
              </CardTitle>
              <CardDescription>Control your data and privacy settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="profile-visibility">Profile Visibility</Label>
                  <p className="text-sm text-muted-foreground">Allow others to see your profile</p>
                </div>
                <Switch
                  id="profile-visibility"
                  checked={settings.privacy.profile_visibility}
                  onCheckedChange={(checked) => updateSetting("privacy", "profile_visibility", checked)}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="progress-sharing">Progress Sharing</Label>
                  <p className="text-sm text-muted-foreground">Share training progress with instructors</p>
                </div>
                <Switch
                  id="progress-sharing"
                  checked={settings.privacy.progress_sharing}
                  onCheckedChange={(checked) => updateSetting("privacy", "progress_sharing", checked)}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="analytics">Usage Analytics</Label>
                  <p className="text-sm text-muted-foreground">Help improve FlightMentor with usage data</p>
                </div>
                <Switch
                  id="analytics"
                  checked={settings.privacy.analytics}
                  onCheckedChange={(checked) => updateSetting("privacy", "analytics", checked)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Preferences */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="w-5 h-5" />
                App Preferences
              </CardTitle>
              <CardDescription>Customize your app experience</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5 flex items-center gap-2">
                  {settings.preferences.dark_mode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                  <div>
                    <Label htmlFor="dark-mode">Dark Mode</Label>
                    <p className="text-sm text-muted-foreground">Use dark theme</p>
                  </div>
                </div>
                <Switch
                  id="dark-mode"
                  checked={settings.preferences.dark_mode}
                  onCheckedChange={(checked) => updateSetting("preferences", "dark_mode", checked)}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5 flex items-center gap-2">
                  {settings.preferences.sound_effects ? (
                    <Volume2 className="w-4 h-4" />
                  ) : (
                    <VolumeX className="w-4 h-4" />
                  )}
                  <div>
                    <Label htmlFor="sound-effects">Sound Effects</Label>
                    <p className="text-sm text-muted-foreground">Play sounds for interactions</p>
                  </div>
                </div>
                <Switch
                  id="sound-effects"
                  checked={settings.preferences.sound_effects}
                  onCheckedChange={(checked) => updateSetting("preferences", "sound_effects", checked)}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="auto-save">Auto-save Progress</Label>
                  <p className="text-sm text-muted-foreground">Automatically save your training progress</p>
                </div>
                <Switch
                  id="auto-save"
                  checked={settings.preferences.auto_save}
                  onCheckedChange={(checked) => updateSetting("preferences", "auto_save", checked)}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="difficulty-adaptive">Adaptive Difficulty</Label>
                  <p className="text-sm text-muted-foreground">Adjust question difficulty based on performance</p>
                </div>
                <Switch
                  id="difficulty-adaptive"
                  checked={settings.preferences.difficulty_adaptive}
                  onCheckedChange={(checked) => updateSetting("preferences", "difficulty_adaptive", checked)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Data Management */}
          <Card>
            <CardHeader>
              <CardTitle>Data Management</CardTitle>
              <CardDescription>Export or delete your account data</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="space-y-1">
                  <h3 className="font-medium">Export Data</h3>
                  <p className="text-sm text-muted-foreground">Download all your training data and progress</p>
                </div>
                <Button variant="outline" onClick={exportData}>
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
              </div>

              <div className="flex items-center justify-between p-4 border border-destructive/20 rounded-lg">
                <div className="space-y-1">
                  <h3 className="font-medium text-destructive">Delete Account</h3>
                  <p className="text-sm text-muted-foreground">Permanently delete your account and all data</p>
                </div>
                <Button variant="destructive" onClick={deleteAccount}>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="flex justify-end">
            <Button onClick={saveSettings} disabled={saving} size="lg">
              {saving ? "Saving..." : "Save All Settings"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
