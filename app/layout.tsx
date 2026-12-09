import type { Metadata } from "next"
import { Analytics } from "@vercel/analytics/next"
import { STUDIO_CONFIG } from "@/data/studio"
import "./globals.css"

export const metadata: Metadata = {
  metadataBase: new URL(STUDIO_CONFIG.domain),
  title: {
    default: `${STUDIO_CONFIG.brandName} | 맞춤형 브랜드 제작 스튜디오`,
    template: `%s | ${STUDIO_CONFIG.brandName}`,
  },
  description: STUDIO_CONFIG.description,
  keywords: [
    "웹사이트 제작",
    "홈페이지 제작",
    "맞춤형 웹사이트",
    "맞춤형 브랜드 제작 스튜디오",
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
    title: `${STUDIO_CONFIG.brandName} | 맞춤형 브랜드 제작 스튜디오`,
    description: STUDIO_CONFIG.tagline,
  },
  twitter: {
    card: "summary_large_image",
    title: `${STUDIO_CONFIG.brandName} | 맞춤형 브랜드 제작 스튜디오`,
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
    <html lang="ko" suppressHydrationWarning>
      <head>
        <link rel="stylesheet" href="/pretendardvariable.css" />
      </head>
      <body className="font-sans antialiased" suppressHydrationWarning>
        {children}
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  )
}
