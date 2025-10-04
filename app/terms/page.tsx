"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText, Scale, AlertTriangle, CreditCard, Shield } from "lucide-react"

export default function TermsPage() {
  const sections = [
    {
      icon: FileText,
      title: "Acceptance of Terms",
      content:
        "By accessing and using FlightMentor, you accept and agree to be bound by the terms and provision of this agreement. These terms apply to all users of the service, including students, instructors, and aviation professionals.",
    },
    {
      icon: CreditCard,
      title: "Subscription and Billing",
      content:
        "FlightMentor offers various subscription tiers with different features and pricing. Subscriptions are billed monthly or annually as selected. You may cancel your subscription at any time, and access will continue until the end of your billing period.",
    },
    {
      icon: Shield,
      title: "User Responsibilities",
      content:
        "Users are responsible for maintaining the confidentiality of their account credentials, providing accurate information, and using the service in compliance with all applicable laws and regulations. Misuse of the platform may result in account termination.",
    },
    {
      icon: AlertTriangle,
      title: "Educational Purpose",
      content:
        "FlightMentor is designed for educational and training purposes only. While we strive for accuracy, the content should not be used as the sole source for flight training or certification. Always consult official aviation authorities and certified instructors.",
    },
    {
      icon: Scale,
      title: "Intellectual Property",
      content:
        "All content, features, and functionality of FlightMentor are owned by FlightMentor, Inc. and are protected by copyright, trademark, and other intellectual property laws. Users may not reproduce, distribute, or create derivative works without permission.",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-xl shadow-lg mx-auto">
            <Scale className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-foreground">Terms of Service</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Please read these terms carefully before using FlightMentor services.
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
                <p className="text-sm text-muted-foreground leading-relaxed">{section.content}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Changes to Terms</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              We reserve the right to modify these terms at any time. Users will be notified of significant changes via
              email or through the platform. Continued use of FlightMentor after changes constitutes acceptance of the
              new terms.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
            <CardDescription>Questions about these terms?</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-muted/50 p-4 rounded-lg">
              <p className="text-sm font-medium">Legal Department</p>
              <p className="text-sm text-muted-foreground">cdelaurie@flightmentor.app</p>
              <p className="text-sm text-muted-foreground">FlightMentor, Inc.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
