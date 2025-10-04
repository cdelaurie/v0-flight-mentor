import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/dashboard/", "/messages/", "/settings/", "/profile/"],
      },
      {
        userAgent: "Googlebot",
        allow: ["/", "/pricing", "/help", "/create-account"],
        disallow: ["/api/", "/dashboard/", "/messages/", "/settings/", "/profile/"],
      },
    ],
    sitemap: "https://flightmentor.app/sitemap.xml",
  }
}
