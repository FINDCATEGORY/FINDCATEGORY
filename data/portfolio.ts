import type { ServicePillarId } from "./studio"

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
  pillars: ServicePillarId[]
  scopeLabel: string
  year: string
  duration: string
  summary: string
  thumbnailGradient: string
  thumbnailBadge: string
  previewDomain: string
  liveUrl?: string
  proxyOverflowFix?: boolean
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
    pillars: ["ai-web", "branding"],
    scopeLabel: "AI 홈페이지 + 브랜딩",
    year: "2026",
    duration: "3주",
    summary:
      "현대 탐험가를 위한 경량·고내구성 아웃도어 기어 브랜드 EVASION의 에디토리얼 룩북과 제품 쇼케이스 웹사이트",
    thumbnailGradient: "from-stone-900 via-emerald-950 to-zinc-900",
    thumbnailBadge: "AI 홈페이지 + 브랜딩",
    previewDomain: "v0-evasion-website.vercel.app",
    liveUrl: "https://v0-evasion-website.vercel.app/",
    proxyOverflowFix: true,
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Responsive UI"],
    deliverables: ["브랜드 디렉션", "브랜드 메인 히어로", "제품 쇼케이스", "반응형 룩북"],
    metrics: [
      { label: "제작 기간", value: "3주" },
      { label: "진행 범위", value: "AI 홈페이지 + 브랜딩" },
      { label: "운영 상태", value: "Live" },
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
    pillars: ["ai-web"],
    scopeLabel: "AI 홈페이지",
    year: "2026",
    duration: "2주",
    summary:
      "200+ 워크플로우 연동과 병렬 AI 에이전트 실행을 소개하는 모던 다크톤 AI SaaS 랜딩 및 제품 쇼케이스",
    thumbnailGradient: "from-zinc-950 via-indigo-950 to-slate-900",
    thumbnailBadge: "AI 홈페이지",
    previewDomain: "v0-modern-agentic.vercel.app",
    liveUrl: "https://v0-modern-agentic.vercel.app/",
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "AI UI"],
    deliverables: ["AI 제품 히어로", "기능 아키텍처 뷰", "다크모드 UI", "전환 섹션"],
    metrics: [
      { label: "제작 기간", value: "2주" },
      { label: "진행 범위", value: "AI 홈페이지" },
      { label: "운영 상태", value: "Live" },
    ],
    challenge:
      "자율형 AI 에이전트의 복잡한 실행 구조와 연동 생태계를 첫 방문자도 즉시 이해할 수 있도록 시각화할 필요가 있었습니다.",
    solution:
      "하이테크 다크 UI와 명쾌한 컴포넌트 카드, 인터랙티브 워크플로우 섹션으로 기술 신뢰도와 전환 동선을 끌어올렸습니다.",
    featured: true,
  },
  {
    id: "proj-gigi-energy",
    slug: "gigi-energy",
    title: "GiGi 에너지 드링크 브랜드 랜딩페이지",
    client: "GiGi",
    category: "landing",
    pillars: ["ai-web", "branding"],
    scopeLabel: "AI 홈페이지 + 브랜딩",
    year: "2026",
    duration: "2주",
    summary:
      "제로 슈거·천연 향료 에너지 드링크 브랜드 GiGi의 대담한 비주얼과 인터랙티브 플레이버 쇼케이스 랜딩페이지",
    thumbnailGradient: "from-zinc-950 via-lime-950 to-neutral-900",
    thumbnailBadge: "AI 홈페이지 + 브랜딩",
    previewDomain: "v0-gigi-energy-drink-landing-page.vercel.app",
    liveUrl: "https://v0-gigi-energy-drink-landing-page.vercel.app/",
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Interactive UI"],
    deliverables: ["브랜드 히어로", "플레이버 쇼케이스", "성분·혜택 섹션", "크리에이터·유통 CTA"],
    metrics: [
      { label: "제작 기간", value: "2주" },
      { label: "진행 범위", value: "AI 홈페이지 + 브랜딩" },
      { label: "운영 상태", value: "Live" },
    ],
    challenge:
      "MZ세대 타깃 음료 브랜드 특유의 에너제틱한 무드를 살리면서도 제품 라인업·성분 강점·파트너십 제안을 한 페이지 안에 직관적으로 담아야 했습니다.",
    solution:
      "고대비 네온 라임 포인트 컬러와 리드미컬한 모션 섹션, 플레이버별 선택형 쇼케이스로 브랜드 임팩트와 참여 전환율을 극대화했습니다.",
    featured: true,
  },
  {
    id: "proj-mono-architecture",
    slug: "mono-architecture",
    title: "MONO 친환경 모듈러 건축 브랜드 웹사이트",
    client: "MONO",
    category: "brand",
    pillars: ["ai-web", "branding"],
    scopeLabel: "AI 홈페이지 + 브랜딩",
    year: "2026",
    duration: "3주",
    summary:
      "지속 가능한 건축과 패시브 에너지 철학을 미니멀 에디토리얼 레이아웃과 인터랙티브 모델 쇼케이스로 풀어낸 MONO 공식 웹사이트",
    thumbnailGradient: "from-stone-950 via-neutral-900 to-zinc-800",
    thumbnailBadge: "AI 홈페이지 + 브랜딩",
    previewDomain: "v0-mono-six.vercel.app",
    liveUrl: "https://v0-mono-six.vercel.app/",
    proxyOverflowFix: true,
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Responsive UI"],
    deliverables: ["건축 브랜드 히어로", "모델별 쇼케이스", "지속가능성 스토리텔링", "인터랙티브 갤러리"],
    metrics: [
      { label: "제작 기간", value: "3주" },
      { label: "진행 범위", value: "AI 홈페이지 + 브랜딩" },
      { label: "운영 상태", value: "Live" },
    ],
    challenge:
      "친환경 모듈러 건축의 기술적 신뢰감과 절제된 건축 미학을 스크롤 흐름에 따라 몰입감 있게 전달해야 했습니다.",
    solution:
      "대형 타이포그래피 히어로, 공간 사진 중심의 스티키 갤러리, Compact·Standard·Premium 모델 비교 섹션으로 브랜드 격을 높였습니다.",
    featured: true,
  },
]

export function getCategoryMeta(category: ProjectCategory): ProjectCategoryMeta {
  return (
    PROJECT_CATEGORIES.find((item) => item.id === category) || PROJECT_CATEGORIES[0]
  )
}
