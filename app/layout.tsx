import type { Metadata } from "next"
import { Geist, Geist_Mono, Noto_Sans_KR } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { STUDIO_CONFIG } from "@/data/studio"
import "./globals.css"

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
})

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
})

const notoSansKr = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sans-kr",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(STUDIO_CONFIG.domain),
  title: {
    default: `${STUDIO_CONFIG.brandName} | 맞춤형 웹사이트 제작 스튜디오`,
    template: `%s | ${STUDIO_CONFIG.brandName}`,
  },
  description: STUDIO_CONFIG.description,
  keywords: [
    "웹사이트 제작",
    "홈페이지 제작",
    "맞춤형 웹사이트",
    "웹 제작 스튜디오",
    "랜딩페이지 제작",
    "기업 홈페이지 리뉴얼",
    "SaaS 웹앱 개발",
    "Next.js 개발",
    "UI/UX 디자인",
    STUDIO_CONFIG.brandName,
  ],
  authors: [{ name: STUDIO_CONFIG.brandName, url: STUDIO_CONFIG.domain }],
  creator: STUDIO_CONFIG.brandName,
  publisher: STUDIO_CONFIG.brandName,
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: STUDIO_CONFIG.domain,
    siteName: STUDIO_CONFIG.brandName,
    title: `${STUDIO_CONFIG.brandName} | 맞춤형 웹사이트 제작 스튜디오`,
    description: STUDIO_CONFIG.tagline,
  },
  twitter: {
    card: "summary_large_image",
    title: `${STUDIO_CONFIG.brandName} | 맞춤형 웹사이트 제작 스튜디오`,
    description: STUDIO_CONFIG.tagline,
  },
  icons: {
    icon: [
      {
        url: "/fabicon.svg",
        type: "image/svg+xml",
      },
    ],
    shortcut: "/fabicon.svg",
    apple: "/fabicon.svg",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="ko"
      className={`${geist.variable} ${geistMono.variable} ${notoSansKr.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans antialiased" suppressHydrationWarning>
        {children}
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  )
}
