"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import {
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Share,
  Lock,
  Download,
  Home,
  Globe,
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  X,
  Film,
  PenTool,
  Palette,
} from "lucide-react"
import {
  getStoredPermissions,
  PERMISSIONS_UPDATED_EVENT,
  type AppPermissions,
} from "@/lib/permissions"
import { showNotification } from "@/components/NotificationBanner"
import { PORTFOLIO_PROJECTS, type PortfolioProject } from "@/data/portfolio"
import { STUDIO_CONFIG, type ServicePillarId } from "@/data/studio"
import type { InquiryPrefillDraft } from "@/components/studio/types"

export interface SafariProps {
  initialUrl?: string
  initialTab?: string
  navigationRequestId?: number
  fullscreen?: boolean
  onClose?: () => void
  onOpenSettings?: (category: "로그인" | "회원가입") => void
  onOpenFinderBrand?: (folderId: string, brandName?: string) => void
  onOpenFinderInquiry?: (draft?: InquiryPrefillDraft) => void
  onOpenVideo?: (video: { name: string; url: string }) => void
}

type PortfolioPillarFilter = "all" | ServicePillarId
type PortfolioViewMode =
  | { kind: "home" }
  | { kind: "live"; url: string; title: string }
  | { kind: "category-guide"; category: "branding" | "video" | "art" }

const PORTFOLIO_HOME_URL = "https://www.findcategory.co.kr/portfolio"
const LIVE_PORTFOLIO_PROJECTS = PORTFOLIO_PROJECTS.filter((project) => Boolean(project.liveUrl))
const DEFAULT_PROJECT =
  LIVE_PORTFOLIO_PROJECTS.find((project) => project.client === "Agentic") ||
  LIVE_PORTFOLIO_PROJECTS[0]
const DEFAULT_SAFARI_URL = DEFAULT_PROJECT?.liveUrl || "https://v0-modern-agentic.vercel.app/"

function normalizeUrl(url: string): string {
  return url.trim().replace(/\/+$/, "")
}

function findPortfolioByUrl(url: string): PortfolioProject | undefined {
  const normalized = normalizeUrl(url)
  return LIVE_PORTFOLIO_PROJECTS.find(
    (project) => project.liveUrl && normalizeUrl(project.liveUrl) === normalized,
  )
}

function isPortfolioHomeUrl(raw?: string): boolean {
  const trimmed = (raw || "").trim()
  if (!trimmed) return true
  const lower = trimmed.toLowerCase().replace(/\/+$/, "")
  return (
    lower === "https://findcategory.com/portfolio" ||
    lower === "https://findcategory.co.kr/portfolio" ||
    lower === "https://www.findcategory.co.kr/portfolio" ||
    lower === "http://findcategory.com/portfolio" ||
    lower === "http://findcategory.co.kr/portfolio" ||
    lower === "http://www.findcategory.co.kr/portfolio"
  )
}

