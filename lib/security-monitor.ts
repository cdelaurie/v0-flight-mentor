// Security monitoring and logging utilities

export interface SecurityEvent {
  type: "rate_limit" | "validation_error" | "auth_failure" | "suspicious_activity"
  severity: "low" | "medium" | "high" | "critical"
  message: string
  metadata?: Record<string, any>
  timestamp: string
  ip?: string
  userId?: string
}

// Log security events
export function logSecurityEvent(event: Omit<SecurityEvent, "timestamp">): void {
  const fullEvent: SecurityEvent = {
    ...event,
    timestamp: new Date().toISOString(),
  }

  // Log to console with appropriate level
  const logLevel = event.severity === "critical" || event.severity === "high" ? "error" : "warn"
  console[logLevel]("[SECURITY]", JSON.stringify(fullEvent, null, 2))

  // In production, you would send this to a monitoring service
  // Examples: Sentry, DataDog, LogRocket, etc.
  if (process.env.NODE_ENV === "production") {
    // TODO: Send to monitoring service
    // Example: Sentry.captureMessage(event.message, { level: event.severity, extra: event.metadata })
  }
}

// Detect suspicious patterns in user input
export function detectSuspiciousActivity(input: string): boolean {
  const suspiciousPatterns = [
    // SQL Injection patterns
    /(\bUNION\b|\bSELECT\b|\bINSERT\b|\bUPDATE\b|\bDELETE\b|\bDROP\b).*(\bFROM\b|\bWHERE\b|\bTABLE\b)/i,
    /--\s*$/,
    /;\s*DROP/i,

    // XSS patterns
    /<script[^>]*>.*?<\/script>/i,
    /javascript:/i,
    /on\w+\s*=\s*["'][^"']*["']/i,

    // Path traversal
    /\.\.[/\\]/,
    /etc\/passwd/i,

    // Command injection
    /[;&|`$()]/,
  ]

  return suspiciousPatterns.some((pattern) => pattern.test(input))
}

// Monitor failed authentication attempts
export class AuthMonitor {
  private static failedAttempts = new Map<string, { count: number; lastAttempt: number }>()

  static recordFailedAttempt(identifier: string): void {
    const now = Date.now()
    const existing = this.failedAttempts.get(identifier)

    if (existing) {
      // Reset if last attempt was more than 1 hour ago
      if (now - existing.lastAttempt > 3600000) {
        this.failedAttempts.set(identifier, { count: 1, lastAttempt: now })
      } else {
        existing.count++
        existing.lastAttempt = now

        // Log if suspicious
        if (existing.count >= 5) {
          logSecurityEvent({
            type: "auth_failure",
            severity: existing.count >= 10 ? "high" : "medium",
            message: `Multiple failed authentication attempts detected`,
            metadata: {
              identifier,
              attemptCount: existing.count,
            },
          })
        }
      }
    } else {
      this.failedAttempts.set(identifier, { count: 1, lastAttempt: now })
    }
  }

  static isBlocked(identifier: string): boolean {
    const existing = this.failedAttempts.get(identifier)
    if (!existing) return false

    const now = Date.now()
    // Block if more than 10 attempts in the last hour
    return existing.count >= 10 && now - existing.lastAttempt < 3600000
  }

  static clearAttempts(identifier: string): void {
    this.failedAttempts.delete(identifier)
  }
}

// Rate limit monitoring
export function logRateLimitHit(identifier: string, endpoint: string): void {
  logSecurityEvent({
    type: "rate_limit",
    severity: "low",
    message: `Rate limit hit for endpoint: ${endpoint}`,
    metadata: {
      identifier,
      endpoint,
    },
  })
}

// Validation error monitoring
export function logValidationError(errors: string[], endpoint: string, ip?: string): void {
  // Check if errors contain suspicious patterns
  const hasSuspiciousContent = errors.some(
    (error) => error.toLowerCase().includes("invalid") || error.toLowerCase().includes("suspicious"),
  )

  logSecurityEvent({
    type: "validation_error",
    severity: hasSuspiciousContent ? "medium" : "low",
    message: `Validation errors on ${endpoint}`,
    metadata: {
      errors,
      endpoint,
    },
    ip,
  })
}
