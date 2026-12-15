export interface StudioInfo {
  companyName: string
  brandName: string
  ceoName: string
  businessRegistrationNumber: string
  phone: string
  website: string
  websiteUrl: string
  email: string
  responseSla: string
  businessHours: string
}

export const STUDIO_INFO: StudioInfo = {
  companyName: "파인드카테고리",
  brandName: "Findcategory",
  ceoName: "조건",
  businessRegistrationNumber: "540-18-01327",
  phone: "010-7576-3031",
  website: "www.findcategory.co.kr",
  websiteUrl: "https://www.findcategory.co.kr",
  email: "hello@findcategory.co.kr",
  responseSla: "영업일 24시간 이내 회신",
  businessHours: "평일 10:00 – 19:00 (KST)",
}

export const STUDIO_CONFIG = {
  companyName: STUDIO_INFO.companyName,
  brandName: STUDIO_INFO.brandName,
  ceoName: STUDIO_INFO.ceoName,
  businessRegistrationNumber: STUDIO_INFO.businessRegistrationNumber,
  phone: STUDIO_INFO.phone,
  website: STUDIO_INFO.website,
  studioTitle: "Findcategory Web Studio",
  subtitle: "Custom Brand Production Studio",
  tagline: "브랜드의 가치를 전환으로 완성하는 맞춤형 브랜드 제작 스튜디오",
  description:
    "AI 맞춤 설계 · Next.js 개발 기반의 AI 홈페이지 제작부터 디자인 · 영상 · 아트드로잉 브랜딩까지 — 비즈니스 목적에 정확히 맞춘 브랜드 경험을 제작합니다.",
  email: STUDIO_INFO.email,
  responseSla: STUDIO_INFO.responseSla,
  businessHours: STUDIO_INFO.businessHours,
  domain: STUDIO_INFO.websiteUrl,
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

export type ServicePillarId = "ai-web" | "branding"
export type BrandingSubServiceId = "design" | "video" | "art-drawing"

export interface StudioServiceSubItem {
  id: string
  key: BrandingSubServiceId
  projectType: "design" | "video" | "art-drawing"
  title: string
  description: string
  dotColor: string
}

export interface StudioServiceItem {
  id: string
  pillarId: ServicePillarId
  axisOrder: 1 | 2
  projectType: "ai-web" | "design" | "art-drawing" | "video"
  title: string
  caption: string
  description: string
  dotColor: string
  subServices?: StudioServiceSubItem[]
}

export const BRANDING_SUB_SERVICES: StudioServiceSubItem[] = [
  {
    id: "branding-design",
    key: "design",
    projectType: "design",
    title: "디자인",
    description: "브랜드 BI/CI · UI/UX · 그래픽 · 편집 디자인",
    dotColor: "bg-violet-500",
  },
  {
    id: "branding-video",
    key: "video",
    projectType: "video",
    title: "영상",
    description: "브랜드 필름 · 홍보 영상 촬영/편집 · 숏폼 · 모션그래픽",
    dotColor: "bg-rose-500",
  },
  {
    id: "branding-art-drawing",
    key: "art-drawing",
    projectType: "art-drawing",
    title: "아트드로잉",
    description: "커스텀 일러스트 · 키비주얼 · 패키지/굿즈 아트워크",
    dotColor: "bg-emerald-500",
  },
]

export const SERVICE_PILLARS: StudioServiceItem[] = [
  {
    id: "service-ai-web",
    pillarId: "ai-web",
    axisOrder: 1,
    projectType: "ai-web",
    title: "AI 홈페이지 제작",
    caption: "AI 맞춤 설계 · Next.js 개발",
    description: "AI 맞춤 설계 · Next.js 개발",
    dotColor: "bg-blue-500",
  },
  {
    id: "service-branding",
    pillarId: "branding",
    axisOrder: 2,
    projectType: "design",
    title: "브랜딩",
    caption: "디자인 · 영상 · 아트드로잉",
    description: "디자인 · 영상 · 아트드로잉",
    dotColor: "bg-violet-500",
    subServices: BRANDING_SUB_SERVICES,
  },
]

export const STUDIO_SERVICES: StudioServiceItem[] = SERVICE_PILLARS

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
    title: "요구사항 분석·기획",
    duration: "2~4일",
    summary:
      "비즈니스 목표, 타깃 고객, 핵심 전환 지표(CTA)를 정의하고 AI 홈페이지 구조(IA) 및 브랜딩 범위를 확정합니다.",
    activities: [
      "프로젝트 킥오프 미팅 및 레퍼런스 정렬",
      "정보 구조(IA), 핵심 페이지 와이어프레임 및 브랜딩 범위 설계",
      "일정표(마일스톤) 및 최종 제작 범위 확정",
    ],
    deliverables: ["사이트맵(IA)", "와이어프레임", "프로젝트 일정표"],
  },
  {
    step: "02",
    title: "브랜드 디렉션·UI/UX 시안",
    duration: "4~7일",
    summary:
      "브랜드 무드와 톤앤매너를 정립하고 컬러·타이포그래피·반응형 UI/UX 시안 및 비주얼 디렉션을 확정합니다.",
    activities: [
      "브랜드 디렉션 수립 및 키 비주얼 무드보드 제안",
      "데스크톱 · 모바일 반응형 UI/UX 시안 제작",
      "피드백 수렴 및 최종 디자인 컨펌",
    ],
    deliverables: ["브랜드 디렉션 가이드", "전체 페이지 UI/UX 시안"],
  },
  {
    step: "03",
    title: "AI 웹 구축·브랜딩 제작",
    duration: "7~14일",
    summary:
      "Next.js 기반의 AI 맞춤형 웹사이트 개발과 함께 디자인·영상·아트드로잉 브랜드 에셋을 병행 제작합니다.",
    activities: [
      "Next.js · React · TypeScript 기반 반응형 웹 및 인터랙션 구현",
      "문의 폼, 알림, CMS/API 등 비즈니스 기능 연동",
      "선택 브랜딩 에셋(디자인 · 영상 · 아트드로잉) 제작 및 중간 프리뷰 공유",
    ],
    deliverables: ["스테이징 프리뷰 URL", "소스코드 레포지토리", "브랜딩 제작 산출물"],
  },
  {
    step: "04",
    title: "QA·SEO·통합 검수",
    duration: "2~3일",
    summary:
      "실기기 크로스 브라우징 QA와 기술적 SEO·성능 최적화, 브랜딩 에셋 최종 통합 검수를 완료합니다.",
    activities: [
      "iOS/Android/Desktop 실기기 반응형 및 기능 통합 QA",
      "메타태그, OpenGraph, 구조화 데이터(JSON-LD) 및 사이트맵 점검",
      "이미지·폰트 최적화, Lighthouse 성능 튜닝 및 최종 컨펌",
    ],
    deliverables: ["통합 QA 체크리스트", "SEO · 성능 리포트"],
  },
  {
    step: "05",
    title: "런칭·납품·30일 안정화",
    duration: "런칭 후 30일",
    summary:
      "도메인 연결 및 프로덕션 배포와 원본 산출물 납품을 완료하고, 런칭 후 30일간 무상 안정화를 지원합니다.",
    activities: [
      "커스텀 도메인 · SSL(HTTPS) 배포 및 원본 소스·브랜딩 파일 납품",
      "GA4/검색엔진(Google·Naver) 등록 및 운영 매뉴얼 안내",
      "런칭 후 30일 무상 버그 수정 및 운영 안정화 지원",
    ],
    deliverables: ["최종 납품 패키지", "운영 매뉴얼", "30일 무상 안정화"],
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
    priceLabel: "250만 원~",
    basePriceMan: 250,
    duration: "약 1.5 – 2주",
    target: "신규 서비스 · 캠페인 · 초기 스타트업",
    description:
      "AI 맞춤 설계와 Next.js 개발로 핵심 메시지를 선명하게 전달하고 문의·사전신청 전환에 집중한 원페이지/소규모 사이트",
    features: [
      "AI 맞춤 설계 기반 메인 랜딩 (1 – 3페이지 구성)",
      "Next.js 반응형 웹 개발 (PC · 모바일 최적화)",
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
    priceLabel: "550만 원~",
    basePriceMan: 550,
    duration: "약 3 – 5주",
    target: "성장기 기업 · 브랜드 · B2B 서비스",
    description:
      "포트폴리오, 서비스 소개, 콘텐츠 관리까지 브랜드 신뢰도와 전환을 완성하는 풀 패키지 AI 홈페이지",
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
    priceLabel: "1,000만 원~",
    basePriceMan: 1000,
    duration: "약 5 – 8주+",
    target: "SaaS · 커머스 · 맞춤형 웹 플랫폼",
    description:
      "회원/결제/대시보드/외부 API 연동 등 복잡한 비즈니스 로직이 포함된 커스텀 AI 웹 플랫폼",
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

export interface BrandingPricingOption {
  id: string
  subServiceId: BrandingSubServiceId
  projectType: "design" | "video" | "art-drawing"
  title: string
  subtitle: string
  priceLabel: string
  basePriceMan: number
  duration: string
  deliverables: string[]
}

export const BRANDING_PRICING_OPTIONS: BrandingPricingOption[] = [
  {
    id: "branding-opt-design",
    subServiceId: "design",
    projectType: "design",
    title: "브랜딩 · 디자인 옵션",
    subtitle: "BI/CI 로고 · 브랜드 가이드 · 상세페이지 · 그래픽 에셋",
    priceLabel: "120만 원~",
    basePriceMan: 120,
    duration: "1 – 2주",
    deliverables: ["로고 · 컬러/타이포 가이드", "키 비주얼 그래픽", "명함/소셜/상세페이지 에셋"],
  },
  {
    id: "branding-opt-video",
    subServiceId: "video",
    projectType: "video",
    title: "브랜딩 · 영상 옵션",
    subtitle: "브랜드 필름 · 홍보 영상 촬영/편집 · 숏폼 · 모션그래픽",
    priceLabel: "150만 원~",
    basePriceMan: 150,
    duration: "1 – 2주",
    deliverables: ["기획 · 스토리보드", "브랜드/제품 홍보 영상", "숏폼/모션그래픽 버전"],
  },
  {
    id: "branding-opt-art-drawing",
    subServiceId: "art-drawing",
    projectType: "art-drawing",
    title: "브랜딩 · 아트드로잉 옵션",
    subtitle: "커스텀 일러스트 · 브랜드 키비주얼 · 패키지/굿즈 아트워크",
    priceLabel: "80만 원~",
    basePriceMan: 80,
    duration: "1주 내외",
    deliverables: ["맞춤 일러스트 원화", "웹/패키지 적용 고해상도 파일", "굿즈/인쇄용 베리에이션"],
  },
]

export interface EstimateOption {
  id: string
  label: string
  description: string
  priceMan: number
  weeks: number
  category?: "web" | "branding"
}

export const ESTIMATE_OPTIONS: EstimateOption[] = [
  {
    id: "opt-cms",
    label: "관리자 콘텐츠 편집 (CMS)",
    description: "포트폴리오·공지·블로그를 직접 추가/수정",
    priceMan: 80,
    weeks: 0.5,
    category: "web",
  },
  {
    id: "opt-motion",
    label: "고급 인터랙션 · 모션",
    description: "스크롤 인터랙션 및 브랜드 시그니처 애니메이션",
    priceMan: 100,
    weeks: 0.5,
    category: "web",
  },
  {
    id: "opt-i18n",
    label: "다국어 지원 (영문/일문)",
    description: "글로벌 방문자를 위한 다국어 전환 구조",
    priceMan: 90,
    weeks: 0.5,
    category: "web",
  },
  {
    id: "opt-auth-db",
    label: "회원 · DB · 대시보드",
    description: "로그인, 데이터 저장 및 관리자 페이지 연동",
    priceMan: 180,
    weeks: 1.5,
    category: "web",
  },
  {
    id: "opt-payment",
    label: "결제 · 예약 시스템 연동",
    description: "PG 결제 또는 캘린더 예약 플로우 구축",
    priceMan: 150,
    weeks: 1,
    category: "web",
  },
  {
    id: "opt-branding",
    label: "브랜딩 · 디자인 패키지",
    description: "BI/CI 로고, 컬러·폰트 가이드 및 브랜드 그래픽 에셋 제작",
    priceMan: 120,
    weeks: 1,
    category: "branding",
  },
  {
    id: "opt-branding-video",
    label: "브랜딩 · 영상 제작",
    description: "브랜드 홍보 필름, 숏폼 또는 모션그래픽 콘텐츠 제작",
    priceMan: 150,
    weeks: 1,
    category: "branding",
  },
  {
    id: "opt-branding-art",
    label: "브랜딩 · 아트드로잉",
    description: "브랜드 전용 커스텀 일러스트 및 키비주얼 아트워크 제작",
    priceMan: 80,
    weeks: 0.5,
    category: "branding",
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
    question: "기획서나 레퍼런스가 아직 없어도 AI 홈페이지·브랜딩을 의뢰할 수 있나요?",
    answer:
      "네, 가능합니다. 킥오프 미팅을 통해 비즈니스 목표와 핵심 고객층을 함께 정리한 뒤, AI 홈페이지 정보 구조(IA)와 브랜딩(디자인·영상·아트드로잉) 참고 무드보드를 먼저 제안해 드립니다.",
  },
  {
    id: "faq-2",
    category: "제작 진행",
    question: "평균 제작 기간은 얼마나 걸리나요?",
    answer:
      "Starter 기준 AI 홈페이지는 약 1.5~2주, Growth 브랜드 웹사이트는 3~5주, Custom 플랫폼은 5~8주 정도 소요됩니다. 브랜딩(디자인·영상·아트드로잉) 옵션은 범위별로 1~2주 내외이며 착수 전 단계별 일정표를 확정해 공유합니다.",
  },
  {
    id: "faq-3",
    category: "제작 진행",
    question: "진행 중 수정 횟수는 어떻게 되나요? (홈페이지 · 디자인 · 영상 · 아트드로잉)",
    answer:
      "AI 홈페이지는 기획·UI/UX 시안 단계에서 각 2회 이상 체계적인 피드백 라운드를 기본 포함합니다. 브랜딩 영역도 디자인(시안 2회), 영상(가편집·종편 각 2회), 아트드로잉(러프 스케치·채색 단계 각 2회) 기본 수정이 포함되며, 추가 수정이 필요한 경우 사전 협의를 통해 투명하게 안내합니다.",
  },
  {
    id: "faq-4",
    category: "비용 · 계약",
    question: "결제 방식과 세금계산서 발행은 어떻게 진행되나요?",
    answer:
      "AI 홈페이지 제작과 브랜딩(디자인·영상·아트드로잉) 모두 착수 시 선금 50%, 최종 검수 및 납품 완료 시 잔금 50% 분할 결제를 기본으로 합니다. 법인·개인사업자 모두 전자세금계산서 발행(VAT 별도)과 정식 용역 계약서 체결이 가능합니다.",
  },
  {
    id: "faq-5",
    category: "비용 · 계약",
    question: "브랜딩(디자인·영상·아트드로잉)만 단독 의뢰하거나 홈페이지와 함께 진행할 수 있나요?",
    answer:
      "네, 둘 다 가능합니다. AI 홈페이지와 브랜딩을 한 팀이 통합 진행하면 톤앤매너와 일정이 일관되게 맞춰지며, 디자인·영상·아트드로잉 중 필요한 항목만 단독 옵션으로 의뢰하시는 것도 가능합니다.",
  },
  {
    id: "faq-6",
    category: "운영 · 유지보수",
    question: "제작 완료 후 소스코드 및 브랜딩 원본 파일과 소유권은 제공되나요?",
    answer:
      "잔금 정산 완료 시 제작된 웹사이트의 소스코드와 최종 산출물 소유권은 고객사에 귀속됩니다. 도메인·Vercel/클라우드 호스팅은 고객사 계정으로 연결해 드리며, 브랜딩 산출물도 디자인 원본(AI/Figma/PDF), 영상 최종 마스터 파일(MP4 등·프로젝트 원본 협의), 아트드로잉 고해상도 원본(PNG/PSD/AI) 형태로 납품합니다.",
  },
  {
    id: "faq-7",
    category: "운영 · 유지보수",
    question: "런칭 이후 30일 안정화 및 유지보수는 어떻게 지원되나요?",
    answer:
      "런칭 후 30일간 무상 버그 수정 및 초기 운영 안정화를 기본 제공합니다. 이후에도 CMS를 통해 직접 콘텐츠를 수정하거나, 필요에 따라 월 단위 유지보수·고도화 계약을 선택하실 수 있습니다.",
  },
  {
    id: "faq-8",
    category: "제작 진행",
    question: "검색엔진 최적화(SEO)와 모바일 반응형은 기본 포함인가요?",
    answer:
      "네, 모든 AI 홈페이지 패키지에 모바일·태블릿·PC 반응형 레이아웃과 메타태그, OpenGraph(공유 미리보기), 사이트맵, 시맨틱 마크업, Core Web Vitals 성능 최적화가 기본 포함됩니다.",
  },
]
