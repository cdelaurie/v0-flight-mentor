# Email Setup Instructions

## Required Environment Variable

To enable email functionality for the contact form, you need to add the following environment variable to your Vercel project:

### RESEND_API_KEY

1. Sign up for a free account at [resend.com](https://resend.com)
2. Create an API key in your Resend dashboard
3. Add the environment variable to your Vercel project:
   - Go to your Vercel project settings
   - Navigate to Environment Variables
   - Add: `RESEND_API_KEY` with your API key value

## How it works

- Contact form submissions are sent to: **chasedelaurie@gmail.com**
- The email includes all form data (name, email, category, subject, message)
- Users can reply directly to the email to respond to the sender
- Form includes proper error handling and success notifications

## Testing

Once the environment variable is set up, the contact form will:
1. Send real emails to chasedelaurie@gmail.com
2. Show success/error messages to users
3. Clear the form after successful submission

## Free Tier Limits

Resend free tier includes:
- 3,000 emails per month
- 100 emails per day
- No credit card required
