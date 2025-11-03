import { createClient as createSupabaseClient } from "@supabase/supabase-js"

let browserClient: ReturnType<typeof createSupabaseClient> | undefined

export function createClient() {
  // Use singleton pattern to ensure consistent auth state across the app
  if (browserClient) {
    return browserClient
  }

  browserClient = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        // Use localStorage for session persistence since cookies are blocked
        storage: typeof window !== "undefined" ? window.localStorage : undefined,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    },
  )

  return browserClient
}
