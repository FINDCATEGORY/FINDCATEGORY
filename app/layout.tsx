import type { Metadata } from "next"
import { Analytics } from "@vercel/analytics/next"
import { STUDIO_CONFIG } from "@/data/studio"
import "./globals.css"

export const metadata: Metadata = {
  metadataBase: new URL(STUDIO_CONFIG.domain),
  title: {
    default: `${STUDIO_CONFIG.brandName} | AI 홈페이지 제작 & 브랜딩 스튜디오`,
    template: `%s | ${STUDIO_CONFIG.brandName}`,
  },
  description: STUDIO_CONFIG.description,
  keywords: [
    "AI 홈페이지 제작",
    "Next.js 개발",
    "브랜딩 스튜디오",
    "브랜드 디자인",
    "영상 제작",
    "아트드로잉",
    "UI/UX 디자인",
    "맞춤형 웹사이트 제작",
    "SEO 최적화",
    STUDIO_CONFIG.companyName,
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
    title: `${STUDIO_CONFIG.brandName} | AI 홈페이지 제작 & 브랜딩 스튜디오`,
    description: STUDIO_CONFIG.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${STUDIO_CONFIG.brandName} | AI 홈페이지 제작 & 브랜딩 스튜디오`,
    description: STUDIO_CONFIG.description,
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
