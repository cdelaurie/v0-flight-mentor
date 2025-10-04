"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Shield, Eye, Lock, Database, UserCheck, Globe } from "lucide-react"

export default function PrivacyPage() {
  const sections = [
    {
      icon: Database,
      title: "Information We Collect",
      content: [
        "Account information (name, email, phone number)",
        "Aviation details (certificates, aircraft types, home airport)",
        "Training progress and performance data",
        "Usage analytics and interaction patterns",
        "Device and browser information",
      ],
    },
    {
      icon: Eye,
      title: "How We Use Your Information",
      content: [
        "Provide personalized aviation training experiences",
        "Track and analyze your learning progress",
        "Send important updates and training reminders",
        "Improve our services and develop new features",
        "Ensure platform security and prevent fraud",
      ],
    },
    {
      icon: Lock,
      title: "Data Security",
      content: [
        "Industry-standard encryption for all data transmission",
        "Secure cloud storage with regular backups",
        "Multi-factor authentication options",
        "Regular security audits and monitoring",
        "Compliance with aviation industry standards",
      ],
    },
    {
      icon: UserCheck,
      title: "Your Rights",
      content: [
        "Access and download your personal data",
        "Correct inaccurate information",
        "Delete your account and associated data",
        "Control marketing communications",
        "Opt-out of non-essential data collection",
      ],
    },
    {
      icon: Globe,
      title: "Data Sharing",
      content: [
        "We never sell your personal information",
        "Limited sharing with trusted service providers",
        "Anonymous analytics for service improvement",
        "Legal compliance when required by law",
        "Your explicit consent for any other sharing",
      ],
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-xl shadow-lg mx-auto">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-foreground">Privacy Policy</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Your privacy is important to us. Learn how we collect, use, and protect your information.
          </p>
          <p className="text-sm text-muted-foreground">Last updated: January 2025</p>
        </div>

        <div className="space-y-6">
          {sections.map((section, index) => (
            <Card key={index}>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-10 h-10 bg-primary/10 rounded-lg">
                    <section.icon className="w-5 h-5 text-primary" />
                  </div>
                  {section.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {section.content.map((item, itemIndex) => (
                    <li key={itemIndex} className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0" />
                      <span className="text-sm text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Contact Us About Privacy</CardTitle>
            <CardDescription>Have questions about our privacy practices?</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                If you have any questions about this Privacy Policy or our data practices, please contact us at:
              </p>
              <div className="bg-muted/50 p-4 rounded-lg">
                <p className="text-sm font-medium">Privacy Officer</p>
                <p className="text-sm text-muted-foreground">cdelaurie@flightmentor.app</p>
                <p className="text-sm text-muted-foreground">FlightMentor, Inc.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
