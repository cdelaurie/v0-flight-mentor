import type React from "react"
import type { Metadata } from "next"
import { Inter, JetBrains_Mono } from "next/font/google"
import { Toaster } from "@/components/ui/toaster"
import { Suspense } from "react"
import { GlobalNavigation } from "@/components/global-navigation"
import { ThemeProvider } from "@/components/theme-provider"
import { AuthProvider } from "@/lib/auth-context"
import Script from "next/script"
import "./globals.css"

const inter = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: {
    default: "FlightMentor - AI Flight Training & Checkride Prep for Student Pilots",
    template: "%s | FlightMentor",
  },
  description:
    "AI-powered flight training platform for student pilots. Get instant answers to aviation questions, practice realistic checkride scenarios, and master ATC communications. Pass your FAA checkride with confidence.",
  generator: "v0.app",
  metadataBase: new URL("https://flightmentor.app"),
  keywords: [
    "flight training",
    "student pilot",
    "learn to fly",
    "flight instruction",
    "flight lessons",
    "flying lessons",
    "pilot lessons",
    "flight instructor",
    "ground school",
    "flight school online",
    "how to become a pilot",
    "pilot training course",
    "aviation lessons",
    "checkride preparation",
    "FAA checkride",
    "private pilot license",
    "PPL training",
    "instrument rating",
    "commercial pilot",
    "aviation training",
    "flight school",
    "pilot training",
    "AI flight instructor",
    "aviation education",
    "flight exam prep",
    "ATC communications",
    "aviation Q&A",
    "flight student",
    "pilot checkride",
    "DPE preparation",
    "oral exam prep",
    "practical test standards",
    "aviation knowledge test",
    "flight training online",
    "virtual flight instructor",
    "learn aviation",
    "pilot certification",
    "flight training app",
  ],
  authors: [{ name: "FlightMentor" }],
  creator: "FlightMentor",
  publisher: "FlightMentor",
  applicationName: "FlightMentor",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    title: "FlightMentor - AI Flight Training & Checkride Prep for Student Pilots",
    description:
      "AI-powered flight training platform for student pilots. Get instant answers to aviation questions, practice realistic checkride scenarios, and master ATC communications. Pass your FAA checkride with confidence.",
    url: "https://flightmentor.app",
    siteName: "FlightMentor",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "FlightMentor - AI-Powered Flight Training Platform for Student Pilots",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "FlightMentor - AI Flight Training & Checkride Prep",
    description:
      "AI-powered flight training for student pilots. Practice checkrides, master ATC communications, and pass your FAA exam with confidence.",
    images: ["/og-image.jpg"],
    // creator: "@flightmentor", // Add your Twitter handle when available
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  category: "Education",
  referrer: "origin-when-cross-origin",
  verification: {
    google: "your-google-verification-code", // Replace with actual verification code from Google Search Console
    // yandex: "your-yandex-verification-code", // Add if targeting international markets
    // bing: "your-bing-verification-code", // Add for Bing Webmaster Tools
  },
  alternates: {
    canonical: "https://flightmentor.app",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <Script src="https://www.googletagmanager.com/gtag/js?id=G-C5C54W29HB" strategy="afterInteractive" />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-C5C54W29HB', {
            send_page_view: true,
            debug_mode: true
          });
          gtag('config', 'AW-17629968796');
          console.log('[v0] Google Analytics scripts loaded');
          console.log('[v0] GA Measurement ID: G-C5C54W29HB');
          console.log('[v0] Google Ads ID: AW-17629968796');
        `}
      </Script>
      <body className={`font-sans ${inter.variable} ${jetbrainsMono.variable}`}>
        <ThemeProvider>
          <AuthProvider>
            <GlobalNavigation />
            <Suspense fallback={null}>{children}</Suspense>
            <Toaster />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
