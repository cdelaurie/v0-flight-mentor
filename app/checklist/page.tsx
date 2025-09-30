"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { CheckCircle2, FileCheck, AlertCircle } from "lucide-react"

interface ChecklistItem {
  id: string
  category: string
  item: string
  description?: string
}

const checklistItems: ChecklistItem[] = [
  // Required Documents
  {
    id: "photo-id",
    category: "Required Documents",
    item: "Government-issued photo identification",
    description: "U.S. driver's license or passport",
  },
  {
    id: "medical",
    category: "Required Documents",
    item: "Current FAA Medical Certificate or BasicMed",
    description: "Must be current and valid",
  },
  {
    id: "pilot-cert",
    category: "Required Documents",
    item: "Current pilot certificate",
    description: "Including student pilot certificate if applicable",
  },
  {
    id: "8710-form",
    category: "Required Documents",
    item: "Completed FAA Form 8710-1 or IACRA",
    description: "Include FTN and Application ID number",
  },
  {
    id: "logbook",
    category: "Required Documents",
    item: "Pilot logbook",
    description: "Organized, totaled, signed with required endorsements",
  },
  {
    id: "endorsements",
    category: "Required Documents",
    item: "Required instructor endorsements",
    description: "For the certificate or rating sought",
  },
  {
    id: "acs-pts",
    category: "Required Documents",
    item: "FAA ACS or PTS",
    description: "Airman Certification Standards or Practical Test Standards",
  },
  {
    id: "far-aim",
    category: "Required Documents",
    item: "Current FAR/AIM",
    description: "Federal Aviation Regulations and Aeronautical Information Manual",
  },
  {
    id: "previous-notice",
    category: "Required Documents",
    item: "Previous Notice of Disapproval",
    description: "If applicable",
  },
  {
    id: "graduation-cert",
    category: "Required Documents",
    item: "Part 141 Graduation Certificate",
    description: "If applicable, dated within 60 days",
  },

  // Aircraft Documents
  {
    id: "airworthiness",
    category: "Aircraft Documents",
    item: "Airworthiness Certificate",
    description: "Part of ARROW documents",
  },
  {
    id: "registration",
    category: "Aircraft Documents",
    item: "Registration Certificate",
    description: "Part of ARROW documents",
  },
  {
    id: "radio-license",
    category: "Aircraft Documents",
    item: "Radio Station License",
    description: "Required for international flights only",
  },
  {
    id: "operating-limits",
    category: "Aircraft Documents",
    item: "Operating Limitations",
    description: "Part of ARROW documents",
  },
  {
    id: "weight-balance",
    category: "Aircraft Documents",
    item: "Weight & Balance Data",
    description: "Part of ARROW documents",
  },
  {
    id: "aircraft-logs",
    category: "Aircraft Documents",
    item: "Aircraft logbooks",
    description: "Annual, 100-hour, VOR, Altimeter, Transponder, ELT, ADs",
  },
  {
    id: "poh-afm",
    category: "Aircraft Documents",
    item: "Pilot Operating Handbook (POH) or AFM",
    description: "For the aircraft to be used",
  },

  // Flight Planning Materials
  {
    id: "wb-calc",
    category: "Flight Planning",
    item: "Completed Weight and Balance calculation",
    description: "For the flight scenario",
  },
  {
    id: "nav-log",
    category: "Flight Planning",
    item: "Completed Navigation Log and Flight Plan",
    description: "Properly filled out",
  },
  {
    id: "charts",
    category: "Flight Planning",
    item: "Current aeronautical charts",
    description: "Sectional, Terminal, Low Enroute as applicable",
  },
  {
    id: "chart-supplement",
    category: "Flight Planning",
    item: "Current Chart Supplement (A/FD)",
    description: "Airport/Facility Directory",
  },
  {
    id: "weather",
    category: "Flight Planning",
    item: "Current weather information",
    description: "METARs, TAFs, AIRMETs, SIGMETs, PIREPs, prog charts",
  },
  {
    id: "approach-charts",
    category: "Flight Planning",
    item: "Approach charts",
    description: "For departure, arrival, and alternate airports",
  },

  // Personal Equipment
  {
    id: "flight-computer",
    category: "Personal Equipment",
    item: "Flight computer (E6B) or calculator",
    description: "For calculations",
  },
  { id: "plotter", category: "Personal Equipment", item: "Plotter", description: "For chart work" },
  {
    id: "iacra-login",
    category: "Personal Equipment",
    item: "IACRA login information",
    description: "Username and password",
  },
  {
    id: "snack-water",
    category: "Personal Equipment",
    item: "Light snack and water",
    description: "Optional but recommended",
  },

  // Final Reminder
  {
    id: "relax",
    category: "Final Reminder",
    item: "Relax, take a breath, and don't talk yourself into a hole",
    description: "You've got this!",
  },
]

