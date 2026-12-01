"use client"

import { useEffect, useState } from "react"
import {
  ChevronLeft,
  ChevronRight,
  Search,
  X,
  List,
  Grid3x3,
  FolderKanban,
  Layers,
  GitBranch,
  Calculator,
  HelpCircle,
  Send,
} from "lucide-react"
import { STUDIO_CONFIG } from "@/data/studio"
import {
  PORTFOLIO_PROJECTS,
  PROJECT_CATEGORIES,
  type ProjectCategory,
} from "@/data/portfolio"
import { StudioPortfolioView } from "@/components/studio/studio-portfolio-view"
import { StudioServicesView } from "@/components/studio/studio-services-view"
import { StudioProcessView } from "@/components/studio/studio-process-view"
import { StudioPricingView } from "@/components/studio/studio-pricing-view"
import { StudioFaqView } from "@/components/studio/studio-faq-view"
import { StudioContactView } from "@/components/studio/studio-contact-view"
import type { InquiryPrefillDraft, StudioSectionId } from "@/components/studio/types"

export interface FinderProps {
  initialFolder?: string
  navigationRequestId?: number
  onOpenVideo?: (video: { name: string; url: string }) => void
  onOpenUrl?: (url: string, title?: string) => void
}

interface SidebarNavItem {
  id: StudioSectionId
  label: string
  shortLabel: string
  icon: typeof FolderKanban
  iconColor: string
  badge?: number
}

interface FinderHistoryEntry {
  section: StudioSectionId
  category: ProjectCategory | "all"
  projectId: string | null
}

const STUDIO_NAV_ITEMS: SidebarNavItem[] = [
  {
    id: "portfolio",
    label: "포트폴리오",
    shortLabel: "포트폴리오",
    icon: FolderKanban,
    iconColor: "text-indigo-500",
    badge: PORTFOLIO_PROJECTS.length,
  },
  {
    id: "services",
    label: "서비스 안내",
    shortLabel: "서비스",
    icon: Layers,
    iconColor: "text-emerald-500",
  },
  {
    id: "process",
    label: "제작 프로세스",
    shortLabel: "프로세스",
    icon: GitBranch,
    iconColor: "text-amber-500",
  },
  {
    id: "pricing",
    label: "요금 · 예상견적",
    shortLabel: "요금·견적",
    icon: Calculator,
    iconColor: "text-violet-500",
  },
  {
    id: "faq",
    label: "자주 묻는 질문",
    shortLabel: "FAQ",
    icon: HelpCircle,
    iconColor: "text-cyan-500",
  },
  {
    id: "contact",
    label: "제작 문의",
    shortLabel: "제작 문의",
    icon: Send,
    iconColor: "text-rose-500",
  },
]

function resolveInitialNavigation(initialFolder?: string): FinderHistoryEntry {
  const key = (initialFolder || "").trim().toLowerCase()

  if (key === "portfolio" || key === "포트폴리오" || key === "영상") {
    return { section: "portfolio", category: "all", projectId: null }
  }
  if (key === "services" || key === "서비스 안내" || key === "서비스") {
    return { section: "services", category: "all", projectId: null }
  }
  if (key === "process" || key === "제작 프로세스" || key === "프로세스") {
    return { section: "process", category: "all", projectId: null }
  }
  if (key === "pricing" || key === "요금 · 예상견적" || key === "견적") {
    return { section: "pricing", category: "all", projectId: null }
  }
  if (key === "faq" || key === "자주 묻는 질문") {
    return { section: "faq", category: "all", projectId: null }
  }
  if (key === "contact" || key === "제작 문의" || key === "브랜드 신청") {
    return { section: "contact", category: "all", projectId: null }
  }
  if (key.startsWith("category:")) {
    const cat = key.replace("category:", "") as ProjectCategory
    if (PROJECT_CATEGORIES.some((item) => item.id === cat)) {
      return { section: "portfolio", category: cat, projectId: null }
    }
  }
  if (key.startsWith("project:")) {
    const target = key.replace("project:", "")
    const matched = PORTFOLIO_PROJECTS.find(
      (p) => p.id.toLowerCase() === target || p.slug.toLowerCase() === target,
    )
    if (matched) {
      return { section: "portfolio", category: "all", projectId: matched.id }
    }
  }
  return { section: "portfolio", category: "all", projectId: null }
}

