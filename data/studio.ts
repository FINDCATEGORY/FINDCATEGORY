export const STUDIO_CONFIG = {
  brandName: "Findcategory",
  studioTitle: "Findcategory Web Studio",
  subtitle: "Custom Website Production Studio",
  tagline: "브랜드의 가치를 전환으로 완성하는 맞춤형 웹사이트 제작 스튜디오",
  description:
    "기획부터 UI/UX 디자인, 인터랙티브 프론트엔드 개발, SEO 최적화까지 — 비즈니스 목적에 정확히 맞춘 웹사이트를 제작합니다.",
  email: "hello@findcategory.co.kr",
  responseSla: "영업일 24시간 이내 회신",
  businessHours: "평일 10:00 – 19:00 (KST)",
  domain: "https://findcategory.co.kr",
} as const

export interface StudioMetric {
  label: string
  value: string
  detail: string
}

export const HERO_METRICS: StudioMetric[] = [
  {
    label: "평균 제작 기간",
    value: "2 – 5주",
    detail: "프로젝트 규모별 투명한 마일스톤 운영",
  },
  {
    label: "Lighthouse 성능",
    value: "95+ 점",
    detail: "Core Web Vitals 및 기술적 SEO 기본 최적화",
  },
  {
    label: "클라이언트 재의뢰율",
    value: "92%",
    detail: "런칭 이후 확장·고도화까지 장기 파트너십",
  },
]

export interface StudioServiceItem {
  id: string
  projectType: "ai-web" | "design" | "art-drawing" | "video"
  title: string
  description: string
  dotColor: string
}

export const STUDIO_SERVICES: StudioServiceItem[] = [
  {
    id: "service-ai-web",
    projectType: "ai-web",
    title: "AI 웹페이지 제작",
    description: "AI 기반 맞춤형 웹사이트 기획 및 제작",
    dotColor: "bg-blue-500",
  },
  {
    id: "service-design",
    projectType: "design",
    title: "디자인",
    description: "브랜드 · UI/UX · 그래픽 디자인",
    dotColor: "bg-violet-500",
  },
  {
    id: "service-art-drawing",
    projectType: "art-drawing",
    title: "아트드로잉",
    description: "맞춤 아트워크 및 일러스트 드로잉",
    dotColor: "bg-emerald-500",
  },
  {
    id: "service-video",
    projectType: "video",
    title: "영상촬영 및 편집",
    description: "브랜드 · 홍보 영상 촬영 및 후반 편집",
    dotColor: "bg-rose-500",
  },
]

export interface StudioProcessStep {
  step: string
  title: string
  duration: string
  summary: string
  activities: string[]
  deliverables: string[]
}

export const STUDIO_PROCESS: StudioProcessStep[] = [
  {
    step: "01",
    title: "요구사항 분석 · 기획",
    duration: "2 – 4일",
    summary: "비즈니스 목표, 타깃 고객, 핵심 전환 지표(CTA)를 정의하고 사이트 구조(IA)를 확정합니다.",
    activities: [
      "프로젝트 킥오프 미팅 및 레퍼런스 정렬",
      "정보 구조(IA) 및 핵심 페이지 와이어프레임 설계",
      "일정표(마일스톤) 및 기능 범위 확정",
    ],
    deliverables: ["사이트맵(IA)", "와이어프레임", "프로젝트 일정표"],
  },
  {
    step: "02",
    title: "UI/UX 디자인 · 시스템",
    duration: "4 – 7일",
    summary: "브랜드 아이덴티티를 반영한 컬러, 타이포그래피, 여백, 인터랙션 시안을 제작하고 피드백을 반영합니다.",
    activities: [
      "메인 페이지 키 비주얼 및 디자인 시스템 수립",
      "데스크톱 · 모바일 반응형 시안 제작",
      "피드백 수렴 및 최종 디자인 컨펌",
    ],
    deliverables: ["디자인 시스템 가이드", "전체 페이지 UI 시안"],
  },
  {
    step: "03",
    title: "프론트엔드 · 기능 개발",
    duration: "7 – 14일",
    summary: "Next.js · React · TypeScript 기반으로 빠르고 유지보수하기 좋은 프로덕션 코드를 구현합니다.",
    activities: [
      "반응형 마크업 및 마이크로 인터랙션 구현",
      "문의 폼, 알림, CMS/API 등 비즈니스 기능 연동",
      "중간 프리뷰 링크 공유로 실시간 진행 확인",
    ],
    deliverables: ["스테이징 프리뷰 URL", "소스코드 레포지토리"],
  },
  {
    step: "04",
    title: "QA · SEO · 성능 최적화",
    duration: "2 – 3일",
    summary: "기기별 크로스 브라우징 테스트와 메타데이터·OG·사이트맵·속도 최적화를 완료합니다.",
    activities: [
      "iOS/Android/Desktop 실기기 반응형 검증",
      "메타태그, OpenGraph, 구조화 데이터(JSON-LD) 점검",
      "이미지·폰트 최적화 및 Lighthouse 성능 튜닝",
    ],
    deliverables: ["QA 체크리스트", "SEO · 성능 리포트"],
  },
  {
    step: "05",
    title: "런칭 · 운영 안정화",
    duration: "런칭 후 30일",
    summary: "도메인 연결 및 프로덕션 배포 후, 초기 운영 안정화와 콘텐츠 관리 가이드를 제공합니다.",
    activities: [
      "커스텀 도메인 · SSL(HTTPS) 배포 및 모니터링",
      "GA4/검색엔진(Google·Naver) 등록 가이드",
      "런칭 후 30일 무상 버그 수정 및 안정화 지원",
    ],
    deliverables: ["운영 매뉴얼", "30일 무상 유지보수"],
  },
]

