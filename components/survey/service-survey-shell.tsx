"use client"

import { useState } from "react"
import {
  ChevronLeft,
  ChevronRight,
  Film,
  Folder,
  Globe,
  Grid3x3,
  Layers,
  List,
  MousePointerClick,
  Palette,
  PenTool,
} from "lucide-react"
import { STUDIO_CONFIG } from "@/data/studio"
import {
  SURVEY_ENTRY_CATEGORIES,
  getSurveyCategoryEntry,
  type SurveyCategoryId,
} from "@/data/website-survey"
import { StepEntryCategory } from "@/components/survey/step-entry-category"

export interface ServiceSurveyShellProps {
  onClose?: () => void
  onOpenChatThread?: (threadId: string) => void
  onOpenSurveyWindow?: (category: SurveyCategoryId, title: string) => void
}

const SIDEBAR_CATEGORY_ICONS: Record<
  SurveyCategoryId,
  { icon: typeof Globe; color: string }
> = {
  web: { icon: Globe, color: "text-blue-500" },
  design: { icon: Palette, color: "text-violet-500" },
  video: { icon: Film, color: "text-rose-500" },
  art: { icon: PenTool, color: "text-emerald-500" },
}

export function ServiceSurveyShell({ onOpenSurveyWindow }: ServiceSurveyShellProps) {
  const [selectedCategory, setSelectedCategory] = useState<SurveyCategoryId | null>(null)
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")

  // 폴더 1클릭: 선택만 하고 설문으로 바로 이동하지 않음
  const handleSelectCategory = (categoryId: SurveyCategoryId) => {
    setSelectedCategory(categoryId)
  }

  // 폴더 더블클릭: 독립된 미니멀 macOS 새 설문 창 열기
  const handleOpenCategorySurvey = (categoryId: SurveyCategoryId) => {
    setSelectedCategory(categoryId)
    const entry = getSurveyCategoryEntry(categoryId)
    onOpenSurveyWindow?.(categoryId, entry.title)
  }

  const selectedEntry = selectedCategory ? getSurveyCategoryEntry(selectedCategory) : null

  return (
    <div className="w-full h-full flex flex-col landscape:flex-row md:flex-row bg-slate-50 dark:bg-zinc-950 font-sans select-none overflow-hidden text-slate-800 dark:text-zinc-100">
      {/* ───────────────── LEFT SIDEBAR (정통 Finder 좌측 사이드바) ───────────────── */}
      <aside className="hidden landscape:flex md:flex w-52 lg:w-56 bg-slate-100/90 dark:bg-zinc-900/90 backdrop-blur-md border-r border-slate-200 dark:border-zinc-800 flex-col justify-between p-3 shrink-0 z-10 overflow-y-auto">
        <div className="space-y-5">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1.5 px-2.5">
              제작 문의
            </div>
            <nav className="flex flex-col space-y-0.5" aria-label="제작 문의 폴더 메뉴">
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer w-full ${
                  !selectedCategory
                    ? "bg-blue-600 text-white shadow-xs font-semibold"
                    : "text-slate-700 dark:text-zinc-200 hover:bg-slate-200/60 dark:hover:bg-zinc-800"
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <Folder
                    className={`w-4 h-4 shrink-0 ${
                      !selectedCategory ? "text-white" : "text-blue-500"
                    }`}
                  />
                  <span className="truncate">전체 의뢰 폴더</span>
                </div>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
                    !selectedCategory
                      ? "bg-white/20 text-white"
                      : "bg-slate-200/80 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400"
                  }`}
                >
                  {SURVEY_ENTRY_CATEGORIES.length}
                </span>
              </button>

              {SURVEY_ENTRY_CATEGORIES.map((cat) => {
                const meta = SIDEBAR_CATEGORY_ICONS[cat.id]
                const Icon = meta.icon
                const isSelected = selectedCategory === cat.id

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleSelectCategory(cat.id)}
                    onDoubleClick={() => handleOpenCategorySurvey(cat.id)}
                    title={`${cat.title} — 클릭: 선택 / 더블클릭: 새 설문 창 열기`}
                    className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer w-full ${
                      isSelected
                        ? "bg-blue-600 text-white shadow-xs font-semibold"
                        : "text-slate-700 dark:text-zinc-200 hover:bg-slate-200/60 dark:hover:bg-zinc-800"
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isSelected ? "text-white" : meta.color
                        }`}
                      />
                      <span className="truncate">{cat.title}</span>
                    </div>
                  </button>
                )
              })}
            </nav>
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

      {/* ───────────────── MOBILE TOP BAR ───────────────── */}
      <div className="flex landscape:hidden md:hidden items-center gap-1.5 overflow-x-auto scrollbar-none px-2.5 py-2 border-b border-slate-200 dark:border-zinc-800 bg-slate-100/90 dark:bg-zinc-900/90 shrink-0">
        <button
          type="button"
          onClick={() => setSelectedCategory(null)}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            !selectedCategory
              ? "bg-blue-600 text-white shadow-xs"
              : "bg-white/80 dark:bg-zinc-800/80 text-slate-700 dark:text-zinc-200"
          }`}
        >
          <Folder className="w-3.5 h-3.5" />
          <span>전체 폴더</span>
        </button>

        {SURVEY_ENTRY_CATEGORIES.map((cat) => {
          const meta = SIDEBAR_CATEGORY_ICONS[cat.id]
          const Icon = meta.icon
          const isSelected = selectedCategory === cat.id
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleSelectCategory(cat.id)}
              onDoubleClick={() => handleOpenCategorySurvey(cat.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isSelected
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-white/80 dark:bg-zinc-800/80 text-slate-700 dark:text-zinc-200"
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isSelected ? "text-white" : meta.color}`} />
              <span>{cat.shortTitle}</span>
            </button>
          )
        })}
      </div>

      {/* ───────────────── RIGHT MAIN VIEW (Finder 폴더 화면) ───────────────── */}
      <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden bg-white dark:bg-zinc-900">
        {/* macOS Finder 정밀 툴바 */}
        <header className="h-11 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between px-3 md:px-4 bg-slate-50/75 dark:bg-zinc-900/70 backdrop-blur-md shrink-0 gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                disabled
                className="p-1 rounded opacity-30 cursor-default"
                title="뒤로"
              >
                <ChevronLeft className="w-4 h-4 text-slate-600 dark:text-zinc-300" />
              </button>
              <button
                type="button"
                disabled
                className="p-1 rounded opacity-30 cursor-default"
                title="앞으로"
              >
                <ChevronRight className="w-4 h-4 text-slate-600 dark:text-zinc-300" />
              </button>
            </div>

            <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-zinc-400 min-w-0 truncate">
              <span className="font-medium shrink-0">제작 문의</span>
              <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
              <span className="font-semibold text-slate-800 dark:text-zinc-100 truncate">
                {selectedEntry ? selectedEntry.title : "의뢰 분야 선택"}
              </span>
            </div>
          </div>

          <div className="flex items-center bg-slate-200/60 dark:bg-zinc-800 rounded-lg p-0.5 shrink-0">
            <button
              type="button"
              className={`p-1 rounded-md transition-colors cursor-pointer ${
                viewMode === "grid"
                  ? "bg-white dark:bg-zinc-700 shadow-xs text-slate-800 dark:text-zinc-100"
                  : "text-slate-500"
              }`}
              onClick={() => setViewMode("grid")}
              title="아이콘 보기"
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
              title="목록 보기"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* 우측 폴더 영역 */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-5">
          <div className="max-w-2xl mx-auto space-y-4">
            <div className="space-y-1">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-zinc-50 leading-snug">
                어떤 작업을 의뢰하시겠어요?
              </h1>
              <p className="text-xs sm:text-[13px] text-slate-500 dark:text-zinc-400">
                원하시는 작업 폴더를{" "}
                <strong className="text-slate-700 dark:text-zinc-200">더블클릭</strong>하면 새
                창에서 맞춤 설문이 열립니다.
              </p>
            </div>

            <StepEntryCategory
              selectedCategory={selectedCategory}
              viewMode={viewMode}
              onSelectCategory={handleSelectCategory}
              onOpenCategory={handleOpenCategorySurvey}
            />
          </div>
        </main>

        {/* 순수 macOS Finder 하단 상태바 */}
        <footer className="h-10 px-4 border-t border-slate-200/80 dark:border-zinc-800 bg-slate-50/85 dark:bg-zinc-900/75 backdrop-blur-md flex items-center justify-between gap-3 shrink-0 text-[11px] text-slate-500 dark:text-zinc-400">
          <div className="flex items-center gap-2 truncate">
            <Layers className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">
              {selectedEntry
                ? `${selectedEntry.title} 선택됨 · 더블클릭하여 설문 창 열기`
                : `${SURVEY_ENTRY_CATEGORIES.length}개 항목`}
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 shrink-0 text-slate-400 dark:text-zinc-500">
            <MousePointerClick className="w-3.5 h-3.5" />
            <span>폴더를 더블클릭해 열기</span>
          </div>
        </footer>
      </div>
    </div>
  )
}