export default function ChecklistPage() {
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set())

  // Load checked items from localStorage on component mount
  useEffect(() => {
    const saved = localStorage.getItem("checkride-checklist")
    if (saved) {
      try {
        const parsedItems = JSON.parse(saved)
        setCheckedItems(new Set(parsedItems))
      } catch (error) {
        console.error("Error loading checklist:", error)
      }
    }
  }, [])

  // Save checked items to localStorage whenever checkedItems changes
  useEffect(() => {
    localStorage.setItem("checkride-checklist", JSON.stringify(Array.from(checkedItems)))
  }, [checkedItems])

  const handleItemCheck = (itemId: string, checked: boolean) => {
    const newCheckedItems = new Set(checkedItems)
    if (checked) {
      newCheckedItems.add(itemId)
    } else {
      newCheckedItems.delete(itemId)
    }
    setCheckedItems(newCheckedItems)
  }

  const resetChecklist = () => {
    setCheckedItems(new Set())
  }

  const categories = Array.from(new Set(checklistItems.map((item) => item.category)))
  const completedItems = checkedItems.size
  const totalItems = checklistItems.length
  const completionPercentage = Math.round((completedItems / totalItems) * 100)

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <FileCheck className="w-8 h-8 text-primary" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
              Checkride Checklist
            </h1>
          </div>
          <p className="text-lg text-muted-foreground mb-6">Everything you need to bring to your checkride</p>

          {/* Progress Card */}
          <Card className="bg-card/50 border-primary/20 mb-6">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span className="font-semibold">
                    Progress: {completedItems}/{totalItems} items
                  </span>
                </div>
                <span className="text-2xl font-bold text-primary">{completionPercentage}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-3">
                <div
                  className="bg-gradient-to-r from-green-500 to-primary h-3 rounded-full transition-all duration-300"
                  style={{ width: `${completionPercentage}%` }}
                />
              </div>
              <div className="flex justify-end mt-4">
                <Button variant="outline" size="sm" onClick={resetChecklist}>
                  Reset Checklist
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Checklist by Category */}
        <div className="grid gap-6">
          {categories.map((category) => {
            const categoryItems = checklistItems.filter((item) => item.category === category)
            const categoryCompleted = categoryItems.filter((item) => checkedItems.has(item.id)).length

            return (
              <Card key={category} className="bg-card/50 border-primary/20">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="text-xl font-semibold">{category}</span>
                    <span className="text-sm text-muted-foreground">
                      {categoryCompleted}/{categoryItems.length}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4">
                    {categoryItems.map((item) => {
                      const isChecked = checkedItems.has(item.id)
                      const isSpecial = item.id === "relax"

                      return (
                        <div
                          key={item.id}
                          className={`flex items-start gap-3 p-4 rounded-lg border transition-all duration-200 ${
                            isSpecial
                              ? "bg-gradient-to-r from-green-50 to-blue-50 border-green-200"
                              : isChecked
                                ? "bg-green-50 border-green-200"
                                : "bg-background border-border hover:border-primary/30"
                          }`}
                        >
                          <Checkbox
                            id={item.id}
                            checked={isChecked}
                            onCheckedChange={(checked) => handleItemCheck(item.id, checked as boolean)}
                            className="mt-1"
                          />
                          <div className="flex-1">
                            <label
                              htmlFor={item.id}
                              className={`font-medium cursor-pointer ${
                                isChecked ? "line-through text-muted-foreground" : ""
                              } ${isSpecial ? "text-primary font-semibold" : ""}`}
                            >
                              {item.item}
                            </label>
                            {item.description && (
                              <p
                                className={`text-sm mt-1 ${
                                  isChecked ? "text-muted-foreground/70" : "text-muted-foreground"
                                }`}
                              >
                                {item.description}
                              </p>
                            )}
                          </div>
                          {isSpecial && <AlertCircle className="w-5 h-5 text-primary mt-1" />}
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Completion Message */}
        {completionPercentage === 100 && (
          <Card className="mt-8 bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
            <CardContent className="p-6 text-center">
              <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-green-800 mb-2">Checklist Complete! 🎉</h3>
              <p className="text-green-700">
                You're all set for your checkride. Good luck, and remember to stay calm and confident!
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
