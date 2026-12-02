export type ServiceCategoryId = "web" | "design" | "video" | "art"

export interface ServiceSubcategoryItem {
  id: string
  categoryId: ServiceCategoryId
  title: string
  deliverables: string[]
}

export interface ServiceCategoryItem {
  id: ServiceCategoryId
  title: string
  subtitle: string
  dotColor: string
  accentBg: string
  subcategories: ServiceSubcategoryItem[]
}

export const SERVICE_CATEGORIES: ServiceCategoryItem[] = [
  {
    id: "web",
    title: "홈페이지 제작",
    subtitle: "기업 사이트 · 이커머스 · 랜딩페이지",
    dotColor: "bg-blue-500",
    accentBg: "from-blue-500/12 to-indigo-500/5",
    subcategories: [
      {
        id: "web-brand",
        categoryId: "web",
        title: "기업·브랜드 사이트",
        deliverables: ["반응형 웹", "브랜드 소개", "문의 폼", "SEO 기본 세팅"],
      },
      {
        id: "web-commerce",
        categoryId: "web",
        title: "쇼핑몰·이커머스",
        deliverables: ["상품 등록 구조", "결제 연동", "회원 관리", "커스텀 기능"],
      },
      {
        id: "web-landing",
        categoryId: "web",
        title: "랜딩·프로모션 페이지",
        deliverables: ["원페이지 스크롤", "이벤트 신청", "DB 수집 페이지"],
      },
    ],
  },
  {
    id: "design",
    title: "디자인",
    subtitle: "BI/CI · 웹/커머스 · SNS · 편집/인쇄",
    dotColor: "bg-violet-500",
    accentBg: "from-violet-500/12 to-purple-500/5",
    subcategories: [
      {
        id: "design-brand",
        categoryId: "design",
        title: "브랜드 디자인 BI/CI",
        deliverables: ["로고", "명함", "컬러·폰트 가이드", "패키지", "굿즈"],
      },
      {
        id: "design-web",
        categoryId: "design",
        title: "웹·커머스 디자인",
        deliverables: ["상세페이지", "이벤트 배너", "팝업", "웹/앱 UI 시안"],
      },
      {
        id: "design-sns",
        categoryId: "design",
        title: "마케팅·SNS 디자인",
        deliverables: ["카드뉴스", "유튜브 썸네일", "인스타그램 피드", "광고 소재"],
      },
      {
        id: "design-print",
        categoryId: "design",
        title: "편집·인쇄 디자인",
        deliverables: ["브로슈어", "카탈로그", "리플렛", "포스터", "메뉴판", "POP"],
      },
    ],
  },
  {
    id: "video",
    title: "영상",
    subtitle: "브랜드 필름 · 숏폼 · 모션그래픽",
    dotColor: "bg-rose-500",
    accentBg: "from-rose-500/12 to-orange-500/5",
    subcategories: [
      {
        id: "video-brand",
        categoryId: "video",
        title: "브랜드·홍보 영상",
        deliverables: ["기업 소개", "제품 필름", "인터뷰", "행사 스케치"],
      },
      {
        id: "video-shortform",
        categoryId: "video",
        title: "숏폼 콘텐츠",
        deliverables: ["릴스", "쇼츠", "틱톡 세로형 영상 기획 및 편집"],
      },
      {
        id: "video-motion",
        categoryId: "video",
        title: "모션그래픽",
        deliverables: ["로고 인트로", "인포그래픽", "타이포그래피 애니메이션"],
      },
    ],
  },
  {
    id: "art",
    title: "아트드로잉",
    subtitle: "커스텀 일러스트 · 굿즈 원화 · 드로잉",
    dotColor: "bg-emerald-500",
    accentBg: "from-emerald-500/12 to-teal-500/5",
    subcategories: [
      {
        id: "art-illust",
        categoryId: "art",
        title: "커스텀 일러스트",
        deliverables: ["브랜드 키비주얼", "사보·출판 삽화", "캐릭터 개발"],
      },
      {
        id: "art-goods",
        categoryId: "art",
        title: "패키지·굿즈 아트워크",
        deliverables: ["패키지 패턴", "엽서·포스터", "에코백 등 굿즈 원화"],
      },
      {
        id: "art-portrait",
        categoryId: "art",
        title: "인물·공간 드로잉",
        deliverables: ["초상화", "매장 외관 스케치", "웨딩·기념일 드로잉"],
      },
    ],
  },
]

