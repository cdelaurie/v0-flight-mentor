import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function CreateAccountSuccessPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <Card className="glass-effect text-center">
          <CardHeader>
            <div className="mx-auto mb-4 w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <CardTitle className="text-2xl font-bold text-primary">Account Created Successfully!</CardTitle>
            <CardDescription>Welcome to FlightMentor</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              We've sent a confirmation email to your inbox. Please check your email and click the confirmation link to
              activate your account.
            </p>
            <div className="p-3 text-sm bg-amber-500/10 border border-amber-500/20 rounded-md">
              <p className="font-medium text-amber-700 dark:text-amber-400 mb-1">⚠️ Can't find the email?</p>
              <p className="text-xs text-muted-foreground">
                Check your <strong>spam or junk folder</strong>. Verification emails sometimes get filtered incorrectly.
              </p>
            </div>
            <div className="space-y-2">
              <Button asChild className="w-full">
                <Link href="/onboarding">Get Started</Link>
              </Button>
              <Button variant="outline" asChild className="w-full bg-transparent">
                <Link href="/login">Sign In</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
