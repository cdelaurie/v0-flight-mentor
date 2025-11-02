import { FlightQAInterface } from "@/components/flight-qa-interface"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export default async function CheckridePracticePage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/login")
  }

  // Check if user has completed onboarding
  const { data: profile } = await supabase.from("profiles").select("training_level").eq("id", user.id).single()

  if (!profile?.training_level) {
    redirect("/onboarding")
  }

  return <FlightQAInterface />
}
