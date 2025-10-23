import { type NextRequest, NextResponse } from "next/server"
import { Resend } from "resend"
import { strictRateLimit, getClientIdentifier, checkRateLimit } from "@/lib/rate-limit"
import { validateContactData } from "@/lib/validation"

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(request: NextRequest) {
  try {
    const identifier = getClientIdentifier(request)
    const rateLimitResult = await checkRateLimit(strictRateLimit, identifier)

    if (rateLimitResult && !rateLimitResult.success) {
      return NextResponse.json(
        {
          error: "Too many contact form submissions. Please try again later.",
          retryAfter: Math.ceil((rateLimitResult.reset - Date.now()) / 1000),
        },
        {
          status: 429,
          headers: {
            "X-RateLimit-Limit": rateLimitResult.limit.toString(),
            "X-RateLimit-Remaining": rateLimitResult.remaining.toString(),
            "X-RateLimit-Reset": rateLimitResult.reset.toString(),
          },
        },
      )
    }
    // </CHANGE>

    const body = await request.json()

    const validationResult = validateContactData(body)
    if (!validationResult.isValid) {
      return NextResponse.json({ error: "Validation failed", details: validationResult.errors }, { status: 400 })
    }

    const { name, email, subject, category, message } = validationResult.sanitized
    // </CHANGE>

    console.log("[v0] Contact form submission:", { name, email, subject, category })
    console.log("[v0] Attempting to send contact email...")
    console.log("[v0] From:", `${name} <contact@flightmentor.app>`)
    console.log("[v0] To: cdelaurie@flightmentor.app")
    console.log("[v0] Reply-To:", email)

    const { data, error } = await resend.emails.send({
      from: `${name} <contact@flightmentor.app>`,
      to: ["cdelaurie@flightmentor.app"],
      replyTo: email,
      subject: `[FlightMentor] ${category.toUpperCase()}: ${subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px;">
            New Contact Form Submission
          </h2>
          
          <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Category:</strong> ${category}</p>
            <p><strong>Subject:</strong> ${subject}</p>
          </div>
          
          <div style="margin: 20px 0;">
            <h3 style="color: #374151;">Message:</h3>
            <div style="background: white; padding: 15px; border-left: 4px solid #2563eb; border-radius: 4px;">
              ${message.replace(/\n/g, "<br>")}
            </div>
          </div>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 14px;">
            <p>This message was sent from the FlightMentor contact form.</p>
            <p>You can reply directly to this email to respond to ${name}.</p>
          </div>
        </div>
      `,
    })

    if (error) {
      console.error("[v0] Resend error:", error)
      console.error("[v0] Resend error details:", JSON.stringify(error, null, 2))
      return NextResponse.json({ error: "Failed to send email", details: error }, { status: 500 })
    }

    console.log("[v0] Contact email sent successfully:", data)
    console.log("[v0] Full Resend response:", JSON.stringify({ data, error }, null, 2))
    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error("[v0] Contact form error:", error)
    console.error("[v0] Error details:", JSON.stringify(error, null, 2))
    return NextResponse.json({ error: "Internal server error", details: String(error) }, { status: 500 })
  }
}
