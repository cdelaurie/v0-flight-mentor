"use client"

import { useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { HelpCircle, Search, Book, MessageSquare, ChevronDown, ChevronUp, Star } from "lucide-react"

export default function HelpPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [expandedArticle, setExpandedArticle] = useState<string | null>(null)

  const helpCategories = [
    {
      title: "Getting Started",
      icon: Book,
      description: "Learn the basics of FlightMentor",
      articles: [
        {
          title: "Creating your first account",
          steps: [
            "Navigate to the FlightMentor homepage",
            "Click the 'Sign In' button in the top navigation bar",
            "In the authentication modal, click 'Sign Up' tab",
            "Enter your email address and create a secure password (minimum 8 characters)",
            "Click 'Sign Up' to create your account",
            "Check your email inbox for a verification email from FlightMentor",
            "Click the verification link in the email to activate your account",
            "Once verified, you can sign in and start using FlightMentor",
          ],
        },
        {
          title: "Setting up your pilot profile",
          steps: [
            "Sign in to your FlightMentor account",
            "Click the hamburger menu (three lines) in the top left corner",
            "Select 'Profile' from the menu",
            "Fill in your personal information including name and email",
            "Select your current training level (Student Pilot, Private Pilot, etc.)",
            "Choose your training pathway (Private Pilot, Instrument Rating, etc.)",
            "Add your home airport code if desired",
            "Click 'Save Profile' to update your information",
            "Your profile is now set up and will personalize your training experience",
          ],
        },
        {
          title: "Understanding training modes",
          steps: [
            "FlightMentor offers three main training modes accessible from the home page",
            "AI Flight Mentor: Get personalized answers to aviation questions with detailed explanations",
            "Checkride Practice: Simulate oral exam scenarios with realistic DPE-style questioning",
            "ATC Communications: Practice radio communications with realistic ATC scenarios",
            "Select your training level (Student Pilot through ATP) to adjust difficulty",
            "Choose your training pathway to focus on relevant material for your goals",
            "Each mode adapts to your skill level and provides immediate feedback",
            "Track your progress and identify areas for improvement in each mode",
          ],
        },
        {
          title: "Navigating the interface",
          steps: [
            "The hamburger menu (top left) provides access to all main pages",
            "Home page displays the three main training modes",
            "Profile page shows your personal information and training settings",
            "Community page connects you with other pilots (requires profile setup)",
            "Settings page allows you to customize your experience and manage your account",
            "Help Center (this page) provides detailed guides and support",
            "Contact page lets you reach out to support for assistance",
            "Use the sign in/out button in the top right to manage your session",
          ],
        },
      ],
    },
    {
      title: "Training Features",
      icon: Star,
      description: "Master all training capabilities",
      articles: [
        {
          title: "AI Flight Mentor guide",
          steps: [
            "From the home page, locate the 'AI Flight Mentor' section",
            "Select your current training level from the dropdown menu",
            "Choose your training pathway to focus on relevant topics",
            "Type your aviation question in the text box at the bottom",
            "Press Enter or click the send button to submit your question",
            "The AI will provide a detailed, personalized answer based on your level",
            "Review the explanation and ask follow-up questions if needed",
            "Use the 'New Question' button to start a fresh conversation",
            "Your question history is saved for future reference",
          ],
        },
        {
          title: "Checkride practice sessions",
          steps: [
            "Navigate to the 'Checkride Practice' section on the home page",
            "Select your certification level (PPL, IR, CPL, CFI, ATP)",
            "Choose a question type: General Knowledge, Scenario-Based, or Random",
            "Click 'Generate Question' to receive a realistic checkride question",
            "Read the question carefully and formulate your answer",
            "Type your response in the text box and submit",
            "The AI DPE will evaluate your answer and provide feedback",
            "If you need help, click 'Get Hint' for guidance (Pro/Elite only)",
            "Click 'Reveal Answer' to see the complete correct answer",
            "Use 'Next Question' to continue practicing with new scenarios",
            "The difficulty scales with your selected certification level",
          ],
        },
        {
          title: "ATC communication training",
          steps: [
            "Access the 'ATC Communications' section from the home page",
            "Select your training level to adjust scenario complexity",
            "Choose your training pathway for relevant ATC scenarios",
            "Click 'Start Scenario' to begin an ATC communication exercise",
            "Read the scenario description carefully",
            "Type your radio call exactly as you would say it on frequency",
            "Submit your transmission and receive feedback from the AI controller",
            "The AI will respond with realistic ATC instructions",
            "Continue the communication sequence until the scenario is complete",
            "Review feedback to improve your phraseology and procedures",
            "Practice different scenarios to build confidence on the radio",
          ],
        },
        {
          title: "Progress tracking",
          steps: [
            "Your training progress is automatically tracked as you use FlightMentor",
            "Each question answered and scenario completed is recorded",
            "View your usage statistics in your profile page",
            "Free accounts get 10 questions per day across all training modes",
            "Basic plan provides 50 questions per day",
            "Pro plan offers 200 questions per day",
            "Elite plan includes unlimited questions",
            "Your question count resets daily at midnight UTC",
            "Upgrade your plan in Settings to increase your daily limit",
            "Track your improvement over time by reviewing past sessions",
          ],
        },
      ],
    },
    {
      title: "Account & Billing",
      icon: MessageSquare,
      description: "Manage your subscription",
      articles: [
        {
          title: "Subscription plans explained",
          steps: [
            "FlightMentor offers four subscription tiers: Free, Basic, Pro, and Elite",
            "Free: 10 questions/day, basic AI responses, community access",
            "Basic ($9.99/month): 50 questions/day, priority support, all training modes",
            "Pro ($19.99/month): 200 questions/day, detailed explanations, hints feature",
            "Elite ($39.99/month): Unlimited questions, performance analytics, priority support",
            "All paid plans include access to the pilot community directory",
            "Annual billing is available at a discounted rate (save 2 months)",
            "Compare features on the Pricing page to choose the right plan",
            "You can upgrade or downgrade at any time",
          ],
        },
        {
          title: "Upgrading your account",
          steps: [
            "Click the hamburger menu and select 'Settings'",
            "Scroll to the 'Subscription Management' section",
            "Click 'Manage Billing' to open the Stripe Customer Portal",
            "Alternatively, visit the Pricing page and select your desired plan",
            "Click 'Get Started' or 'Upgrade' on your chosen plan",
            "You'll be redirected to Stripe's secure checkout page",
            "Enter your payment information (credit/debit card)",
            "Review your subscription details and confirm",
            "Your account will be upgraded immediately upon payment",
            "You'll receive a confirmation email with your receipt",
            "Your new daily question limit takes effect right away",
          ],
        },
        {
          title: "Billing and payments",
          steps: [
            "All payments are processed securely through Stripe",
            "FlightMentor never stores your credit card information",
            "Subscriptions renew automatically on your billing date",
            "You'll receive an email receipt for each payment",
            "To view your billing history, click 'Manage Billing' in Settings",
            "In the Stripe portal, you can view all past invoices",
            "Update your payment method in the Stripe Customer Portal",
            "Change your billing address or add a VAT number if needed",
            "Download invoices as PDFs for your records",
            "Contact support if you have any billing questions or issues",
          ],
        },
        {
          title: "Canceling subscription",
          steps: [
            "Navigate to Settings from the hamburger menu",
            "Scroll to 'Subscription Management' section",
            "Click 'Manage Billing' to open the Stripe Customer Portal",
            "In the portal, find your active subscription",
            "Click 'Cancel subscription' at the bottom of the page",
            "Confirm your cancellation when prompted",
            "Your subscription will remain active until the end of your billing period",
            "You'll retain access to paid features until the subscription expires",
            "After expiration, your account reverts to the Free plan",
            "You can resubscribe at any time to regain access to premium features",
            "No refunds are provided for partial billing periods",
          ],
        },
      ],
    },
    {
      title: "Technical Support",
      icon: HelpCircle,
      description: "Troubleshooting and technical help",
      articles: [
        {
          title: "Common login issues",
          steps: [
            "Ensure you're using the correct email address associated with your account",
            "Check that your password is entered correctly (passwords are case-sensitive)",
            "If you forgot your password, click 'Forgot Password' to reset it",
            "Check your email for the password reset link (check spam folder)",
            "Clear your browser cache and cookies, then try logging in again",
            "Try using a different browser or incognito/private mode",
            "Ensure your email is verified - check for verification email in your inbox",
            "If you signed up recently, wait a few minutes for account activation",
            "Disable browser extensions that might interfere with login",
            "If issues persist, contact support with your email address for assistance",
          ],
        },
        {
          title: "Browser compatibility",
          steps: [
            "FlightMentor works best on modern browsers updated to the latest version",
            "Recommended browsers: Chrome, Firefox, Safari, or Edge",
            "Ensure JavaScript is enabled in your browser settings",
            "Enable cookies for FlightMentor to maintain your session",
            "Clear your browser cache if you experience display issues",
            "Disable ad blockers or add FlightMentor to your whitelist",
            "Check that your browser supports modern web standards (ES6+)",
            "For best performance, use a desktop or laptop computer",
            "Mobile browsers are supported but may have limited functionality",
            "If you encounter issues, try accessing from a different device",
          ],
        },
        {
          title: "Mobile app problems",
          steps: [
            "FlightMentor is currently a web-based application, not a native mobile app",
            "Access FlightMentor through your mobile browser (Safari, Chrome, etc.)",
            "For the best mobile experience, add FlightMentor to your home screen",
            "On iOS: Tap the Share button, then 'Add to Home Screen'",
            "On Android: Tap the menu (three dots), then 'Add to Home Screen'",
            "This creates a shortcut that opens like an app",
            "Ensure you have a stable internet connection for optimal performance",
            "Some features may be optimized for desktop use",
            "If text is too small, use your browser's zoom feature",
            "For the full experience, we recommend using a desktop or laptop",
          ],
        },
        {
          title: "Data sync issues",
          steps: [
            "FlightMentor automatically saves your progress to the cloud",
            "Ensure you're signed in to your account to sync data",
            "Check that you have a stable internet connection",
            "If data isn't syncing, try refreshing the page",
            "Sign out and sign back in to force a sync",
            "Clear your browser cache and cookies, then sign in again",
            "Check that you're using the same account across devices",
            "Your question history and profile data sync automatically",
            "Daily question limits are tracked server-side and sync instantly",
            "If you continue to experience sync issues, contact support",
          ],
        },
      ],
    },
  ]

  const quickLinks = [
    {
      title: "Community Forum",
      description: "Connect with other pilots",
      icon: MessageSquare,
      link: "/community",
    },
    {
      title: "Contact Support",
      description: "Get personalized help",
      icon: HelpCircle,
      link: "/contact",
    },
  ]

  const popularArticles = [
    "How to upgrade to Premium",
    "Understanding your progress dashboard",
    "Setting up training reminders",
    "Customizing difficulty levels",
    "Exporting your training data",
  ]

  const filteredCategories = helpCategories.filter(
    (category) =>
      category.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      category.articles.some((article) => article.title.toLowerCase().includes(searchQuery.toLowerCase())),
  )

  const toggleArticle = (articleTitle: string) => {
    setExpandedArticle(expandedArticle === articleTitle ? null : articleTitle)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-xl shadow-lg mx-auto">
            <HelpCircle className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-foreground">Help Center</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Find answers to your questions and learn how to get the most out of FlightMentor
          </p>
        </div>

        <div className="max-w-2xl mx-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search for help articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 text-base"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {quickLinks.map((link, index) => (
            <Link key={index} href={link.link}>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardContent className="p-6 text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg mx-auto mb-4">
                    <link.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">{link.title}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{link.description}</p>
                  <Button variant="outline" size="sm">
                    Visit
                  </Button>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-2xl font-bold text-foreground">Browse by Category</h2>

            <div className="grid gap-6">
              {filteredCategories.map((category, index) => (
                <Card key={index}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-10 h-10 bg-primary/10 rounded-lg">
                        <category.icon className="w-5 h-5 text-primary" />
                      </div>
                      {category.title}
                    </CardTitle>
                    <CardDescription>{category.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {category.articles.map((article, articleIndex) => (
                        <div key={articleIndex} className="border rounded-lg overflow-hidden">
                          <div
                            className="flex items-center justify-between p-3 hover:bg-muted/50 transition-colors cursor-pointer"
                            onClick={() => toggleArticle(article.title)}
                          >
                            <span className="text-sm font-medium">{article.title}</span>
                            {expandedArticle === article.title ? (
                              <ChevronUp className="w-4 h-4 text-muted-foreground" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-muted-foreground" />
                            )}
                          </div>
                          {expandedArticle === article.title && (
                            <div className="p-4 bg-muted/30 border-t">
                              <h4 className="font-semibold mb-3 text-sm">Step-by-Step Guide:</h4>
                              <ol className="space-y-2">
                                {article.steps.map((step, stepIndex) => (
                                  <li key={stepIndex} className="flex gap-3 text-sm">
                                    <span className="font-semibold text-primary min-w-[24px]">{stepIndex + 1}.</span>
                                    <span className="text-muted-foreground">{step}</span>
                                  </li>
                                ))}
                              </ol>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Popular Articles</CardTitle>
                <CardDescription>Most viewed help topics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {popularArticles.map((article, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                    >
                      <Badge variant="secondary" className="text-xs">
                        {index + 1}
                      </Badge>
                      <span className="text-sm flex-1">{article}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Still Need Help?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Can't find what you're looking for? Our support team is here to help.
                </p>
                <Link href="/contact">
                  <Button className="w-full">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Contact Support
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>

        <Card className="bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
          <CardContent className="p-8 text-center">
            <HelpCircle className="w-12 h-12 text-primary mx-auto mb-4" />
            <h3 className="text-2xl font-bold mb-2">Need More Support?</h3>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              If you couldn't find the answer you were looking for, our support team is ready to assist you. We
              typically respond within 24 hours.
            </p>
            <Link href="/contact">
              <Button size="lg" className="font-semibold">
                <MessageSquare className="w-5 h-5 mr-2" />
                Contact Support Team
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