export interface PricingTier {
  id: "starter" | "growth" | "custom"
  name: string
  badge?: string
  priceLabel: string
  basePriceMan: number // 만원 단위 기준가
  duration: string
  target: string
  description: string
  features: string[]
  popular?: boolean
  defaultProjectType: "ai-web" | "design" | "art-drawing" | "video"
  defaultBudgetRange: "under-300" | "300-700" | "700-1500" | "over-1500"
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "starter",
    name: "Starter",
    badge: "빠른 런칭",
    priceLabel: "250만원 ~",
    basePriceMan: 250,
    duration: "약 1.5 – 2주",
    target: "신규 서비스 · 캠페인 · 초기 스타트업",
    description: "핵심 메시지를 선명하게 전달하고 문의·사전신청 전환에 집중한 원페이지/소규모 사이트",
    features: [
      "맞춤형 메인 랜딩 (1 – 3페이지 구성)",
      "PC · 모바일 완전 반응형 디자인",
      "제작 문의 / 사전신청 폼 + 이메일 알림",
      "기본 SEO 메타태그 · OG 이미지 세팅",
      "런칭 후 30일 무상 안정화 지원",
    ],
    defaultProjectType: "ai-web",
    defaultBudgetRange: "under-300",
  },
  {
    id: "growth",
    name: "Growth",
    badge: "가장 인기",
    priceLabel: "550만원 ~",
    basePriceMan: 550,
    duration: "약 3 – 5주",
    target: "성장기 기업 · 브랜드 · B2B 서비스",
    description: "포트폴리오, 서비스 소개, 콘텐츠 관리까지 브랜드 신뢰도를 완성하는 풀 패키지 웹사이트",
    features: [
      "맞춤형 다중 페이지 (5 – 10페이지 구성)",
      "브랜드 전용 디자인 시스템 & 다크모드 지원",
      "포트폴리오 / 블로그 CMS 연동",
      "인터랙션 모션 · 고급 기술적 SEO(JSON-LD)",
      "문의 DB 저장 + 실시간 Slack/이메일 알림",
      "런칭 후 30일 무상 안정화 + 운영 매뉴얼",
    ],
    popular: true,
    defaultProjectType: "ai-web",
    defaultBudgetRange: "300-700",
  },
  {
    id: "custom",
    name: "Custom",
    badge: "엔터프라이즈",
    priceLabel: "1,000만원 ~",
    basePriceMan: 1000,
    duration: "약 5 – 8주+",
    target: "SaaS · 커머스 · 맞춤형 웹 플랫폼",
    description: "회원/결제/대시보드/외부 API 연동 등 복잡한 비즈니스 로직이 포함된 커스텀 웹 애플리케이션",
    features: [
      "기획 · UX 리서치 · 풀스택 아키텍처 설계",
      "인증 · 권한 · 대시보드 · 결제/예약 기능",
      "다국어(KR/EN/JP) 및 대규모 트래픽 최적화",
      "전용 디자인 시스템 컴포넌트 라이브러리 납품",
      "전담 유지보수 SLA 협의 가능",
    ],
    defaultProjectType: "ai-web",
    defaultBudgetRange: "700-1500",
  },
]

export interface EstimateOption {
  id: string
  label: string
  description: string
  priceMan: number
  weeks: number
}