export const ALL_SUBCATEGORIES: ServiceSubcategoryItem[] = SERVICE_CATEGORIES.flatMap(
  (category) => category.subcategories,
)

export interface SurveyBudgetOption {
  id: "under-300" | "300-700" | "700-1500" | "over-1500" | "undecided"
  label: string
  hint: string
}

export const SURVEY_BUDGET_OPTIONS: SurveyBudgetOption[] = [
  { id: "under-300", label: "300만원 미만", hint: "랜딩페이지 · 단일 디자인 · 숏폼 · 드로잉" },
  { id: "300-700", label: "300만 – 700만원", hint: "브랜드 사이트 · BI/CI · 홍보 영상 패키지" },
  { id: "700-1500", label: "700만 – 1,500만원", hint: "이커머스 · 통합 브랜딩 · 복수 서비스 의뢰" },
  { id: "over-1500", label: "1,500만원 이상", hint: "커스텀 플랫폼 · 풀 프로덕션 프로젝트" },
  { id: "undecided", label: "상담 후 결정", hint: "요구사항 정리 후 맞춤 견적 제안" },
]

export interface SurveyTimelinePreset {
  id: "within-1m" | "1-2m" | "3m-plus" | "flexible"
  label: string
  hint: string
}

export const SURVEY_TIMELINE_PRESETS: SurveyTimelinePreset[] = [
  { id: "within-1m", label: "1개월 이내", hint: "빠른 런칭 · 집중 제작" },
  { id: "1-2m", label: "1 – 2개월 이내", hint: "표준 기획 · 디자인 · 제작 일정" },
  { id: "3m-plus", label: "3개월 이상", hint: "여유 있는 리서치 및 고도화" },
  { id: "flexible", label: "일정 협의 가능", hint: "스튜디오와 최적 일정 조율" },
]

export interface SurveyStepMeta {
  step: 1 | 2 | 3 | 4 | 5
  shortLabel: string
  title: string
  description: string
}

export const SURVEY_STEPS: SurveyStepMeta[] = [
  {
    step: 1,
    shortLabel: "대분류",
    title: "어느 서비스를 원하시나요?",
    description: "필요한 분야를 모두 선택해 주세요. (복수 선택 가능)",
  },
  {
    step: 2,
    shortLabel: "세부 분야",
    title: "세부 제작 분야를 선택해 주세요",
    description: "선택하신 대분류에 맞춘 세부 항목과 주요 산출물입니다. (복수 선택 가능)",
  },
  {
    step: 3,
    shortLabel: "예산 · 일정",
    title: "프로젝트 조건을 알려주세요",
    description: "희망 예산 범위와 완료 일정을 선택해 주세요.",
  },
  {
    step: 4,
    shortLabel: "상세 내용",
    title: "요청사항과 참고 레퍼런스를 남겨주세요",
    description: "간단한 개요나 참고할 웹사이트·영상 링크가 있다면 함께 입력해 주세요.",
  },
  {
    step: 5,
    shortLabel: "연락처 · 요약",
    title: "연락처 입력 및 최종 내용을 확인해 주세요",
    description: "선택하신 항목을 확인한 뒤 의뢰를 제출해 주세요.",
  },
]

export function getServiceCategoryById(id: ServiceCategoryId): ServiceCategoryItem | undefined {
  return SERVICE_CATEGORIES.find((cat) => cat.id === id)
}

export function getSubcategoryById(id: string): ServiceSubcategoryItem | undefined {
  return ALL_SUBCATEGORIES.find((sub) => sub.id === id)
}
