import { FlightQAInterface } from "@/components/flight-qa-interface"

export default function Home() {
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
        sameAs: [
          // Add your social media URLs here when available
          // "https://twitter.com/flightmentor",
          // "https://facebook.com/flightmentor",
          // "https://linkedin.com/company/flightmentor",
          // "https://instagram.com/flightmentor",
        ],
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
          availability: "https://schema.org/InStock",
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
          availability: "https://schema.org/InStock",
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

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main className="min-h-screen bg-background">
        <FlightQAInterface />
      </main>
    </>
  )
}
