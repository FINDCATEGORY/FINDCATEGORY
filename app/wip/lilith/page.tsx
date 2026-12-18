import type { Metadata } from "next"
import { LilithMallApp } from "@/components/lilith/lilith-mall-app"

export const metadata: Metadata = {
  title: "LILITH — Global Online Store Draft",
  description:
    "In pursuit of a permanent wardrobe. LILITH seasonless Series global store prototype.",
  robots: {
    index: false,
    follow: false,
  },
}

export default function LilithWipPage() {
  return <LilithMallApp />
}
