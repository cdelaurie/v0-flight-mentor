import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"

// Initialize Redis client
const redis = new Redis({
  url: process.env["UPSTASH-KV_KV_REST_API_URL"]!,
  token: process.env["UPSTASH-KV_KV_REST_API_TOKEN"]!,
})

// Rate limiters for different endpoints
export const authRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "15 m"), // 5 requests per 15 minutes
  analytics: true,
  prefix: "@upstash/ratelimit/auth",
})

export const apiRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(30, "1 m"), // 30 requests per minute
  analytics: true,
  prefix: "@upstash/ratelimit/api",
})

export const strictRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, "1 m"), // 10 requests per minute for sensitive operations
  analytics: true,
  prefix: "@upstash/ratelimit/strict",
})

// Helper function to get client identifier (IP address or user ID)
export function getClientIdentifier(request: Request, userId?: string): string {
  if (userId) return `user:${userId}`

  // Try to get IP from various headers
  const forwarded = request.headers.get("x-forwarded-for")
  const realIp = request.headers.get("x-real-ip")
  const cfConnectingIp = request.headers.get("cf-connecting-ip")

  const ip = cfConnectingIp || realIp || forwarded?.split(",")[0] || "unknown"
  return `ip:${ip}`
}

// Helper function to check rate limit and return appropriate response
export async function checkRateLimit(
  rateLimit: Ratelimit,
  identifier: string,
): Promise<{ success: boolean; limit: number; remaining: number; reset: number } | null> {
  try {
    const { success, limit, remaining, reset } = await rateLimit.limit(identifier)

    if (!success) {
      return { success: false, limit, remaining, reset }
    }

    return null // No rate limit hit
  } catch (error) {
    console.error("[v0] Rate limit check error:", error)
    // Fail open - allow request if rate limiting fails
    return null
  }
}
