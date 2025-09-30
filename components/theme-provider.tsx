"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"

type Theme = "light" | "dark"

type ThemeProviderContextType = {
  theme: Theme
  setTheme: (theme: Theme) => void
}

const ThemeProviderContext = createContext<ThemeProviderContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)

    if (typeof window !== "undefined") {
      const savedSettings = localStorage.getItem("flightmentor-settings")
      if (savedSettings) {
        try {
          const parsed = JSON.parse(savedSettings)
          const isDarkMode = parsed.preferences?.dark_mode || false
          const newTheme = isDarkMode ? "dark" : "light"
          setTheme(newTheme)

          // Apply theme to document
          if (isDarkMode) {
            document.documentElement.classList.add("dark")
          } else {
            document.documentElement.classList.remove("dark")
          }
        } catch (error) {
          console.error("Failed to parse saved settings:", error)
        }
      }
    }
  }, [])

  useEffect(() => {
    if (!mounted || typeof window === "undefined") return

    // Apply theme changes to document
    if (theme === "dark") {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }

    const savedSettings = localStorage.getItem("flightmentor-settings")
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings)
        parsed.preferences = parsed.preferences || {}
        parsed.preferences.dark_mode = theme === "dark"
        localStorage.setItem("flightmentor-settings", JSON.stringify(parsed))
      } catch (error) {
        console.error("Failed to update theme in settings:", error)
      }
    }
  }, [theme, mounted])

  const value = {
    theme,
    setTheme,
  }

  return <ThemeProviderContext.Provider value={value}>{children}</ThemeProviderContext.Provider>
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext)
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }
  return context
}
