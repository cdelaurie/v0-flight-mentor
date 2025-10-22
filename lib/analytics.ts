// Google Analytics event tracking utilities

declare global {
  interface Window {
    gtag?: (command: string, targetId: string, config?: Record<string, any>) => void
    dataLayer?: any[]
  }
}

// Queue for events that are triggered before gtag is loaded
let eventQueue: Array<{ eventName: string; eventParams?: Record<string, any> }> = []
let gtagReady = false

// Check if gtag is available and process queued events
const checkGtagReady = () => {
  if (typeof window !== "undefined" && window.gtag && window.dataLayer) {
    console.log("[v0] Google Analytics is ready")
    gtagReady = true
    // Process queued events
    if (eventQueue.length > 0) {
      console.log(`[v0] Processing ${eventQueue.length} queued analytics events`)
      eventQueue.forEach(({ eventName, eventParams }) => {
        window.gtag!("event", eventName, eventParams)
        console.log("[v0] Analytics event tracked (from queue):", eventName, eventParams)
      })
      eventQueue = []
    }
    return true
  }
  return false
}

// Wait for gtag to be ready with timeout
const waitForGtag = (maxAttempts = 50, interval = 100): Promise<boolean> => {
  return new Promise((resolve) => {
    let attempts = 0
    const check = () => {
      if (checkGtagReady()) {
        resolve(true)
        return
      }
      attempts++
      if (attempts >= maxAttempts) {
        console.warn("[v0] Google Analytics failed to load after", maxAttempts * interval, "ms")
        resolve(false)
        return
      }
      setTimeout(check, interval)
    }
    check()
  })
}

// Initialize gtag checker on client side
if (typeof window !== "undefined") {
  // Start checking for gtag immediately
  waitForGtag()
}

export const trackEvent = (eventName: string, eventParams?: Record<string, any>) => {
  if (typeof window === "undefined") {
    console.log("[v0] Analytics: Server-side, skipping event:", eventName)
    return
  }

  console.log("[v0] Analytics: Attempting to track event:", eventName, eventParams)

  if (gtagReady && window.gtag) {
    window.gtag("event", eventName, eventParams)
    console.log("[v0] Analytics event tracked immediately:", eventName, eventParams)
  } else {
    // Queue the event if gtag isn't ready yet
    console.log("[v0] Analytics: gtag not ready, queueing event:", eventName)
    eventQueue.push({ eventName, eventParams })
    // Try to process queue after a delay
    waitForGtag().then((ready) => {
      if (ready && eventQueue.length > 0) {
        checkGtagReady()
      }
    })
  }
}

// Predefined event tracking functions
export const trackSignup = (userId: string, email: string) => {
  console.log("[v0] Tracking signup for user:", userId, email)
  trackEvent("sign_up", {
    method: "email",
    user_id: userId,
    user_email: email,
  })
}

export const trackLogin = (userId: string, email: string) => {
  console.log("[v0] Tracking login for user:", userId, email)
  trackEvent("login", {
    method: "email",
    user_id: userId,
    user_email: email,
  })
}

export const trackSubscription = (tier: string, userId: string, value?: number) => {
  console.log("[v0] Tracking subscription:", tier, userId, value)
  trackEvent("purchase", {
    transaction_id: `sub_${Date.now()}`,
    value: value || 0,
    currency: "USD",
    items: [
      {
        item_id: tier,
        item_name: `${tier} Subscription`,
        item_category: "subscription",
      },
    ],
    user_id: userId,
  })
}

export const trackQuestionAsked = (level: string, userId?: string, isTrial?: boolean) => {
  console.log("[v0] Tracking question asked:", level, userId, isTrial)
  trackEvent("question_asked", {
    training_level: level,
    user_id: userId || "anonymous",
    is_trial: isTrial || false,
  })
}

export const trackProfileComplete = (userId: string) => {
  console.log("[v0] Tracking profile complete:", userId)
  trackEvent("profile_complete", {
    user_id: userId,
  })
}

export const trackPageView = (url: string) => {
  console.log("[v0] Tracking page view:", url)
  if (typeof window !== "undefined" && window.gtag) {
    window.gtag("config", "G-C5C54W29HB", {
      page_path: url,
    })
  }
}