export const ESTIMATE_OPTIONS: EstimateOption[] = [
  {
    id: "opt-cms",
    label: "관리자 콘텐츠 편집 (CMS)",
    description: "포트폴리오·공지·블로그를 직접 추가/수정",
    priceMan: 80,
    weeks: 0.5,
  },
  {
    id: "opt-motion",
    label: "고급 인터랙션 · 모션",
    description: "스크롤 인터랙션 및 브랜드 시그니처 애니메이션",
    priceMan: 100,
    weeks: 0.5,
  },
  {
    id: "opt-i18n",
    label: "다국어 지원 (영문/일문)",
    description: "글로벌 방문자를 위한 다국어 전환 구조",
    priceMan: 90,
    weeks: 0.5,
  },
  {
    id: "opt-auth-db",
    label: "회원 · DB · 대시보드",
    description: "로그인, 데이터 저장 및 관리자 페이지 연동",
    priceMan: 180,
    weeks: 1.5,
  },
  {
    id: "opt-payment",
    label: "결제 · 예약 시스템 연동",
    description: "PG 결제 또는 캘린더 예약 플로우 구축",
    priceMan: 150,
    weeks: 1,
  },
  {
    id: "opt-branding",
    label: "카피라이팅 · 비주얼 에셋 보강",
    description: "전환 중심 카피 다듬기 및 목업 이미지 제작",
    priceMan: 70,
    weeks: 0.5,
  },
]

export interface StudioFaqItem {
  id: string
  category: "제작 진행" | "비용 · 계약" | "운영 · 유지보수"
  question: string
  answer: string
}

export const STUDIO_FAQS: StudioFaqItem[] = [
  {
    id: "faq-1",
    category: "제작 진행",
    question: "기획서나 디자인 레퍼런스가 아직 없어도 의뢰할 수 있나요?",
    answer:
      "네, 가능합니다. 킥오프 미팅을 통해 비즈니스 목표와 핵심 고객층을 함께 정리한 뒤, 정보 구조(IA)와 참고 레퍼런스 보드를 먼저 제안해 드립니다.",
  },
  {
    id: "faq-2",
    category: "제작 진행",
    question: "평균 제작 기간은 얼마나 걸리나요?",
    answer:
      "랜딩페이지는 평균 1.5~2주, 기업·브랜드 웹사이트는 3~5주, 기능 개발이 포함된 SaaS/웹앱은 5~8주 정도 소요됩니다. 착수 전 단계별 일정표를 확정해 공유합니다.",
  },
  {
    id: "faq-3",
    category: "비용 · 계약",
    question: "결제 방식과 세금계산서 발행은 어떻게 진행되나요?",
    answer:
      "기본적으로 착수 시 선금 50%, 최종 검수 및 런칭 완료 시 잔금 50%로 분할 결제합니다. 법인/개인사업자 모두 전자세금계산서 발행 및 정식 용역 계약서 체결이 가능합니다.",
  },
  {
    id: "faq-4",
    category: "제작 진행",
    question: "진행 중 디자인이나 기능 수정은 몇 회까지 가능한가요?",
    answer:
      "기획·디자인 단계에서 각 2회 이상의 체계적인 피드백 라운드를 기본 포함합니다. 개발 착수 전 최종 시안을 합의하고 진행하므로 불필요한 재작업을 최소화합니다.",
  },
  {
    id: "faq-5",
    category: "운영 · 유지보수",
    question: "제작 완료 후 소스코드 소유권과 도메인·호스팅은 어떻게 되나요?",
    answer:
      "잔금 정산 완료 시 제작된 웹사이트의 소스코드와 디자인 산출물 소유권은 고객사에 귀속됩니다. 도메인 및 Vercel/클라우드 호스팅도 고객사 계정으로 직접 연결해 드립니다.",
  },
  {
    id: "faq-6",
    category: "운영 · 유지보수",
    question: "런칭 이후 간단한 텍스트 수정이나 유지보수도 지원되나요?",
    answer:
      "런칭 후 30일간 무상 버그 수정 및 안정화를 기본 제공합니다. 이후에도 CMS를 통해 직접 콘텐츠를 수정하거나, 필요에 따라 월 단위 유지보수·고도화 계약을 선택하실 수 있습니다.",
  },
  {
    id: "faq-7",
    category: "제작 진행",
    question: "검색엔진 최적화(SEO)와 모바일 반응형은 기본 포함인가요?",
    answer:
      "네, 모든 패키지에 모바일/태블릿/PC 반응형 레이아웃과 메타태그, OpenGraph(공유 미리보기), 사이트맵, 시맨틱 마크업, Core Web Vitals 성능 최적화가 기본 포함됩니다.",
  },
]
