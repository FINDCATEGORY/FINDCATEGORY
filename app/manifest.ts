import type { MetadataRoute } from "next"
import { STUDIO_CONFIG } from "@/data/studio"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${STUDIO_CONFIG.brandName} | AI 홈페이지 제작 & 브랜딩 스튜디오`,
    short_name: STUDIO_CONFIG.brandName,
    description: STUDIO_CONFIG.description,
    start_url: "/",
    display: "standalone",
    background_color: "#ccd0d3",
    theme_color: "#f5f5f7",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  }
}
