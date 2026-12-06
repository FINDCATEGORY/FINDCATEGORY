export type ProjectCategory = "brand" | "landing" | "saas" | "commerce" | "renewal"

export interface ProjectCategoryMeta {
  id: ProjectCategory
  label: string
  dotColor: string
  description: string
}

export const PROJECT_CATEGORIES: ProjectCategoryMeta[] = [
  {
    id: "brand",
    label: "기업 · 브랜드",
    dotColor: "bg-blue-500",
    description: "신뢰와 아이덴티티를 담는 공식 홈페이지",
  },
  {
    id: "landing",
    label: "랜딩페이지",
    dotColor: "bg-emerald-500",
    description: "문의·사전신청 전환율에 집중한 캠페인 웹",
  },
  {
    id: "saas",
    label: "SaaS · 웹앱",
    dotColor: "bg-violet-500",
    description: "대시보드 및 인터랙티브 프로덕트 인터페이스",
  },
  {
    id: "commerce",
    label: "이커머스",
    dotColor: "bg-amber-500",
    description: "브랜드 스토어와 감도 높은 구매 경험",
  },
  {
    id: "renewal",
    label: "리뉴얼",
    dotColor: "bg-rose-500",
    description: "기존 사이트 UX·속도·SEO 전면 개편",
  },
]

