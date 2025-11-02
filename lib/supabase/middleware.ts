import { NextResponse, type NextRequest } from "next/server"

export async function updateSession(request: NextRequest) {
  // In v0's browser-based runtime, middleware doesn't run
  // This is a no-op that just passes through the request
  // In production Next.js, you would use @supabase/ssr here
  return NextResponse.next({
    request,
  })
}
