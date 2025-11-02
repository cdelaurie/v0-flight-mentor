import { createClient as createSupabaseClient } from "@supabase/supabase-js"

const isV0Environment = typeof window !== "undefined"

/**
 * Creates a Supabase client for server-side operations.
 * In v0's browser environment, uses browser client with localStorage.
 * In production Next.js, this would use createServerClient from @supabase/ssr with cookies.
 */
export async function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Missing Supabase environment variables")
  }

  if (isV0Environment) {
    return createSupabaseClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: window.localStorage,
        storageKey: "supabase.auth.token",
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
        flowType: "pkce",
      },
    })
  }

  // In production Next.js, this code path would use @supabase/ssr
  // For now, fallback to basic client
  return createSupabaseClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: false,
      detectSessionInUrl: false,
    },
  })
}

/**
 * Admin client that bypasses RLS policies using the service role key.
 * Use ONLY for server-side admin operations like creating profiles and tracking usage.
 * NEVER expose this client to the client-side.
 */
export async function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error("Missing Supabase admin environment variables")
  }

  return createSupabaseClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  })
}
