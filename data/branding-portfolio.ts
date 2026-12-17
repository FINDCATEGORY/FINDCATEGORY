export type BrandingCategoryId =
  | "bi-ci"
  | "web-commerce"
  | "marketing-sns"
  | "editorial-print"

export type BrandingFilterId = "all" | BrandingCategoryId

export interface BrandingCategoryMeta {
  id: BrandingCategoryId
  label: string
  shortLabel: string
  description: string
}

export const BRANDING_CATEGORIES: BrandingCategoryMeta[] = [
  {
    id: "bi-ci",
    label: "브랜드 디자인 BI/CI",
    shortLabel: "BI / CI",
    description: "로고·심볼·컬러 시스템과 패키지·스테이셔너리 실물 적용",
  },
  {
    id: "web-commerce",
    label: "웹 · 커머스디자인",
    shortLabel: "웹 · 커머스",
    description: "전환율을 높이는 상세페이지·프로모션·스토어 비주얼",
  },
  {
    id: "marketing-sns",
    label: "마케팅 · SNS디자인",
    shortLabel: "마케팅 · SNS",
    description: "피드·카드뉴스·캠페인 키비주얼과 퍼포먼스 소재",
  },
  {
    id: "editorial-print",
    label: "편집 · 인쇄 디자인",
    shortLabel: "편집 · 인쇄",
    description: "브로슈어·리플렛·포스터·패키지 지기구조와 후가공",
  },
]

export interface Branding3DTextures {
  /** 패키지 정면 2D 디자인 이미지 (PNG/JPG) */
  front?: string
  /** 패키지 후면 2D 디자인 이미지 */
  back?: string
  /** 패키지 측면 2D 디자인 이미지 */
  side?: string
  /** 패키지 상단 플랩 2D 디자인 이미지 */
  top?: string
  /** 보틀 라벨 2D 디자인 이미지 */
  label?: string
}

export interface Branding3DConfig {
  /** Pacdora / Blender 등에서 추출한 .glb 3D 모델 경로 (입력 시 우선 로드) */
  modelUrl?: string
  /** .glb 미입력 시 사용되는 3D 스튜디오 오브젝트 프리셋 */
  preset: "cosmetic-set"
  /** 2D 이미지 파일 경로만 넣으면 3D 표면에 자동 매핑 */
  textures?: Branding3DTextures
  /** 스튜디오 배경 그라데이션 톤 */
  studioBg?: [string, string]
}

export interface BrandingGalleryCut {
  id: string
  label: string
  caption: string
  /** 3D 실시간 인터랙티브 컷 여부 */
  is3D?: boolean
  /** 실제 이미지 경로(예: /branding/solis/cut-2.jpg) 입력 시 자동 표시 */
  imageUrl?: string
  /** 실제 MP4 영상 경로 입력 시 자동 재생 */
  videoUrl?: string
  /** 2D 보조 컷 레이아웃 프리셋 */
  previewVariant: "hero" | "blueprint" | "application"
}

export interface BrandingPortfolioItem {
  id: string
  slug: string
  brand: string
  title: string
  category: BrandingCategoryId
  year: string
  duration: string
  summary: string
  /** 실시간 360° 3D 뷰어 설정 (2D 텍스처 자동 매핑 + .glb 로드 하이브리드) */
  model3d?: Branding3DConfig
  /** 3D 미사용 프로젝트용 정적 대표 이미지 */
  mockupImage?: string
  specs: string[]
  palette: string[]
  deliverables: string[]
  challenge: string
  solution: string
  gallery: BrandingGalleryCut[]
  featured?: boolean
}

export const BRANDING_PORTFOLIO_ITEMS: BrandingPortfolioItem[] = [
  {
    id: "brand-solis-botanical",
    slug: "solis-botanical",
    brand: "SOLIS",
    title: "보태니컬 스킨케어 BI · 패키지 시스템",
    category: "bi-ci",
    year: "2026",
    duration: "4주",
    summary:
      "미니멀한 워드마크와 무광 코팅 단상자·반투명 유리 드로퍼 보틀까지 일관되게 설계한 클린 뷰티 브랜드 아이덴티티",
    model3d: {
      preset: "cosmetic-set",
      studioBg: ["#f3f1eb", "#dcd8cc"],
    },
    specs: ["BI / 로고", "3D 패키지", "무광 형압", "50ml 세럼"],
    palette: ["#1A211C", "#5B6E5F", "#EAE4D8", "#C8A97E"],
    deliverables: [
      "워드마크 & 심볼",
      "컬러·타이포 가이드",
      "단상자·보틀 패키지",
      "브랜드 어플리케이션",
    ],
    challenge:
      "클린 뷰티 시장의 유사한 톤 속에서 절제된 고급감과 성분 신뢰도를 동시에 각인시킬 시그니처 패키지가 필요했습니다.",
    solution:
      "비례 그리드 기반 워드마크와 촉감이 살아있는 무광 지류, 반투명 유리 드로퍼 보틀의 물성 대비로 입체적인 브랜드 경험을 완성했습니다.",
    gallery: [
      {
        id: "solis-3d",
        label: "01 3D 패키지 목업",
        caption: "마우스 드래그로 360° 회전하고 스크롤로 질감과 디테일을 확대해 볼 수 있습니다.",
        is3D: true,
        previewVariant: "hero",
      },
      {
        id: "solis-grid",
        label: "02 2D 전개도 · 그리드",
        caption: "단상자 칼선(Dieline) 구조, 로고 비례 그리드 및 컬러 사용 규정",
        previewVariant: "blueprint",
      },
      {
        id: "solis-app",
        label: "03 브랜드 어플리케이션",
        caption: "쇼핑백·리플렛·라벨 스티커 등 온·오프라인 고객 접점 확장 적용",
        previewVariant: "application",
      },
    ],
    featured: true,
  },
]

export function getBrandingCategoryMeta(
  category: BrandingCategoryId,
): BrandingCategoryMeta {
  return (
    BRANDING_CATEGORIES.find((item) => item.id === category) ||
    BRANDING_CATEGORIES[0]
  )
}
