"use client"

import { FlightQAInterface } from "@/components/flight-qa-interface"
import { LandingHero } from "@/components/landing-hero"
import { useAuth } from "@/lib/auth-context"
import { useEffect } from "react"

export default function Home() {
  const { user, isLoading } = useAuth()

  useEffect(() => {
    const jsonLd = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "EducationalOrganization",
          "@id": "https://flightmentor.app/#organization",
          name: "FlightMentor",
          description: "AI-powered aviation training platform for student pilots and aviation professionals",
          url: "https://flightmentor.app",
          logo: {
            "@type": "ImageObject",
            url: "https://flightmentor.app/logo.png",
            width: 512,
            height: 512,
          },
          sameAs: [],
          contactPoint: {
            "@type": "ContactPoint",
            contactType: "Customer Support",
            availableLanguage: ["English"],
          },
        },
        {
          "@type": "WebSite",
          "@id": "https://flightmentor.app/#website",
          url: "https://flightmentor.app",
          name: "FlightMentor",
          description: "AI-powered flight training platform for student pilots",
          publisher: {
            "@id": "https://flightmentor.app/#organization",
          },
          potentialAction: {
            "@type": "SearchAction",
            target: {
              "@type": "EntryPoint",
              urlTemplate: "https://flightmentor.app/?q={search_term_string}",
            },
            "query-input": "required name=search_term_string",
          },
        },
        {
          "@type": "WebPage",
          "@id": "https://flightmentor.app/#webpage",
          url: "https://flightmentor.app",
          name: "FlightMentor - AI Flight Training & Checkride Prep for Student Pilots",
          description:
            "AI-powered flight training platform for student pilots. Get instant answers to aviation questions, practice realistic checkride scenarios, and master ATC communications.",
          isPartOf: {
            "@id": "https://flightmentor.app/#website",
          },
          about: {
            "@id": "https://flightmentor.app/#organization",
          },
          primaryImageOfPage: {
            "@type": "ImageObject",
            url: "https://flightmentor.app/og-image.jpg",
          },
        },
        {
          "@type": "Course",
          "@id": "https://flightmentor.app/#course",
          name: "AI-Powered Flight Training",
          description:
            "Comprehensive flight training program covering private pilot, instrument rating, and commercial pilot preparation with AI-powered instruction and realistic checkride practice.",
          provider: {
            "@id": "https://flightmentor.app/#organization",
          },
          educationalLevel: "Beginner to Advanced",
          coursePrerequisites: "Interest in aviation and flight training",
          hasCourseInstance: [
            {
              "@type": "CourseInstance",
              courseMode: "online",
              courseWorkload: "Self-paced",
            },
          ],
          offers: {
            "@type": "AggregateOffer",
            priceCurrency: "USD",
            lowPrice: "8.99",
            highPrice: "19.99",
            offerCount: "3",
          },
        },
        {
          "@type": "SoftwareApplication",
          "@id": "https://flightmentor.app/#software",
          name: "FlightMentor",
          applicationCategory: "EducationalApplication",
          operatingSystem: "Web Browser",
          offers: {
            "@type": "Offer",
            price: "8.99",
            priceCurrency: "USD",
          },
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: "4.8",
            ratingCount: "150",
            bestRating: "5",
            worstRating: "1",
          },
        },
      ],
    }

    const script = document.createElement("script")
    script.type = "application/ld+json"
    script.text = JSON.stringify(jsonLd)
    document.head.appendChild(script)

    return () => {
      document.head.removeChild(script)
    }
  }, [])

  if (isLoading) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </main>
    )
  }

  return <main className="min-h-screen bg-background">{user ? <FlightQAInterface /> : <LandingHero />}</main>
}
