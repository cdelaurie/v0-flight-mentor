import { type NextRequest, NextResponse } from "next/server"
import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(request: NextRequest) {
  try {
    const { userName, userEmail, suggestionText, category } = await request.json()

    // NOTE: To send to cdelaurie@flightmentor.app, you need to verify your domain at resend.com/domains
    // For now, using the verified testing email address
    const { data, error } = await resend.emails.send({
      from: "FlightMentor <noreply@resend.dev>",
      to: ["chasedelaurie@gmail.com"], // Using verified testing email
      replyTo: userEmail,
      subject: `[FlightMentor] New Feature Suggestion: ${category}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px;">
            New Feature Suggestion
          </h2>
          
          <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>From:</strong> ${userName}</p>
            <p><strong>Email:</strong> ${userEmail}</p>
            <p><strong>Category:</strong> ${category}</p>
          </div>
          
          <div style="margin: 20px 0;">
            <h3 style="color: #374151;">Suggestion:</h3>
            <div style="background: white; padding: 15px; border-left: 4px solid #2563eb; border-radius: 4px;">
              ${suggestionText.replace(/\n/g, "<br>")}
            </div>
          </div>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 14px;">
            <p>This suggestion was submitted from the FlightMentor community page.</p>
            <p>You can reply directly to this email to respond to ${userName}.</p>
          </div>
        </div>
      `,
    })

    if (error) {
      console.error("Resend error:", error)
      return NextResponse.json({ error: "Failed to send email" }, { status: 500 })
    }

    console.log("Feature suggestion email sent successfully:", data)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Feature suggestion email error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