export interface PortfolioProject {
  id: string
  slug: string
  title: string
  client: string
  category: ProjectCategory
  year: string
  duration: string
  summary: string
  thumbnailGradient: string
  thumbnailBadge: string
  previewDomain: string
  liveUrl?: string
  demoVideoUrl?: string
  techStack: string[]
  deliverables: string[]
  metrics: Array<{ label: string; value: string }>
  challenge: string
  solution: string
  featured: boolean
}

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: "proj-evasion-outdoor",
    slug: "evasion-outdoor",
    title: "EVASION 하이퍼포먼스 아웃도어 브랜드 웹사이트",
    client: "EVASION",
    category: "commerce",
    year: "2026",
    duration: "3주",
    summary:
      "현대 탐험가를 위한 경량·고내구성 아웃도어 기어 브랜드 EVASION의 에디토리얼 룩북과 제품 쇼케이스 웹사이트",
    thumbnailGradient: "from-stone-900 via-emerald-950 to-zinc-900",
    thumbnailBadge: "Outdoor Brand",
    previewDomain: "v0-evasion-website.vercel.app",
    liveUrl: "https://v0-evasion-website.vercel.app/",
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Responsive UI"],
    deliverables: ["브랜드 메인 히어로", "제품 쇼케이스", "반응형 룩북", "인터랙션 연출"],
    metrics: [
      { label: "라이브 데모", value: "Live" },
      { label: "모바일 최적화", value: "100%" },
      { label: "로딩 성능", value: "Fast" },
    ],
    challenge:
      "아웃도어 기어의 기술력과 브랜드만의 모험적 무드를 동시에 전달하면서도 제품 탐색 흐름을 직관적으로 유지해야 했습니다.",
    solution:
      "대담한 비주얼 섹션과 정제된 타이포그래피, 직관적인 제품 큐레이션 레이아웃으로 몰입감 있는 브랜드 웹 경험을 완성했습니다.",
    featured: true,
  },
  {
    id: "proj-modern-agentic",
    slug: "modern-agentic",
    title: "Agentic 자율형 AI 에이전트 플랫폼 웹사이트",
    client: "Agentic",
    category: "saas",
    year: "2026",
    duration: "2주",
    summary:
      "200+ 워크플로우 연동과 병렬 AI 에이전트 실행을 소개하는 모던 다크톤 AI SaaS 랜딩 및 제품 쇼케이스",
    thumbnailGradient: "from-zinc-950 via-indigo-950 to-slate-900",
    thumbnailBadge: "AI Platform",
    previewDomain: "v0-modern-agentic.vercel.app",
    liveUrl: "https://v0-modern-agentic.vercel.app/",
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "AI UI"],
    deliverables: ["AI 제품 히어로", "기능 아키텍처 뷰", "다크모드 UI", "전환 섹션"],
    metrics: [
      { label: "라이브 데모", value: "Live" },
      { label: "모바일 최적화", value: "100%" },
      { label: "로딩 성능", value: "Fast" },
    ],
    challenge:
      "자율형 AI 에이전트의 복잡한 실행 구조와 연동 생태계를 첫 방문자도 즉시 이해할 수 있도록 시각화할 필요가 있었습니다.",
    solution:
      "하이테크 다크 UI와 명쾌한 컴포넌트 카드, 인터랙티브 워크플로우 섹션으로 기술 신뢰도와 전환 동선을 끌어올렸습니다.",
    featured: true,
  },
  {
    id: "proj-monolith-arch",
    slug: "monolith-architecture",
    title: "모놀리스 건축사사무소 공식 웹사이트",
    client: "Monolith Architects",
    category: "brand",
    year: "2026",
    duration: "4주",
    summary:
      "건축 포트폴리오의 공간감을 극대화한 미니멀 그리드 아카이브와 B2B 프로젝트 의뢰 퍼널 구축",
    thumbnailGradient: "from-slate-800 via-zinc-700 to-slate-900",
    thumbnailBadge: "Brand Architecture",
    previewDomain: "monolith-arch.kr",
    liveUrl: "https://findcategory.co.kr",
    demoVideoUrl: "https://www.youtube.com/embed/p1oE_mI9FkE",
    techStack: ["Next.js 15", "TypeScript", "Tailwind CSS", "CMS"],
    deliverables: ["정보 구조(IA)", "UI/UX 디자인", "반응형 개발", "SEO 최적화"],
    metrics: [
      { label: "프로젝트 문의 증가", value: "+78%" },
      { label: "평균 체류 시간", value: "3분 40초" },
      { label: "Lighthouse 성능", value: "98점" },
    ],
    challenge:
      "기존 홈페이지가 고해상도 건축 사진 로딩 지연으로 모바일 이탈률이 65%에 달했고, 설계 문의 동선이 분산되어 있었습니다.",
    solution:
      "적응형 이미지 최적화와 정갈한 에디토리얼 그리드를 설계하고, 모든 프로젝트 상세 하단에 '유사 공간 설계 문의' CTA를 연결했습니다.",
    featured: true,
  },
  {
    id: "proj-pulse-ai",
    slug: "pulse-ai-launch",
    title: "Pulse AI 워크플로우 SaaS 런칭 페이지",
    client: "Pulse Labs",
    category: "landing",
    year: "2026",
    duration: "2주",
    summary:
      "B2B AI 자동화 툴의 핵심 기능을 인터랙티브 제품 목업으로 시연하고 사전 데모 신청률을 끌어올린 고전환 랜딩페이지",
    thumbnailGradient: "from-blue-600 via-indigo-600 to-violet-700",
    thumbnailBadge: "SaaS Launch",
    previewDomain: "pulse-labs.ai",
    liveUrl: "https://findcategory.co.kr",
    demoVideoUrl: "https://www.youtube.com/embed/3e2v_iX31-o",
    techStack: ["Next.js", "React 19", "Tailwind CSS", "Resend"],
    deliverables: ["전환 카피 구조화", "인터랙티브 목업", "데모 신청 API", "GA4 세팅"],
    metrics: [
      { label: "데모 신청 전환율", value: "8.4%" },
      { label: "LCP 로딩 속도", value: "0.8초" },
      { label: "광고 ROAS 개선", value: "2.3배" },
    ],
    challenge:
      "복잡한 AI 제품 기능을 텍스트 중심으로 설명하다 보니 광고 유입 방문자가 10초 내에 이탈하는 문제가 있었습니다.",
    solution:
      "첫 화면에서 핵심 워크플로우를 macOS 스타일 인터랙티브 프리뷰로 바로 보여주고, 3단계 입력의 초간단 데모 신청 폼을 배치했습니다.",
    featured: true,
  },
  {
    id: "proj-verve-cloud",
    slug: "verve-analytics-workspace",
    title: "Verve 리테일 데이터 분석 웹앱 UI",
    client: "Verve Commerce",
    category: "saas",
    year: "2026",
    duration: "6주",
    summary:
      "다지점 매출·재고 지표를 실시간 필터링하고 리포트를 생성하는 엔터프라이즈 SaaS 대시보드 및 디자인 시스템 구축",
    thumbnailGradient: "from-violet-700 via-purple-700 to-indigo-900",
    thumbnailBadge: "SaaS Dashboard",
    previewDomain: "app.vervecommerce.io",
    techStack: ["Next.js", "TypeScript", "Recharts", "Radix UI"],
    deliverables: ["디자인 시스템", "대시보드 UI 개발", "다크모드", "권한별 뷰"],
    metrics: [
      { label: "업무 리포트 시간", value: "-62%" },
      { label: "컴포넌트 재사용률", value: "88%" },
      { label: "고객 온보딩 완료", value: "+41%" },
    ],
    challenge:
      "기능이 누적되면서 화면마다 UI 패턴이 달라져 신규 고객사 담당자의 학습 비용이 높아지고 개발 속도가 저하되었습니다.",
    solution:
      "토큰 기반의 통합 디자인 시스템과 키보드 단축키(⌘K) 기반 탐색 구조를 도입해 운영 효율과 일관성을 동시에 확보했습니다.",
    featured: true,
  },
  {
    id: "proj-atelier-sol",
    slug: "atelier-sol-flagship",
    title: "아틀리에 솔(SOL) 프래그런스 D2C 플래그십 스토어",
    client: "Atelier SOL",
    category: "commerce",
    year: "2026",
    duration: "5주",
    summary:
      "향의 무드를 시각적 큐레이션으로 전달하고 개인 맞춤 향 추천 퀴즈를 통해 객단가를 높인 D2C 브랜드 스토어",
    thumbnailGradient: "from-amber-600 via-stone-700 to-zinc-900",
    thumbnailBadge: "D2C Flagship",
    previewDomain: "atelier-sol.com",
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Payment API"],
    deliverables: ["브랜드 스토어 UI", "향 추천 퀴즈", "모바일 결제 UX", "SEO"],
    metrics: [
      { label: "모바일 구매 전환", value: "+54%" },
      { label: "평균 객단가", value: "+29%" },
      { label: "페이지 로드 속도", value: "1.1초" },
    ],
    challenge:
      "템플릿 기반 쇼핑몰의 획일화된 레이아웃 때문에 하이엔드 브랜드 감도가 전달되지 않고 재방문율이 낮았습니다.",
    solution:
      "여백과 타이포그래피 중심의 룩북형 상품 상세와 30초 맞춤 추천 인터랙션을 결합해 브랜드 경험과 매출을 함께 개선했습니다.",
    featured: true,
  },
  {
    id: "proj-kinetix-renewal",
    slug: "kinetix-robotics-renewal",
    title: "키네틱스 로보틱스 글로벌 사이트 전면 리뉴얼",
    client: "Kinetix Robotics",
    category: "renewal",
    year: "2025",
    duration: "4주",
    summary:
      "노후화된 제조 기업 홈페이지를 한·영 다국어 지원과 제품 스펙 비교 기능이 담긴 현대적 B2B 플랫폼으로 개편",
    thumbnailGradient: "from-rose-600 via-slate-800 to-zinc-950",
    thumbnailBadge: "Global Renewal",
    previewDomain: "kinetix-robotics.com",
    techStack: ["Next.js", "TypeScript", "i18n", "JSON-LD"],
    deliverables: ["UX/SEO 진단", "한·영 다국어", "제품 스펙 필터", "리다이렉트 설계"],
    metrics: [
      { label: "해외 바이어 문의", value: "+115%" },
      { label: "자연 검색 유입", value: "+92%" },
      { label: "모바일 사용성", value: "100점" },
    ],
    challenge:
      "PC 전용 구형 사이트로 해외 바이어가 모바일에서 제품 스펙을 확인할 수 없었고 검색 엔진 노출도 정체 상태였습니다.",
    solution:
      "기존 URL 자산을 보존하는 리다이렉트 전략과 함께 스펙 필터링·기술 자료 다운로드·국가별 문의 라우팅을 구축했습니다.",
    featured: false,
  },
  {
    id: "proj-nordic-clinic",
    slug: "nordic-dental-brand",
    title: "노르딕 덴탈 스튜디오 브랜드 & 예약 웹",
    client: "Nordic Dental Clinic",
    category: "brand",
    year: "2025",
    duration: "3주",
    summary:
      "차분하고 신뢰감 있는 스튜디오 톤의 진료 안내와 모바일 1분 간편 상담 예약 플로우를 결합한 메디컬 브랜드 웹",
    thumbnailGradient: "from-sky-600 via-cyan-700 to-slate-800",
    thumbnailBadge: "Medical Brand",
    previewDomain: "nordicdental.kr",
    techStack: ["Next.js", "Tailwind CSS", "Zod", "Webhook"],
    deliverables: ["브랜드 리디자인", "진료과목 가이드", "간편 예약 폼", "로컬 SEO"],
    metrics: [
      { label: "온라인 예약 비율", value: "+68%" },
      { label: "전화 응대 부담", value: "-35%" },
      { label: "모바일 이탈률", value: "-44%" },
    ],
    challenge:
      "복잡한 팝업과 과도한 배너로 인해 신규 방문자가 진료 정보와 예약 버튼을 찾기 어려워했습니다.",
    solution:
      "불필요한 팝업을 모두 걷어내고 명확한 진료 카테고리, 투명한 프로세스 안내, 상시 접근 가능한 간편 예약 CTA로 재구성했습니다.",
    featured: false,
  },
]

export function getCategoryMeta(category: ProjectCategory): ProjectCategoryMeta {
  return (
    PROJECT_CATEGORIES.find((item) => item.id === category) || PROJECT_CATEGORIES[0]
  )
}
