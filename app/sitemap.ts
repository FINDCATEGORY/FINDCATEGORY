import type { MetadataRoute } from "next"
import { STUDIO_CONFIG } from "@/data/studio"
import { PORTFOLIO_PROJECTS } from "@/data/portfolio"

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = STUDIO_CONFIG.domain.replace(/\/$/, "")
  const now = new Date()

  const sectionEntries: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/?folder=portfolio`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/?folder=services`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/?folder=process`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/?folder=pricing`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/?folder=faq`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/?folder=contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
  ]

  const projectEntries: MetadataRoute.Sitemap = PORTFOLIO_PROJECTS.map((project) => ({
    url: `${baseUrl}/?project=${project.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }))

  return [...sectionEntries, ...projectEntries]
}
