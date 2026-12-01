import type { MetadataRoute } from "next"
import { STUDIO_CONFIG } from "@/data/studio"

export default function robots(): MetadataRoute.Robots {
  const baseUrl = STUDIO_CONFIG.domain.replace(/\/$/, "")
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  }
}
