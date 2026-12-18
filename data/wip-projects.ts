export type WipStatus = "기획 중" | "시안 제작 중" | "피드백 반영 중" | "최종 검수 중"

export type WipStepState = "done" | "current" | "upcoming"

export interface WipProgressStep {
  label: string
  state: WipStepState
  date?: string
}

export interface WipDraftImage {
  id: string
  title: string
  version?: string
  imageUrl: string
  caption?: string
  updatedAt?: string
}

export interface WipNoteEntry {
  id: string
  date: string
  tag?: string
  title: string
  content: string
}

export interface WipProject {
  /** 고유 ID (영문 소문자/숫자/하이픈 권장) */
  id: string
  /** 폴더 창에 표시될 프로젝트명 */
  title: string
  /** 고객사 또는 브랜드명 */
  clientName: string
  /** 작업 분야 (예: BRAND IDENTITY, AI WEBSITE, VIDEO, ART DRAWING) */
  category: string
  /** 현재 진행 상태 */
  status: WipStatus
  /** 전체 진행률 (0 ~ 100) */
  progress: number
  /** 최근 업데이트 날짜 */
  updatedAt: string
  /** 잠금 상태 목록 카드에 표시되는 한 줄 요약 (비밀 정보는 넣지 마세요) */
  summary: string
  /**
   * 고객에게 전달할 작업물 전용 패스워드 (서버 API에서만 검증되며 클라이언트에 노출되지 않습니다)
   */
  password: string
  /** 진행 단계 목록 */
  steps: WipProgressStep[]
  /** 시안 이미지 목록 (public/wip/... 경로에 이미지를 넣고 '/wip/...'로 연결하세요) */
  images: WipDraftImage[]
  /** 진행 메모 / 작업 업데이트 내역 */
  notes: WipNoteEntry[]
  /** 선택: 외부 프리뷰 링크가 있을 경우 입력 */
  previewUrl?: string
}

/** 목록 화면에 노출되는 공개 메타데이터 (비밀번호·시안·메모 제외) */
export interface WipProjectPublic {
  id: string
  title: string
  clientName: string
  category: string
  status: WipStatus
  progress: number
  updatedAt: string
  summary: string
  imageCount: number
  noteCount: number
}

/** 비밀번호 인증 성공 후 클라이언트에 반환되는 상세 데이터 (비밀번호 제외) */
export type WipProjectDetail = Omit<WipProject, "password">

/**
 * ============================================================================
 * 제작 중 작업물 관리 파일
 * ============================================================================
 * 새 작업물을 추가하려면 아래 배열에 객체를 추가하세요.
 * - 시안 이미지는 `public/wip/<프로젝트폴더>/`에 저장 후 `imageUrl: "/wip/..."`로 지정하세요.
 * - `password`는 서버(`/api/wip/verify`)에서만 검증되며 브라우저 번들에 포함되지 않습니다.
 * ============================================================================
 */
export const WIP_PROJECTS: WipProject[] = [
  {
    id: "sample-brand-draft",
    title: "lilith 글로벌 몰 시안 A",
    clientName: "LILITH",
    category: "GLOBAL E-COMMERCE",
    status: "시안 제작 중",
    progress: 20,
    updatedAt: "2026.12.18",
    summary: "글로벌 몰 프레임 작업",
    password: "0000",
    previewUrl: "/wip/lilith",
    steps: [
      { label: "레퍼런스 구조 분석", state: "done", date: "12.18" },
      { label: "Index · Shop · Archive 인터랙티브 시안", state: "done", date: "12.18" },
      { label: "클라이언트 1차 시안 검토", state: "current", date: "진행 중" },
      { label: "글로벌 결제 및 도메인 오픈", state: "upcoming" },
    ],
    images: [
      {
        id: "lilith-01",
        title: "LILITH Editorial 01",
        version: "v1.0",
        imageUrl: "/wip/lilith/editorial-01.webp",
        updatedAt: "2026.12.18",
      },
      {
        id: "lilith-02",
        title: "LILITH Editorial 02",
        version: "v1.0",
        imageUrl: "/wip/lilith/editorial-03.webp",
        updatedAt: "2026.12.18",
      },
    ],
    notes: [],
  },
  {
    id: "lilith-global-mall-b",
    title: "lilith 글로벌 몰 시안 B",
    clientName: "LILITH",
    category: "GLOBAL E-COMMERCE",
    status: "시안 제작 중",
    progress: 20,
    updatedAt: "2026.12.18",
    summary: "032c 스타일의 에디토리얼 · 매거진 · 글로벌 스토어 하이브리드 시안입니다.",
    password: "0000",
    previewUrl: "/wip/lilith-b",
    steps: [
      { label: "032c 레퍼런스 구조 분석", state: "done", date: "12.18" },
      { label: "에디토리얼 · 스토어 인터랙티브 시안", state: "done", date: "12.18" },
      { label: "클라이언트 1차 시안 검토", state: "current", date: "진행 중" },
      { label: "글로벌 결제 및 도메인 오픈", state: "upcoming" },
    ],
    images: [
      {
        id: "lilith-b-01",
        title: "LILITH Campaign Hero 01",
        version: "v1.0",
        imageUrl: "/wip/lilith-b/hero-campaign.webp",
        updatedAt: "2026.12.18",
      },
      {
        id: "lilith-b-02",
        title: "LILITH Print Issue Plinth",
        version: "v1.0",
        imageUrl: "/wip/lilith-b/hero-magazine.webp",
        updatedAt: "2026.12.18",
      },
    ],
    notes: [],
  },
]

export function toPublicWipProject(project: WipProject): WipProjectPublic {
  return {
    id: project.id,
    title: project.title,
    clientName: project.clientName,
    category: project.category,
    status: project.status,
    progress: project.progress,
    updatedAt: project.updatedAt,
    summary: project.summary,
    imageCount: project.images.length,
    noteCount: project.notes.length,
  }
}

export function toDetailWipProject(project: WipProject): WipProjectDetail {
  const { password: _password, ...detail } = project
  return detail
}
