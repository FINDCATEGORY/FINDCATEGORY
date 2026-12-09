import { StudioDesktopShell } from "@/components/studio-desktop-shell"
import {
  PRICING_TIERS,
  STUDIO_CONFIG,
  STUDIO_FAQS,
  STUDIO_PROCESS,
  STUDIO_SERVICES,
} from "@/data/studio"
import { PORTFOLIO_PROJECTS } from "@/data/portfolio"

export default function Home() {
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "ProfessionalService",
      name: STUDIO_CONFIG.studioTitle,
      url: STUDIO_CONFIG.domain,
      email: STUDIO_CONFIG.email,
      description: STUDIO_CONFIG.description,
      areaServed: "KR",
      serviceType: STUDIO_SERVICES.map((s) => s.title),
      priceRange: "₩2,500,000 - ₩15,000,000+",
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: STUDIO_CONFIG.brandName,
      url: STUDIO_CONFIG.domain,
      description: STUDIO_CONFIG.tagline,
      inLanguage: "ko-KR",
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: STUDIO_FAQS.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    },
  ]

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* 검색엔진 크롤러 및 스크린리더를 위한 시맨틱 요약 콘텐츠 (데스크톱 UI 레이아웃 영향 없음) */}
      <main className="sr-only" aria-label={`${STUDIO_CONFIG.brandName} 맞춤형 브랜드 제작 스튜디오 안내`}>
        <h1>
          {STUDIO_CONFIG.brandName} — {STUDIO_CONFIG.tagline}
        </h1>
        <p>{STUDIO_CONFIG.description}</p>

        <section>
          <h2>웹사이트 제작 포트폴리오</h2>
          <ul>
            {PORTFOLIO_PROJECTS.map((project) => (
              <li key={project.id}>
                <h3>{project.title}</h3>
                <p>
                  {project.client} ({project.duration}) — {project.summary}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>제작 서비스</h2>
          <ul>
            {STUDIO_SERVICES.map((service) => (
              <li key={service.id}>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>제작 프로세스</h2>
          <ol>
            {STUDIO_PROCESS.map((step) => (
              <li key={step.step}>
                {step.step}. {step.title} ({step.duration}): {step.summary}
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2>요금 안내</h2>
          <ul>
            {PRICING_TIERS.map((tier) => (
              <li key={tier.id}>
                {tier.name} ({tier.priceLabel}, {tier.duration}): {tier.description}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>자주 묻는 질문</h2>
          <dl>
            {STUDIO_FAQS.map((faq) => (
              <div key={faq.id}>
                <dt>{faq.question}</dt>
                <dd>{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <StudioDesktopShell />
    </>
  )
}
