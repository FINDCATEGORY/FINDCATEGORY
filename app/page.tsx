import { StudioDesktopShell } from "@/components/studio-desktop-shell"
import {
  BRANDING_PRICING_OPTIONS,
  BRANDING_SUB_SERVICES,
  PRICING_TIERS,
  SERVICE_PILLARS,
  STUDIO_CONFIG,
  STUDIO_FAQS,
  STUDIO_INFO,
  STUDIO_PROCESS,
} from "@/data/studio"
import { PORTFOLIO_PROJECTS } from "@/data/portfolio"

export default function Home() {
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "ProfessionalService",
      name: `${STUDIO_INFO.companyName} (${STUDIO_CONFIG.brandName})`,
      url: STUDIO_CONFIG.domain,
      email: STUDIO_INFO.email,
      telephone: STUDIO_INFO.phone,
      description: STUDIO_CONFIG.description,
      areaServed: "KR",
      serviceType: [
        ...SERVICE_PILLARS.map((pillar) => `${pillar.title} (${pillar.caption})`),
        ...BRANDING_SUB_SERVICES.map((sub) => `브랜딩 - ${sub.title}`),
      ],
      priceRange: "₩2,500,000 - ₩10,000,000+",
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: STUDIO_CONFIG.brandName,
      url: STUDIO_CONFIG.domain,
      description: STUDIO_CONFIG.description,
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
      <main
        className="sr-only"
        aria-label={`${STUDIO_CONFIG.brandName} AI 홈페이지 제작 및 브랜딩 스튜디오 안내`}
      >
        <h1>
          {STUDIO_CONFIG.brandName} — AI 홈페이지와 브랜딩, 한 팀이 끝까지.
        </h1>
        <p>
          기획 · UI/UX · Next.js 개발 · SEO로 전환되는 홈페이지를 만들고, 디자인 · 영상 · 아트드로잉으로 브랜드의 표정을 맞춥니다.
        </p>

        <section>
          <h2>2대 축 제작 서비스</h2>
          <ul>
            {SERVICE_PILLARS.map((pillar) => (
              <li key={pillar.id}>
                <h3>{pillar.title}</h3>
                <p>{pillar.caption}</p>
                {pillar.subServices && pillar.subServices.length > 0 && (
                  <ul>
                    {pillar.subServices.map((sub) => (
                      <li key={sub.id}>
                        {sub.title}: {sub.description}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>실제 운영 포트폴리오 ({PORTFOLIO_PROJECTS.length}건)</h2>
          <ul>
            {PORTFOLIO_PROJECTS.map((project) => (
              <li key={project.id}>
                <h3>{project.title}</h3>
                <p>
                  {project.client} ({project.duration} · {project.scopeLabel}) — {project.summary}
                </p>
                {project.liveUrl && <p>라이브 URL: {project.liveUrl}</p>}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>제작 프로세스 (5단계)</h2>
          <ol>
            {STUDIO_PROCESS.map((step) => (
              <li key={step.step}>
                {step.step}. {step.title} ({step.duration}): {step.summary}
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2>요금 안내 및 브랜딩 옵션</h2>
          <ul>
            {PRICING_TIERS.map((tier) => (
              <li key={tier.id}>
                {tier.name} ({tier.priceLabel}, {tier.duration}): {tier.description}
              </li>
            ))}
            {BRANDING_PRICING_OPTIONS.map((option) => (
              <li key={option.id}>
                {option.title} ({option.priceLabel}, {option.duration}): {option.subtitle}
              </li>
            ))}
          </ul>
          <p>
            착수 시 선금 50%, 최종 검수 및 런칭 완료 시 잔금 50% 분할 결제(전자세금계산서 발행 가능) · 잔금 정산 시 소유권 귀속 · 런칭 후 30일 무상 안정화 지원
          </p>
        </section>

        <section>
          <h2>스튜디오 정보</h2>
          <p>
            상호: {STUDIO_INFO.companyName} / 대표: {STUDIO_INFO.ceoName} / 사업자등록번호:{" "}
            {STUDIO_INFO.businessRegistrationNumber} / 연락처: {STUDIO_INFO.phone} / 웹사이트:{" "}
            {STUDIO_INFO.website} / 이메일: {STUDIO_INFO.email}
          </p>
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
