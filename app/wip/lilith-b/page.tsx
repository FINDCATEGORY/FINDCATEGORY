import type { Metadata } from "next"
import { Lilith032cApp } from "@/components/lilith/lilith-032c-app"

export const metadata: Metadata = {
  title: 'LILITH — Issue #08 "LEGACY MANAGEMENT" Global Store Draft',
  description:
    "LILITH Global Store & Editorial Archive prototype (032c-inspired layout).",
  robots: {
    index: false,
    follow: false,
  },
}

export default function LilithBPage() {
  return <Lilith032cApp />
}
