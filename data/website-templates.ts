export type WebsiteTemplateCategory =
  | "all"
  | "brand"
  | "landing"
  | "commerce"
  | "portfolio"
  | "booking"

export interface WebsiteTemplateItem {
  id: string
  name: string
  category: Exclude<WebsiteTemplateCategory, "all">
  categoryLabel: string
  tagline: string
  badge: string
  previewGradient: string
  accentDot: string
  /** 추후 실제 스크린샷 이미지 경로를 넣으면 목업 대신 렌더링할 수 있습니다 */
  previewImageUrl?: string
  /** 추후 실제 데모 URL을 넣으면 새 탭 미리보기를 연결할 수 있습니다 */
  demoUrl?: string
  highlights: string[]
  /** 템플릿 선택 시 5단계(페이지 구성)에 자동 추천될 ID 목록 */
  recommendedPages: string[]
  /** 템플릿 선택 시 7단계(분위기)에 자동 추천될 ID 목록 */
  recommendedStyles: string[]
}

export const WEBSITE_TEMPLATE_CATEGORIES: Array<{
  id: WebsiteTemplateCategory
  label: string
}> = [
  { id: "all", label: "전체" },
  { id: "brand", label: "기업·브랜드" },
  { id: "landing", label: "랜딩·소개" },
  { id: "commerce", label: "쇼핑몰" },
  { id: "portfolio", label: "포트폴리오" },
  { id: "booking", label: "예약·매거진" },
]

export const WEBSITE_TEMPLATES: WebsiteTemplateItem[] = [
  {
    id: "tpl-modern-brand",
    name: "모던 기업 · 브랜드 공식",
    category: "brand",
    categoryLabel: "기업 · 브랜드",
    tagline: "신뢰감 있는 레이아웃과 깔끔한 회사·서비스 소개 구조",
    badge: "인기",
    previewGradient: "from-slate-800 via-slate-700 to-blue-900",
    accentDot: "bg-blue-500",
    highlights: ["반응형 메인 히어로", "사업 영역 카드", "문의 폼 기본 포함"],
    recommendedPages: ["web-home", "web-about", "web-service", "web-contact", "web-location"],
    recommendedStyles: ["trust"],
  },
  {
    id: "tpl-ai-launch",
    name: "AI · 스타트업 런칭 랜딩",
    category: "landing",
    categoryLabel: "랜딩 · 소개",
    tagline: "제품의 핵심 장점을 한눈에 보여주고 문의·신청을 이끌어내는 구성",
    badge: "전환 특화",
    previewGradient: "from-indigo-950 via-violet-900 to-slate-900",
    accentDot: "bg-violet-500",
    highlights: ["원페이지 스크롤", "기능 비교 섹션", "사전 신청 CTA"],
    recommendedPages: ["web-home", "web-service", "web-contact"],
    recommendedStyles: ["trendy"],
  },
  {
    id: "tpl-minimal-shop",
    name: "감성 브랜드 쇼핑몰",
    category: "commerce",
    categoryLabel: "쇼핑몰",
    tagline: "상품 사진이 돋보이는 미니멀 그리드와 간편 구매 흐름",
    badge: "커머스",
    previewGradient: "from-stone-700 via-neutral-600 to-amber-900/80",
    accentDot: "bg-amber-500",
    highlights: ["룩북 메인 배너", "상품 카테고리 필터", "결제·장바구니 연동"],
    recommendedPages: ["web-home", "web-about", "web-service", "web-blog", "web-contact"],
    recommendedStyles: ["minimal"],
  },
  {
    id: "tpl-editorial-mag",
    name: "에디토리얼 매거진 · 아카이브",
    category: "booking",
    categoryLabel: "매거진 · 아카이브",
    tagline: "브랜드 스토리와 콘텐츠 큐레이션을 감각적으로 담는 매거진형",
    badge: "감성 추천",
    previewGradient: "from-emerald-900 via-teal-800 to-slate-900",
    accentDot: "bg-emerald-500",
    highlights: ["큐레이션 피드", "스토리 아티클", "뉴스레터·구독 연동"],
    recommendedPages: ["web-home", "web-about", "web-portfolio", "web-blog", "web-contact"],
    recommendedStyles: ["editorial"],
  },
  {
    id: "tpl-creative-folio",
    name: "크리에이티브 포트폴리오",
    category: "portfolio",
    categoryLabel: "포트폴리오",
    tagline: "작업물과 경력을 가장 깔끔하게 보여주는 개인·스튜디오 전용",
    badge: "빠른 오픈",
    previewGradient: "from-zinc-900 via-zinc-800 to-neutral-700",
    accentDot: "bg-sky-500",
    highlights: ["프로젝트 갤러리", "상세 케이스 뷰", "간편 협업 문의"],
    recommendedPages: ["web-home", "web-about", "web-portfolio", "web-contact"],
    recommendedStyles: ["minimal"],
  },
  {
    id: "tpl-studio-booking",
    name: "스튜디오 · 예약형 웹사이트",
    category: "booking",
    categoryLabel: "예약 · 오프라인",
    tagline: "공간·클래스·상담 예약을 간편하게 받는 오프라인 비즈니스용",
    badge: "예약 연동",
    previewGradient: "from-rose-900 via-pink-900 to-slate-900",
    accentDot: "bg-rose-500",
    highlights: ["공간·프로그램 안내", "일정·예약 신청", "지도·오시는 길"],
    recommendedPages: ["web-home", "web-service", "web-portfolio", "web-contact", "web-location"],
    recommendedStyles: ["editorial"],
  },
]

export function getWebsiteTemplateById(id: string): WebsiteTemplateItem | undefined {
  return WEBSITE_TEMPLATES.find((tpl) => tpl.id === id)
}
