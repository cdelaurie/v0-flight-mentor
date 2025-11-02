import { createBrowserClient } from "@supabase/ssr"

export function createClient() {
  // The @supabase/ssr package handles caching internally, so this is safe and recommended
  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
}