function resolveInitialView(initialUrl?: string, initialTab?: string): PortfolioViewMode {
  if (isPortfolioHomeUrl(initialUrl)) {
    return { kind: "home" }
  }
  const url = (initialUrl || "").trim()
  const matched = findPortfolioByUrl(url)
  return {
    kind: "live",
    url,
    title: initialTab || matched?.client || url.replace(/^https?:\/\//, ""),
  }
}

function viewToUrl(view: PortfolioViewMode): string {
  if (view.kind === "home") return PORTFOLIO_HOME_URL
  if (view.kind === "category-guide") {
    return `${PORTFOLIO_HOME_URL}/${view.category}`
  }
  return view.url
}

function SpiralArtworkSvg() {
  return (
    <svg
      viewBox="0 0 220 176"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="w-full max-w-[200px] h-auto text-neutral-900 dark:text-zinc-100 transition-transform duration-300 group-hover:scale-[1.03]"
    >
      <path
        d="M 110 22
           C 158 22, 190 31, 190 42
           C 190 54, 154 63, 110 63
           C 66 63, 30 54, 30 43
           C 30 33, 66 25, 110 25
           M 190 42 C 190 56, 154 67, 110 67
           C 66 67, 30 58, 30 48
           C 30 38, 66 31, 110 31
           C 154 31, 190 40, 190 52
           C 190 64, 154 75, 110 75
           C 66 75, 30 66, 30 56
           C 30 46, 66 39, 110 39
           C 154 39, 190 48, 190 60
           C 190 72, 154 83, 110 83
           C 66 83, 30 74, 30 64
           C 30 54, 66 47, 110 47
           C 154 47, 190 56, 190 68
           C 190 80, 154 91, 110 91
           C 66 91, 30 82, 30 72
           C 30 62, 66 55, 110 55
           C 154 55, 190 64, 190 76
           C 190 88, 154 99, 110 99
           C 66 99, 30 90, 30 80
           C 30 70, 66 63, 110 63
           C 154 63, 190 72, 190 84
           C 190 96, 154 107, 110 107
           C 66 107, 30 98, 30 88
           C 30 78, 66 71, 110 71
           C 154 71, 190 80, 190 92
           C 190 104, 154 115, 110 115
           C 66 115, 30 106, 30 96
           C 30 86, 66 79, 110 79
           C 154 79, 190 88, 190 100
           C 190 112, 154 123, 110 123
           C 66 123, 30 114, 30 104
           C 30 94, 66 87, 110 87
           C 154 87, 190 96, 190 108
           C 190 120, 154 131, 110 131
           C 66 131, 30 122, 30 112
           C 30 102, 66 95, 110 95
           C 154 95, 190 104, 190 116
           C 190 128, 154 139, 110 139
           C 66 139, 30 130, 30 120
           C 30 110, 66 103, 110 103
           C 154 103, 190 112, 190 124
           C 190 136, 154 147, 110 147
           C 66 147, 30 138, 30 128
           C 30 119, 66 112, 110 112
           C 154 112, 190 121, 190 133
           C 190 145, 154 156, 110 156"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function BrandingCubeArtworkSvg() {
  return (
    <svg
      viewBox="0 0 220 176"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="w-full max-w-[196px] h-auto text-neutral-900 dark:text-zinc-100 transition-transform duration-300 group-hover:scale-[1.03]"
    >
      {/* 큰 큐브 내부 와이어프레임 (뒷면 하단 모서리) */}
      <g stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
        <path d="M 59 120 L 103 110 L 155 142" />
        <path d="M 103 110 L 121 42" />
      </g>

      {/* 큰 큐브 외곽 및 컷아웃(계단) 면 */}
      <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        {/* 상단 L자 면 */}
        <path d="M 99 47 L 121 42 L 173 74 L 129 84 L 103 68 L 125 63 Z" />
        {/* 우측 면 */}
        <path d="M 129 84 L 173 74 L 155 142 L 111 152 Z" />
        {/* 좌측 전면 L자 면 */}
        <path d="M 103 68 L 129 84 L 111 152 L 59 120 L 68 86 L 94 102 Z" />
        {/* 컷아웃 내부 바닥 면 */}
        <path d="M 68 86 L 90 81 L 116 97 L 94 102 Z" />
        {/* 컷아웃 내부 우측 벽면 */}
        <path d="M 103 68 L 125 63 L 116 97 L 94 102 Z" />
        {/* 컷아웃 내부 좌측 뒷벽 수직선 */}
        <path d="M 99 47 L 90 81" />
      </g>

      {/* 좌상단 분리된 작은 큐브 (불투명 배경으로 뒤 모서리 가림) */}
      <g
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="fill-white dark:fill-zinc-900"
      >
        {/* 작은 큐브 윗면 */}
        <path d="M 55 28 L 77 23 L 103 39 L 81 44 Z" />
        {/* 작은 큐브 좌측 전면 */}
        <path d="M 55 28 L 81 44 L 72 78 L 46 62 Z" />
        {/* 작은 큐브 우측 면 */}
        <path d="M 81 44 L 103 39 L 94 73 L 72 78 Z" />
      </g>
    </svg>
  )
}

const CATEGORY_GUIDE_META: Record<
  "branding" | "video" | "art",
  {
    title: string
    subtitle: string
    description: string
    tags: string[]
    projectType: "design" | "video" | "art-drawing"
    ctaLabel: string
    icon: typeof Film
  }
> = {
  branding: {
    title: "브랜딩 포트폴리오",
    subtitle: "BI/CI · 웹/커머스 · SNS · 편집/인쇄",
    description:
      "브랜드 로고(BI/CI), 상세페이지·웹/커머스 디자인, SNS 마케팅 및 편집·인쇄 작업물을 온라인 갤러리로 정리 중입니다. 문의 남겨주시면 업종과 무드에 맞는 실제 브랜딩 사례를 바로 공유해 드립니다.",
    tags: ["브랜드 디자인 BI/CI", "웹 · 커머스디자인", "마케팅 · SNS디자인", "편집 · 인쇄 디자인"],
    projectType: "design",
    ctaLabel: "브랜딩 문의 및 레퍼런스 요청하기",
    icon: Palette,
  },
  video: {
    title: "영상 포트폴리오",
    subtitle: "브랜드 필름 · 숏폼 · 모션그래픽",
    description:
      "브랜드 홍보 영상과 숏폼·모션그래픽 작업물을 온라인 갤러리로 정리 중입니다. 문의 남겨주시면 업종과 목적에 딱 맞는 실제 제작 레퍼런스를 바로 공유해 드립니다.",
    tags: ["브랜드 · 홍보영상", "숏폼 콘텐츠", "모션 그래픽"],
    projectType: "video",
    ctaLabel: "영상 제작 문의 및 레퍼런스 요청하기",
    icon: Film,
  },
  art: {
    title: "아트드로잉 포트폴리오",
    subtitle: "커스텀 일러스트 · 굿즈 원화 · 드로잉",
    description:
      "커스텀 일러스트, 패키지·굿즈 아트워크, 인물·공간 드로잉 작업물을 온라인 갤러리로 정리 중입니다. 문의 남겨주시면 원하시는 화풍에 맞는 실제 원화 샘플을 바로 안내해 드립니다.",
    tags: ["커스텀 일러스트", "패키지 · 굿즈 아트워크", "인물 · 공간드로잉"],
    projectType: "art-drawing",
    ctaLabel: "아트드로잉 문의 및 샘플 요청하기",
    icon: PenTool,
  },
}

export function Safari({
  initialUrl,
  initialTab,
  navigationRequestId,
  fullscreen = false,
  onClose,
  onOpenFinderInquiry,
}: SafariProps) {
  const initialView = resolveInitialView(initialUrl, initialTab)
  const [currentView, setCurrentView] = useState<PortfolioViewMode>(initialView)
  const [urlInput, setUrlInput] = useState<string>(() => viewToUrl(initialView))
  const [iframeReloadKey, setIframeReloadKey] = useState(0)
  const [pillarFilter, setPillarFilter] = useState<PortfolioPillarFilter>("all")
  const [isLaunching, setIsLaunching] = useState(fullscreen)
  const [isClosing, setIsClosing] = useState(false)
  const [historyStack, setHistoryStack] = useState<PortfolioViewMode[]>([initialView])
  const [historyIndex, setHistoryIndex] = useState(0)

  const handleRequestClose = useCallback(() => {
    if (!onClose) return
    if (!fullscreen) {
      onClose()
      return
    }
    if (isClosing) return
    setIsClosing(true)
    window.setTimeout(() => {
      onClose()
    }, 180)
  }, [fullscreen, isClosing, onClose])

  useEffect(() => {
    if (!fullscreen) return
    const timer = window.setTimeout(() => {
      setIsLaunching(false)
    }, 2500)
    return () => window.clearTimeout(timer)
  }, [fullscreen])

  useEffect(() => {
    if (!fullscreen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        handleRequestClose()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [fullscreen, handleRequestClose])

  // Privacy & Security 권한 실시간 감지
  const [, setPermissions] = useState<AppPermissions>(() => getStoredPermissions())

  useEffect(() => {
    const updatePerms = () => {
      setPermissions(getStoredPermissions())
    }
    window.addEventListener(PERMISSIONS_UPDATED_EVENT, updatePerms)
    window.addEventListener("storage", updatePerms)
    return () => {
      window.removeEventListener(PERMISSIONS_UPDATED_EVENT, updatePerms)
      window.removeEventListener("storage", updatePerms)
    }
  }, [])

  const pushView = useCallback(
    (nextView: PortfolioViewMode) => {
      const nextHistory = historyStack.slice(0, historyIndex + 1)
      nextHistory.push(nextView)
      setHistoryStack(nextHistory)
      setHistoryIndex(nextHistory.length - 1)
      setCurrentView(nextView)
      setUrlInput(viewToUrl(nextView))
    },
    [historyIndex, historyStack],
  )

  // 외부에서 initialUrl이 새로 주입되었을 때 전환
  useEffect(() => {
    if (!initialUrl) return
    const nextView = resolveInitialView(initialUrl, initialTab)
    setCurrentView(nextView)
    setUrlInput(viewToUrl(nextView))
    setHistoryStack((prev) => {
      const next = [...prev, nextView]
      setHistoryIndex(next.length - 1)
      return next
    })
  }, [initialUrl, initialTab, navigationRequestId])

  const filteredProjects = useMemo(
    () =>
      pillarFilter === "all"
        ? LIVE_PORTFOLIO_PROJECTS
        : LIVE_PORTFOLIO_PROJECTS.filter((project) => project.pillars.includes(pillarFilter)),
    [pillarFilter],
  )

  const currentUrl = viewToUrl(currentView)
  const activeProject = useMemo(
    () => (currentView.kind === "live" ? findPortfolioByUrl(currentView.url) : undefined),
    [currentView],
  )
  const activeProjectIndex = useMemo(() => {
    if (currentView.kind !== "live") return -1
    return filteredProjects.findIndex(
      (project) =>
        project.liveUrl &&
        normalizeUrl(project.liveUrl) === normalizeUrl(currentView.url),
    )
  }, [currentView, filteredProjects])

  const navigateHome = () => {
    setPillarFilter("all")
    pushView({ kind: "home" })
  }

  const navigateToUrl = (destinationUrl: string, destinationTitle?: string) => {
    let finalUrl = destinationUrl.trim()
    if (!finalUrl.startsWith("http://") && !finalUrl.startsWith("https://")) {
      finalUrl = `https://${finalUrl}`
    }
    if (isPortfolioHomeUrl(finalUrl)) {
      navigateHome()
      return
    }
    const matched = findPortfolioByUrl(finalUrl)
    const resolvedTitle =
      destinationTitle || matched?.client || finalUrl.replace(/^https?:\/\//, "")
    pushView({ kind: "live", url: finalUrl, title: resolvedTitle })
  }

  const handleStepProject = (direction: -1 | 1) => {
    if (filteredProjects.length <= 1) return
    const currentIdx =
      currentView.kind === "live"
        ? filteredProjects.findIndex(
          (project) =>
            project.liveUrl &&
            normalizeUrl(project.liveUrl) === normalizeUrl(currentView.url),
        )
        : 0
    const safeIdx = currentIdx >= 0 ? currentIdx : 0
    const nextIdx =
      (safeIdx + direction + filteredProjects.length) % filteredProjects.length
    const nextProject = filteredProjects[nextIdx]
    if (nextProject?.liveUrl) {
      navigateToUrl(nextProject.liveUrl, nextProject.client)
    }
  }

  const handleOpenBentoCategory = (card: "ai-web" | "branding" | "video" | "art") => {
    if (card === "ai-web") {
      setPillarFilter("ai-web")
      const target =
        LIVE_PORTFOLIO_PROJECTS.find((p) => p.pillars.includes("ai-web")) || DEFAULT_PROJECT
      if (target?.liveUrl) {
        navigateToUrl(target.liveUrl, target.client)
      }
      return
    }
    pushView({ kind: "category-guide", category: card })
  }

  const handleInquireSimilar = (project: PortfolioProject) => {
    onOpenFinderInquiry?.({
      projectType: project.pillars.includes("ai-web") ? "ai-web" : "design",
      selectedPlan: `${project.client} 유사 프로젝트 (${project.scopeLabel})`,
      referenceNote: `참고 포트폴리오: ${project.client} (${project.duration} · ${project.scopeLabel})\n라이브 URL: ${project.liveUrl || currentUrl}`,
    })
  }

  const goBack = () => {
    if (historyIndex <= 0) return
    const prevIdx = historyIndex - 1
    const entry = historyStack[prevIdx]
    setHistoryIndex(prevIdx)
    setCurrentView(entry)
    setUrlInput(viewToUrl(entry))
  }

  const goForward = () => {
    if (historyIndex >= historyStack.length - 1) return
    const nextIdx = historyIndex + 1
    const entry = historyStack[nextIdx]
    setHistoryIndex(nextIdx)
    setCurrentView(entry)
    setUrlInput(viewToUrl(entry))
  }

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!urlInput.trim()) return
    const normalizedInput =
      urlInput.trim().startsWith("http://") || urlInput.trim().startsWith("https://")
        ? urlInput.trim()
        : `https://${urlInput.trim()}`
    if (currentView.kind === "live" && normalizedInput === currentView.url) {
      setIframeReloadKey((prev) => prev + 1)
    } else {
      navigateToUrl(urlInput)
    }
  }

  const handleShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl)
      showNotification({
        app: "Safari",
        title: "링크 복사 완료",
        message: `${currentUrl} 주소가 클립보드에 복사되었습니다.`,
        iconType: "safari",
      })
    } catch { }
  }

  return (
    <div
      className={
        fullscreen
          ? `fixed inset-0 z-[90] w-screen h-[100dvh] flex flex-col bg-white dark:bg-zinc-950 font-sans select-none overflow-hidden text-slate-800 dark:text-zinc-100 transition-all duration-200 ${isClosing
            ? "opacity-0 scale-[0.985] pointer-events-none"
            : "animate-survey-app-curtain"
          }`
          : "flex flex-col h-full w-full bg-white dark:bg-zinc-950 font-sans select-none overflow-hidden text-slate-800 dark:text-zinc-100"
      }
    >
      {fullscreen && isLaunching && (
        <div
          onClick={() => setIsLaunching(false)}
          className="absolute inset-0 z-30 flex flex-col items-center justify-center px-6 select-none cursor-pointer bg-white dark:bg-zinc-950"
          title="클릭하여 바로 보기"
        >
          <div className="animate-survey-app-splash-logo flex flex-col items-center gap-4">
            <img
              src="/apple bk.svg"
              alt={STUDIO_CONFIG.brandName}
              className="w-14 h-14 object-contain dark:hidden"
            />
            <img
              src="/apple wh.svg"
              alt={STUDIO_CONFIG.brandName}
              className="w-14 h-14 object-contain hidden dark:block"
            />
            <div className="text-center space-y-1">
              <div className="text-sm font-bold tracking-tight text-slate-900 dark:text-zinc-100">
                {STUDIO_CONFIG.brandName} 포트폴리오
              </div>
              <div className="text-xs text-slate-400 dark:text-zinc-500">
                실제 운영 중인 포트폴리오를 불러오고 있습니다...
              </div>
            </div>
            <div className="w-36 h-[3px] rounded-full bg-slate-200/80 dark:bg-zinc-800 overflow-hidden mt-1">
              <div className="h-full w-full rounded-full bg-slate-900 dark:bg-white animate-survey-app-progress" />
            </div>
          </div>
        </div>
      )}

      {/* ───────────────── 1. TOP TOOLBAR (macOS Safari) ───────────────── */}
      <div
        className={`h-11 md:h-12 bg-white/85 dark:bg-zinc-900/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-zinc-800 items-center justify-between px-2.5 md:px-3 gap-2 shrink-0 z-20 ${
          currentView.kind === "live" ? "hidden md:flex" : "flex"
        }`}
      >
        {/* 뒤로 / 앞으로 / 홈 버튼 */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={navigateHome}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-lg text-slate-600 dark:text-zinc-400 transition-colors cursor-pointer"
            title="포트폴리오 홈"
          >
            <Home className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goBack}
            disabled={historyIndex <= 0}
            className={`p-1.5 rounded-lg transition-colors ${historyIndex > 0
              ? "hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-300 cursor-pointer"
              : "text-slate-300 dark:text-zinc-600 cursor-default"
              }`}
            title="뒤로 가기"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goForward}
            disabled={historyIndex >= historyStack.length - 1}
            className={`p-1.5 rounded-lg transition-colors ${historyIndex < historyStack.length - 1
              ? "hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-300 cursor-pointer"
              : "text-slate-300 dark:text-zinc-600 cursor-default"
              }`}
            title="앞으로 가기"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* 주소창 */}
        <form
          onSubmit={handleUrlSubmit}
          className="flex-1 max-w-2xl mx-auto flex items-center gap-2 bg-[#f5f5f7] dark:bg-zinc-800/90 hover:bg-[#e8e8ed] dark:hover:bg-zinc-800 rounded-xl px-3.5 py-1.5 transition-colors border border-black/5 dark:border-white/5"
        >
          <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            className="flex-1 bg-transparent outline-none text-xs text-slate-700 dark:text-zinc-200 font-medium tracking-tight text-center"
            placeholder="Search or enter website name"
          />
          <button
            type="submit"
            className="text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 cursor-pointer"
            title="새로고침 / 이동"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </form>

        {/* 공유 & 다운로드 & 전체화면 닫기 버튼 */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleShareUrl}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-lg text-slate-500 transition-colors cursor-pointer"
            title="링크 복사"
          >
            <Share className="w-4 h-4" />
          </button>
          <button
            type="button"
            className="hidden sm:inline-flex p-1.5 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-lg text-slate-500 transition-colors"
            title="Download"
          >
            <Download className="w-4 h-4" />
          </button>
          {fullscreen && (
            <button
              type="button"
              onClick={handleRequestClose}
              className="ml-1 inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-zinc-300 transition-colors cursor-pointer shrink-0"
              title="데스크톱으로 돌아가기 (ESC)"
            >
              <span className="hidden sm:inline text-[10px] font-mono text-slate-400 dark:text-zinc-500">
                ESC
              </span>
              <span>닫기</span>
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* ───────────────── 2. MAIN CONTENT AREA ───────────────── */}
      <div
        className={`flex-1 ${
          currentView.kind === "live"
            ? "overflow-hidden bg-white dark:bg-zinc-950"
            : "overflow-auto bg-[#f2f2f2] dark:bg-zinc-950"
        }`}
      >
        {currentView.kind === "home" && (
          <div className="min-h-full w-full flex flex-col items-center justify-center px-5 sm:px-8 py-10 sm:py-12">
            <div className="w-full max-w-5xl mx-auto space-y-8 sm:space-y-10">
              {/* 중앙 질문 헤더 */}
              <div className="text-center space-y-2">
                <p className="text-xs font-bold tracking-wider uppercase text-blue-600 dark:text-blue-400">
                  PORTFOLIO
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
                  어떤 포트폴리오를 보고 싶으신가요?
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400">
                  궁금한 분야를 선택하시면 실제 제작 사례와 안내를 바로 확인하실 수 있습니다.
                </p>
              </div>

              {/* 4카드 벤토 그리드 버튼 */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
                {/* 카드 1: AI 홈페이지 제작 (좌측 세로형) */}
                <button
                  type="button"
                  onClick={() => handleOpenBentoCategory("ai-web")}
                  className="group text-left rounded-[28px] bg-white dark:bg-zinc-900 border border-black/[0.04] dark:border-zinc-800 p-6 sm:p-7 flex flex-col justify-between gap-6 min-h-[380px] sm:min-h-[430px] shadow-[0_2px_16px_rgba(0,0,0,0.03)] hover:shadow-[0_14px_34px_rgba(0,0,0,0.08)] dark:hover:border-zinc-700 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <h2 className="text-xl sm:text-[22px] font-bold tracking-tight text-neutral-900 dark:text-zinc-50 leading-snug">
                        AI 홈페이지 제작
                      </h2>
                      <p className="text-xs text-neutral-500 dark:text-zinc-400">
                        기업 사이트 · 이커머스 · 랜딩페이지
                      </p>
                    </div>
                    <ArrowUpRight className="w-7 h-7 text-neutral-800 dark:text-zinc-200 shrink-0 stroke-[2.2] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>

                  <div className="flex-1 flex items-center justify-center py-2">
                    <SpiralArtworkSvg />
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {["기업 · 브랜드 사이트", "쇼핑몰 · 이커머스", "브랜딩 · 프로모션 페이지"].map(
                      (tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center rounded-full border border-neutral-800/75 dark:border-zinc-600 px-3 py-1 text-[11px] font-medium text-neutral-800 dark:text-zinc-200"
                        >
                          {tag}
                        </span>
                      ),
                    )}
                  </div>
                </button>

                {/* 카드 2: 브랜딩 (중앙 세로형) */}
                <button
                  type="button"
                  onClick={() => handleOpenBentoCategory("branding")}
                  className="group text-left rounded-[28px] bg-white dark:bg-zinc-900 border border-black/[0.04] dark:border-zinc-800 p-6 sm:p-7 flex flex-col justify-between gap-6 min-h-[380px] sm:min-h-[430px] shadow-[0_2px_16px_rgba(0,0,0,0.03)] hover:shadow-[0_14px_34px_rgba(0,0,0,0.08)] dark:hover:border-zinc-700 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <h2 className="text-xl sm:text-[22px] font-bold tracking-tight text-neutral-900 dark:text-zinc-50 leading-snug">
                        브랜딩
                      </h2>
                      <p className="text-xs text-neutral-500 dark:text-zinc-400">
                        BI/CI · 웹/커머스 · SNS · 편집/인쇄
                      </p>
                    </div>
                    <ArrowUpRight className="w-7 h-7 text-neutral-800 dark:text-zinc-200 shrink-0 stroke-[2.2] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>

                  <div className="flex-1 flex items-center justify-center py-2">
                    <BrandingCubeArtworkSvg />
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {[
                      "브랜드 디자인 BI/CI",
                      "웹 · 커머스디자인",
                      "마케팅 · SNS디자인",
                      "편집 · 인쇄 디자인",
                    ].map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center rounded-full border border-neutral-800/75 dark:border-zinc-600 px-3 py-1 text-[11px] font-medium text-neutral-800 dark:text-zinc-200"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </button>

                {/* 우측 2단 스택: 영상 + 아트드로잉 */}
                <div className="flex flex-col gap-5 sm:gap-6">
                  {/* 카드 3: 영상 */}
                  <button
                    type="button"
                    onClick={() => handleOpenBentoCategory("video")}
                    className="group flex-1 text-left rounded-[28px] bg-white dark:bg-zinc-900 border border-black/[0.04] dark:border-zinc-800 p-6 sm:p-7 flex flex-col justify-between gap-6 min-h-[195px] shadow-[0_2px_16px_rgba(0,0,0,0.03)] hover:shadow-[0_14px_34px_rgba(0,0,0,0.08)] dark:hover:border-zinc-700 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <h2 className="text-xl sm:text-[22px] font-bold tracking-tight text-neutral-900 dark:text-zinc-50 leading-snug">
                          영상
                        </h2>
                        <p className="text-xs text-neutral-500 dark:text-zinc-400">
                          브랜드 필름 · 숏폼 · 모션그래픽
                        </p>
                      </div>
                      <ArrowUpRight className="w-7 h-7 text-neutral-800 dark:text-zinc-200 shrink-0 stroke-[2.2] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {["브랜드 · 홍보영상", "숏폼 콘텐츠", "모션 그래픽"].map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center rounded-full border border-neutral-800/75 dark:border-zinc-600 px-3 py-1 text-[11px] font-medium text-neutral-800 dark:text-zinc-200"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </button>

                  {/* 카드 4: 아트드로잉 */}
                  <button
                    type="button"
                    onClick={() => handleOpenBentoCategory("art")}
                    className="group flex-1 text-left rounded-[28px] bg-white dark:bg-zinc-900 border border-black/[0.04] dark:border-zinc-800 p-6 sm:p-7 flex flex-col justify-between gap-6 min-h-[195px] shadow-[0_2px_16px_rgba(0,0,0,0.03)] hover:shadow-[0_14px_34px_rgba(0,0,0,0.08)] dark:hover:border-zinc-700 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <h2 className="text-xl sm:text-[22px] font-bold tracking-tight text-neutral-900 dark:text-zinc-50 leading-snug">
                          아트드로잉
                        </h2>
                        <p className="text-xs text-neutral-500 dark:text-zinc-400">
                          커스텀 일러스트 · 굿즈 원화 · 드로잉
                        </p>
                      </div>
                      <ArrowUpRight className="w-7 h-7 text-neutral-800 dark:text-zinc-200 shrink-0 stroke-[2.2] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {["커스텀 일러스트", "패키지 · 굿즈 아트워크", "인물 · 공간드로잉"].map(
                        (tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center rounded-full border border-neutral-800/75 dark:border-zinc-600 px-3 py-1 text-[11px] font-medium text-neutral-800 dark:text-zinc-200"
                          >
                            {tag}
                          </span>
                        ),
                      )}
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {currentView.kind === "category-guide" && (() => {
          const meta = CATEGORY_GUIDE_META[currentView.category]
          const GuideIcon = meta.icon
          return (
            <div className="min-h-full w-full flex flex-col items-center justify-center px-5 sm:px-8 py-10">
              <div className="w-full max-w-lg rounded-[28px] bg-white dark:bg-zinc-900 border border-black/[0.05] dark:border-zinc-800 p-7 sm:p-9 text-center space-y-5 shadow-[0_4px_24px_rgba(0,0,0,0.04)]">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-zinc-800 text-slate-800 dark:text-zinc-100 flex items-center justify-center mx-auto">
                  <GuideIcon className="w-6 h-6" />
                </div>

                <div className="space-y-1.5">
                  <h2 className="text-xl font-bold text-slate-900 dark:text-zinc-50">
                    {meta.title}
                  </h2>
                  <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                    {meta.subtitle}
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
                  {meta.description}
                </p>

                <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                  {meta.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center rounded-full border border-neutral-800/60 dark:border-zinc-600 px-3 py-1 text-[11px] font-medium text-neutral-700 dark:text-zinc-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={navigateHome}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 px-4 py-2 text-xs font-medium text-slate-700 dark:text-zinc-200 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>분야 다시 선택</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenFinderInquiry?.({
                        projectType: meta.projectType,
                        selectedPlan: meta.title,
                        referenceNote: `${meta.title} (${meta.subtitle}) 레퍼런스 및 제작 상담 요청`,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <span>{meta.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )
        })()}

        {currentView.kind === "live" && (
          <div className="h-full w-full flex flex-col bg-white dark:bg-zinc-950 animate-in fade-in duration-200">
            <div className="h-11 md:h-auto flex items-center justify-between bg-slate-50/95 dark:bg-zinc-900/95 px-2.5 md:px-3.5 py-1.5 md:py-2 text-xs border-b border-slate-200/80 dark:border-zinc-800 shrink-0 gap-2">
              <div className="flex items-center gap-1.5 md:gap-2 truncate min-w-0">
                <button
                  type="button"
                  onClick={navigateHome}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-700 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-zinc-200 transition-colors cursor-pointer shrink-0"
                  title="분야 선택으로 돌아가기"
                >
                  <ChevronLeft className="w-3.5 h-3.5 md:w-3 md:h-3" />
                  <span className="hidden sm:inline">분야 선택</span>
                  <span className="sm:hidden">목록</span>
                </button>
                <Globe className="hidden sm:block w-3.5 h-3.5 text-blue-600 shrink-0" />
                {activeProject ? (
                  <>
                    <span className="font-semibold text-slate-800 dark:text-zinc-100 truncate">
                      {activeProject.client}
                    </span>
                    <span className="hidden md:inline text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                      {activeProject.duration} · {activeProject.scopeLabel}
                    </span>
                  </>
                ) : (
                  <span className="font-mono text-[11px] text-slate-600 dark:text-zinc-300 truncate">
                    {currentView.url}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
                <a
                  href={currentView.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-700 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-zinc-200 transition-colors shrink-0"
                  title="새 탭에서 전체 화면으로 보기"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span className="hidden sm:inline">새 탭</span>
                </a>

                {activeProject && (
                  <button
                    type="button"
                    onClick={() => handleInquireSimilar(activeProject)}
                    className="inline-flex items-center gap-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer shrink-0"
                  >
                    <span className="hidden md:inline">이 프로젝트와 비슷하게 문의하기</span>
                    <span className="md:hidden">문의하기</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}

                {fullscreen && (
                  <button
                    type="button"
                    onClick={handleRequestClose}
                    className="md:hidden inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-700 p-1.5 text-slate-600 dark:text-zinc-300 transition-colors cursor-pointer shrink-0"
                    title="닫기"
                    aria-label="닫기"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 w-full bg-white dark:bg-zinc-950 overflow-hidden relative">
              <iframe
                key={`${currentView.url}-${iframeReloadKey}`}
                src={currentView.url}
                title={currentView.title}
                className="w-full h-full border-0"
                sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
              />

              {filteredProjects.length > 1 && (
                <>
                  {/* PC / 태블릿: 좌·우 중앙 플로팅 프로젝트 전환 버튼 */}
                  <button
                    type="button"
                    onClick={() => handleStepProject(-1)}
                    className="hidden sm:inline-flex group absolute left-5 top-1/2 -translate-y-1/2 z-20 items-center gap-1.5 rounded-full bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-slate-200/90 dark:border-zinc-700/80 shadow-lg hover:bg-white dark:hover:bg-zinc-800 hover:shadow-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 dark:text-zinc-100 transition-all duration-200 cursor-pointer"
                    title="이전 프로젝트 보기"
                  >
                    <ChevronLeft className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:-translate-x-0.5" />
                    <span>이전 프로젝트</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStepProject(1)}
                    className="hidden sm:inline-flex group absolute right-5 top-1/2 -translate-y-1/2 z-20 items-center gap-1.5 rounded-full bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-slate-200/90 dark:border-zinc-700/80 shadow-lg hover:bg-white dark:hover:bg-zinc-800 hover:shadow-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 dark:text-zinc-100 transition-all duration-200 cursor-pointer"
                    title="다음 프로젝트 보기"
                  >
                    <span>다음 프로젝트</span>
                    <ChevronRight className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </button>

                  {/* 모바일: 콘텐츠 중앙을 가리지 않는 하단 컴팩트 전환 바 */}
                  <div className="sm:hidden absolute bottom-3 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1 rounded-full bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-slate-200/90 dark:border-zinc-700/80 shadow-lg px-1.5 py-1 text-[11px] font-semibold text-slate-800 dark:text-zinc-100">
                    <button
                      type="button"
                      onClick={() => handleStepProject(-1)}
                      className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
                      aria-label="이전 프로젝트"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="px-2 tabular-nums whitespace-nowrap">
                      {activeProjectIndex >= 0 ? activeProjectIndex + 1 : 1} /{" "}
                      {filteredProjects.length}
                      {activeProject ? ` · ${activeProject.client}` : ""}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleStepProject(1)}
                      className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
                      aria-label="다음 프로젝트"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ───────────────── 4. STATUS BAR ───────────────── */}
      <div className="hidden md:flex h-6 bg-[#f6f6f8] dark:bg-zinc-900 border-t border-slate-200 dark:border-zinc-800 items-center justify-between px-4 text-[11px] text-slate-400 select-none shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>{currentUrl}</span>
        </div>
        <span>SSL 256-bit Encrypted</span>
      </div>
    </div>
  )
}
