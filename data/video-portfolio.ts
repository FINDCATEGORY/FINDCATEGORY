export type VideoCategoryId = "brand-film" | "short-form" | "motion-graphic"

export type VideoFilterId = "all" | VideoCategoryId

export interface VideoCategoryMeta {
  id: VideoCategoryId
  label: string
  shortLabel: string
  description: string
}

export const VIDEO_CATEGORIES: VideoCategoryMeta[] = [
  {
    id: "brand-film",
    label: "브랜드 · 홍보영상",
    shortLabel: "브랜드 · 홍보",
    description: "브랜드의 철학과 제품 가치를 시네마틱하게 담아내는 메인 필름",
  },
  {
    id: "short-form",
    label: "숏폼 콘텐츠",
    shortLabel: "숏폼",
    description: "릴스·쇼츠·틱톡 첫 3초 시선을 사로잡는 세로형 퍼포먼스 영상",
  },
  {
    id: "motion-graphic",
    label: "모션 그래픽",
    shortLabel: "모션 그래픽",
    description: "타이포·3D·UI 인터랙션으로 브랜드 메시지를 선명하게 시각화",
  },
]

export type VideoAspectMode = "16:9" | "9:16"

export interface VideoCutVariant {
  id: string
  label: string
  caption: string
  aspect: VideoAspectMode
  durationSec: number
  /** 실제 영상 경로(예: /videos/film-main.mp4) 또는 YouTube/Vimeo URL 입력 시 자동 재생 */
  videoUrl?: string
  /** 썸네일/포스터 이미지 경로 */
  posterUrl?: string
  /** 실제 영상 등록 전 레이아웃 확인용 톤 */
  previewAccent?: [string, string]
}

export interface VideoPortfolioItem {
  id: string
  slug: string
  brand: string
  title: string
  category: VideoCategoryId
  year: string
  productionTime: string
  summary: string
  resolution: string
  fps: string
  deliverables: string[]
  direction: string
  productionNote: string
  cuts: VideoCutVariant[]
  featured?: boolean
}

export const VIDEO_PORTFOLIO_ITEMS: VideoPortfolioItem[] = [
  {
    id: "video-solis-brand-film",
    slug: "solis-brand-film",
    brand: "SOLIS",
    title: "보태니컬 스킨케어 브랜드 런칭 필름",
    category: "brand-film",
    year: "2026",
    productionTime: "3주",
    summary:
      "빛과 질감의 절제된 리듬으로 제품의 물성과 브랜드 아이덴티티를 압축해 전달하는 45초 런칭 필름",
    resolution: "4K UHD",
    fps: "24fps",
    deliverables: [
      "기획 · 스토리보드",
      "시네마 촬영 · 조명",
      "색보정 (DI)",
      "사운드 디자인",
    ],
    direction:
      "과장된 내레이션 대신 유리 보틀의 반사광, 오일 드롭의 슬로우 모션, 미니멀한 타이포그래피로 브랜드의 고요한 프리미엄 무드를 각인시켰습니다.",
    productionNote:
      "메인 16:9 브랜드 필름을 기준으로 자사몰 히어로 루프(15초)와 SNS 릴스·쇼츠용 9:16 세로형 컷다운까지 원소스 멀티유즈로 설계했습니다.",
    cuts: [
      {
        id: "solis-main-169",
        label: "01 메인 필름 (16:9)",
        caption: "자사몰·유튜브·오프라인 쇼룸 상영용 4K 와이드 브랜드 필름",
        aspect: "16:9",
        durationSec: 45,
        videoUrl: "https://youtu.be/RmDZSzBSeHI?list=PLXQHigXeiMwiN7BfwsSfTSl0pv0J2lxTV",
        previewAccent: ["#171d19", "#5b6e5f"],
      },
      {
        id: "solis-short-916",
        label: "02 숏폼 컷다운 (9:16)",
        caption: "인스타그램 릴스·유튜브 쇼츠 최적화 세로형 임팩트 컷 (00:15)",
        aspect: "9:16",
        durationSec: 15,
        previewAccent: ["#1b221e", "#c8a97e"],
      },
      {
        id: "solis-motion-title",
        label: "03 타이틀 모션",
        caption: "브랜드 워드마크와 키 비주얼이 결합된 엔딩 모션 그래픽 (00:10)",
        aspect: "16:9",
        durationSec: 10,
        previewAccent: ["#111315", "#64748b"],
      },
    ],
    featured: true,
  },
]

export function getVideoCategoryMeta(category: VideoCategoryId): VideoCategoryMeta {
  return (
    VIDEO_CATEGORIES.find((item) => item.id === category) || VIDEO_CATEGORIES[0]
  )
}
