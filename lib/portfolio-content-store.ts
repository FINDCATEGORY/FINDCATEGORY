import { PORTFOLIO_PROJECTS, type PortfolioProject } from "@/data/portfolio"
import {
  BRANDING_PORTFOLIO_ITEMS,
  type BrandingPortfolioItem,
} from "@/data/branding-portfolio"
import {
  VIDEO_PORTFOLIO_ITEMS,
  type VideoPortfolioItem,
} from "@/data/video-portfolio"

export interface PortfolioHomeTexts {
  eyebrow: string
  headline: string
  subtitle: string
  cards: {
    aiWeb: { title: string; subtitle: string }
    branding: { title: string; subtitle: string }
    video: { title: string; subtitle: string }
    art: { title: string; subtitle: string }
  }
}

export interface PortfolioContentBundle {
  home: PortfolioHomeTexts
  webProjects: PortfolioProject[]
  brandingItems: BrandingPortfolioItem[]
  videoItems: VideoPortfolioItem[]
  updatedAt?: string
}

export const DEFAULT_PORTFOLIO_HOME_TEXTS: PortfolioHomeTexts = {
  eyebrow: "PORTFOLIO",
  headline: "어떤 포트폴리오를 보고 싶으신가요?",
  subtitle: "궁금한 분야를 선택하시면 실제 제작 사례와 안내를 바로 확인하실 수 있습니다.",
  cards: {
    aiWeb: {
      title: "AI 홈페이지 제작",
      subtitle: "기업 사이트 · 이커머스 · 랜딩페이지",
    },
    branding: {
      title: "브랜딩",
      subtitle: "BI/CI · 웹/커머스 · SNS · 편집/인쇄",
    },
    video: {
      title: "영상",
      subtitle: "브랜드 필름 · 숏폼 · 모션그래픽",
    },
    art: {
      title: "아트드로잉",
      subtitle: "커스텀 일러스트 · 굿즈 원화 · 드로잉",
    },
  },
}

export function getDefaultPortfolioContentBundle(): PortfolioContentBundle {
  return {
    home: structuredClone(DEFAULT_PORTFOLIO_HOME_TEXTS),
    webProjects: structuredClone(PORTFOLIO_PROJECTS),
    brandingItems: structuredClone(BRANDING_PORTFOLIO_ITEMS),
    videoItems: structuredClone(VIDEO_PORTFOLIO_ITEMS),
  }
}

export function mergePortfolioContentBundle(
  partial?: Partial<PortfolioContentBundle> | null,
): PortfolioContentBundle {
  const defaults = getDefaultPortfolioContentBundle()
  if (!partial || typeof partial !== "object") return defaults

  const home: PortfolioHomeTexts = {
    eyebrow:
      typeof partial.home?.eyebrow === "string"
        ? partial.home.eyebrow
        : defaults.home.eyebrow,
    headline:
      typeof partial.home?.headline === "string"
        ? partial.home.headline
        : defaults.home.headline,
    subtitle:
      typeof partial.home?.subtitle === "string"
        ? partial.home.subtitle
        : defaults.home.subtitle,
    cards: {
      aiWeb: {
        title:
          typeof partial.home?.cards?.aiWeb?.title === "string"
            ? partial.home.cards.aiWeb.title
            : defaults.home.cards.aiWeb.title,
        subtitle:
          typeof partial.home?.cards?.aiWeb?.subtitle === "string"
            ? partial.home.cards.aiWeb.subtitle
            : defaults.home.cards.aiWeb.subtitle,
      },
      branding: {
        title:
          typeof partial.home?.cards?.branding?.title === "string"
            ? partial.home.cards.branding.title
            : defaults.home.cards.branding.title,
        subtitle:
          typeof partial.home?.cards?.branding?.subtitle === "string"
            ? partial.home.cards.branding.subtitle
            : defaults.home.cards.branding.subtitle,
      },
      video: {
        title:
          typeof partial.home?.cards?.video?.title === "string"
            ? partial.home.cards.video.title
            : defaults.home.cards.video.title,
        subtitle:
          typeof partial.home?.cards?.video?.subtitle === "string"
            ? partial.home.cards.video.subtitle
            : defaults.home.cards.video.subtitle,
      },
      art: {
        title:
          typeof partial.home?.cards?.art?.title === "string"
            ? partial.home.cards.art.title
            : defaults.home.cards.art.title,
        subtitle:
          typeof partial.home?.cards?.art?.subtitle === "string"
            ? partial.home.cards.art.subtitle
            : defaults.home.cards.art.subtitle,
      },
    },
  }

  return {
    home,
    webProjects: Array.isArray(partial.webProjects) && partial.webProjects.length > 0
      ? partial.webProjects
      : defaults.webProjects,
    brandingItems: Array.isArray(partial.brandingItems)
      ? partial.brandingItems
      : defaults.brandingItems,
    videoItems: Array.isArray(partial.videoItems)
      ? partial.videoItems
      : defaults.videoItems,
    updatedAt: typeof partial.updatedAt === "string" ? partial.updatedAt : undefined,
  }
}

export const PORTFOLIO_CONTENT_STORAGE_KEY = "findcategory_portfolio_content_v9"