export function Finder({
  initialFolder = "portfolio",
  navigationRequestId,
  onOpenVideo,
  onOpenUrl,
}: FinderProps) {
  const initialNav = resolveInitialNavigation(initialFolder)
  const [activeSection, setActiveSection] = useState<StudioSectionId>(initialNav.section)
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory | "all">(
    initialNav.category,
  )
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(initialNav.projectId)
  const [history, setHistory] = useState<FinderHistoryEntry[]>([initialNav])
  const [historyIndex, setHistoryIndex] = useState(0)

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [searchQuery, setSearchQuery] = useState("")
  const [inquiryDraft, setInquiryDraft] = useState<InquiryPrefillDraft | null>(null)

  useEffect(() => {
    const next = resolveInitialNavigation(initialFolder)
    setActiveSection(next.section)
    setSelectedCategory(next.category)
    setSelectedProjectId(next.projectId)
    setHistory([next])
    setHistoryIndex(0)
    setSearchQuery("")
  }, [initialFolder, navigationRequestId])

  const pushNavigation = (entry: FinderHistoryEntry) => {
    const nextHistory = history.slice(0, historyIndex + 1)
    nextHistory.push(entry)
    setHistory(nextHistory)
    setHistoryIndex(nextHistory.length - 1)
    setActiveSection(entry.section)
    setSelectedCategory(entry.category)
    setSelectedProjectId(entry.projectId)
    setSearchQuery("")
  }

  const navigateSection = (
    section: StudioSectionId,
    options?: { category?: ProjectCategory | "all"; projectId?: string | null },
  ) => {
    const nextCategory =
      options?.category !== undefined
        ? options.category
        : section === "portfolio"
          ? selectedCategory
          : "all"
    const nextProjectId =
      section === "portfolio" ? (options?.projectId !== undefined ? options.projectId : null) : null

    pushNavigation({ section, category: nextCategory, projectId: nextProjectId })
  }

  const handleSelectProject = (projectId: string | null) => {
    pushNavigation({
      section: "portfolio",
      category: selectedCategory,
      projectId,
    })
  }

  const goBack = () => {
    if (historyIndex <= 0) return
    const prevIdx = historyIndex - 1
    const entry = history[prevIdx]
    setHistoryIndex(prevIdx)
    setActiveSection(entry.section)
    setSelectedCategory(entry.category)
    setSelectedProjectId(entry.projectId)
  }

  const goForward = () => {
    if (historyIndex >= history.length - 1) return
    const nextIdx = historyIndex + 1
    const entry = history[nextIdx]
    setHistoryIndex(nextIdx)
    setActiveSection(entry.section)
    setSelectedCategory(entry.category)
    setSelectedProjectId(entry.projectId)
  }

  const handleStartInquiry = (draft?: InquiryPrefillDraft) => {
    if (draft) {
      setInquiryDraft(draft)
    }
    navigateSection("contact")
  }

  const currentNavItem =
    STUDIO_NAV_ITEMS.find((item) => item.id === activeSection) || STUDIO_NAV_ITEMS[0]
  const activeProject =
    activeSection === "portfolio" && selectedProjectId
      ? PORTFOLIO_PROJECTS.find((p) => p.id === selectedProjectId)
      : undefined

  const isSearchableSection =
    (activeSection === "portfolio" && !activeProject) || activeSection === "faq"

  return (
    <div className="w-full h-full flex flex-col landscape:flex-row md:flex-row bg-slate-50 dark:bg-zinc-950 font-sans select-none overflow-hidden text-slate-800 dark:text-zinc-100">
      {/* ───────────────── LEFT SIDEBAR (PC & 모바일 가로) ───────────────── */}
      <aside className="hidden landscape:flex md:flex w-56 bg-slate-100/90 dark:bg-zinc-900/90 backdrop-blur-md border-r border-slate-200 dark:border-zinc-800 flex-col justify-between p-3 shrink-0 z-10 overflow-y-auto">
        <div className="space-y-5">
          {/* 1. WEB STUDIO 핵심 기능 메뉴 */}
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1.5 px-2.5">
              Web Studio
            </div>
            <nav className="flex flex-col space-y-0.5" aria-label="스튜디오 기능 메뉴">
              {STUDIO_NAV_ITEMS.map((item) => {
                const Icon = item.icon
                const isActive = activeSection === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      navigateSection(
                        item.id,
                        item.id === "portfolio" ? { category: "all", projectId: null } : undefined,
                      )
                    }
                    className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer w-full ${
                      isActive
                        ? "bg-blue-600 text-white shadow-xs font-semibold"
                        : "text-slate-700 dark:text-zinc-200 hover:bg-slate-200/60 dark:hover:bg-zinc-800"
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : item.iconColor}`}
                      />
                      <span className="truncate">{item.label}</span>
                    </div>
                    {typeof item.badge === "number" && (
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full shrink-0 ${
                          isActive
                            ? "bg-blue-500 text-white"
                            : "bg-slate-200 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                )
              })}
            </nav>
          </div>

          {/* 2. 포트폴리오 카테고리 빠른 필터 */}
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1.5 px-2.5">
              Categories
            </div>
            <div className="flex flex-col space-y-0.5">
              {PROJECT_CATEGORIES.map((cat) => {
                const isCatActive =
                  activeSection === "portfolio" &&
                  !selectedProjectId &&
                  selectedCategory === cat.id
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() =>
                      navigateSection("portfolio", { category: cat.id, projectId: null })
                    }
                    className={`flex items-center gap-2 px-2.5 py-1 rounded-md text-xs transition-colors cursor-pointer ${
                      isCatActive
                        ? "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 font-semibold"
                        : "text-slate-600 dark:text-zinc-300 hover:bg-slate-200/50 dark:hover:bg-zinc-800"
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full shrink-0 ${cat.dotColor}`} />
                    <span className="truncate">{cat.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* 사이드바 하단 상태 표시 */}
        <div className="border-t border-slate-200 dark:border-zinc-800 pt-2.5 px-2 mt-4">
          <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-zinc-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="truncate">{STUDIO_CONFIG.responseSla}</span>
          </div>
        </div>
      </aside>

      {/* ───────────────── MOBILE TOP NAVIGATION BAR (모바일 세로 전용) ───────────────── */}
      <div className="flex landscape:hidden md:hidden items-center gap-1.5 overflow-x-auto scrollbar-none px-2.5 py-2 border-b border-slate-200 dark:border-zinc-800 bg-slate-100/90 dark:bg-zinc-900/90 shrink-0">
        {STUDIO_NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = activeSection === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                navigateSection(
                  item.id,
                  item.id === "portfolio" ? { category: "all", projectId: null } : undefined,
                )
              }
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-white/80 dark:bg-zinc-800/80 text-slate-700 dark:text-zinc-200"
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? "text-white" : item.iconColor}`} />
              <span>{item.shortLabel}</span>
            </button>
          )
        })}
      </div>

      {/* ───────────────── RIGHT MAIN VIEW ───────────────── */}
      <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden bg-white dark:bg-zinc-900">
        {/* macOS Finder 정밀 툴바 */}
        <div className="h-11 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between px-3 md:px-4 bg-slate-50/70 dark:bg-zinc-900/60 shrink-0 gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={goBack}
                disabled={historyIndex === 0}
                className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-zinc-800 disabled:opacity-30 transition-colors cursor-pointer"
                title="뒤로"
              >
                <ChevronLeft className="w-4 h-4 text-slate-600 dark:text-zinc-300" />
              </button>
              <button
                type="button"
                onClick={goForward}
                disabled={historyIndex >= history.length - 1}
                className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-zinc-800 disabled:opacity-30 transition-colors cursor-pointer"
                title="앞으로"
              >
                <ChevronRight className="w-4 h-4 text-slate-600 dark:text-zinc-300" />
              </button>
            </div>

            <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-zinc-400 min-w-0 truncate">
              <button
                type="button"
                onClick={() => navigateSection("portfolio", { category: "all", projectId: null })}
                className="hover:text-blue-600 font-medium transition-colors shrink-0 hidden sm:inline cursor-pointer"
              >
                {STUDIO_CONFIG.brandName} Studio
              </button>
              <ChevronRight className="w-3 h-3 text-slate-400 shrink-0 hidden sm:inline" />
              {activeProject ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleSelectProject(null)}
                    className="hover:text-blue-600 font-medium transition-colors shrink-0 cursor-pointer"
                  >
                    포트폴리오
                  </button>
                  <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
                  <span className="font-semibold text-slate-800 dark:text-zinc-100 truncate">
                    {activeProject.client}
                  </span>
                </>
              ) : (
                <span className="font-semibold text-slate-800 dark:text-zinc-100 truncate">
                  {currentNavItem.label}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isSearchableSection && (
              <div className="flex items-center gap-1.5 bg-slate-200/60 dark:bg-zinc-800 rounded-lg px-2 py-1 text-xs">
                <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  placeholder={activeSection === "portfolio" ? "포트폴리오 검색" : "질문 검색"}
                  className="bg-transparent outline-none w-24 sm:w-32 text-slate-800 dark:text-zinc-100 placeholder:text-slate-400 text-xs"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="shrink-0 cursor-pointer"
                  >
                    <X className="w-3 h-3 text-slate-400 hover:text-slate-600" />
                  </button>
                )}
              </div>
            )}

            {activeSection === "portfolio" && !activeProject && (
              <div className="flex items-center bg-slate-200/60 dark:bg-zinc-800 rounded-lg p-0.5">
                <button
                  type="button"
                  className={`p-1 rounded-md transition-colors cursor-pointer ${
                    viewMode === "grid"
                      ? "bg-white dark:bg-zinc-700 shadow-xs text-slate-800 dark:text-zinc-100"
                      : "text-slate-500"
                  }`}
                  onClick={() => setViewMode("grid")}
                  title="그리드 보기"
                >
                  <Grid3x3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  className={`p-1 rounded-md transition-colors cursor-pointer ${
                    viewMode === "list"
                      ? "bg-white dark:bg-zinc-700 shadow-xs text-slate-800 dark:text-zinc-100"
                      : "text-slate-500"
                  }`}
                  onClick={() => setViewMode("list")}
                  title="리스트 보기"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {activeSection !== "contact" && (
              <button
                type="button"
                onClick={() => handleStartInquiry()}
                className="hidden sm:inline-flex items-center gap-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer"
              >
                <Send className="w-3 h-3" />
                <span>제작 문의</span>
              </button>
            )}
          </div>
        </div>

        {/* 우측 기능 콘텐츠 스크롤 영역 */}
        <div className="flex-1 overflow-y-auto select-text">
          {activeSection === "portfolio" && (
            <StudioPortfolioView
              selectedCategory={selectedCategory}
              onSelectCategory={(cat) =>
                navigateSection("portfolio", { category: cat, projectId: null })
              }
              selectedProjectId={selectedProjectId}
              onSelectProject={handleSelectProject}
              searchQuery={searchQuery}
              viewMode={viewMode}
              onNavigateSection={navigateSection}
              onStartInquiry={handleStartInquiry}
              onOpenVideo={onOpenVideo}
              onOpenUrl={onOpenUrl}
            />
          )}

          {activeSection === "services" && (
            <StudioServicesView
              onNavigateSection={navigateSection}
              onStartInquiry={handleStartInquiry}
            />
          )}

          {activeSection === "process" && (
            <StudioProcessView
              onNavigateSection={navigateSection}
              onStartInquiry={handleStartInquiry}
            />
          )}

          {activeSection === "pricing" && (
            <StudioPricingView
              onNavigateSection={navigateSection}
              onStartInquiry={handleStartInquiry}
            />
          )}

          {activeSection === "faq" && (
            <StudioFaqView
              searchQuery={searchQuery}
              onNavigateSection={navigateSection}
              onStartInquiry={handleStartInquiry}
            />
          )}

          {activeSection === "contact" && <StudioContactView prefillDraft={inquiryDraft} />}
        </div>
      </div>
    </div>
  )
}
