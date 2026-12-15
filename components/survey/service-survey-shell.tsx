"use client"

import { useState } from "react"
import {
  ChevronLeft,
  ChevronRight,
  Folder,
  Grid3x3,
  Layers,
  List,
  MousePointerClick,
  Sparkles,
} from "lucide-react"
import { SERVICE_PILLARS } from "@/data/studio"
import { PORTFOLIO_PROJECTS } from "@/data/portfolio"
import type { SurveyCategoryId } from "@/data/website-survey"
import {
  StepEntryCategory,
  type FinderFolderItem,
} from "@/components/survey/step-entry-category"

export interface ServiceSurveyShellProps {
  onClose?: () => void
  onOpenChatThread?: (threadId: string) => void
  onOpenSurveyWindow?: (category: SurveyCategoryId, title: string) => void
}

const SINGLE_INQUIRY_FOLDER: FinderFolderItem = {
  id: "inquiry-survey",
  title: "제작 문의",
  subtitle: "AI 홈페이지 · 브랜딩",
  metaLabel: "AI 홈페이지 · 브랜딩 · 통합",
  kindLabel: "폴더",
  actionHint: "제작 문의 — 클릭: 선택 / 더블클릭: 설문 창 열기",
}

const INQUIRY_FOLDER_ITEMS: FinderFolderItem[] = [SINGLE_INQUIRY_FOLDER]

export function ServiceSurveyShell({ onOpenSurveyWindow }: ServiceSurveyShellProps) {
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")

  // 폴더 1클릭: 선택만 하고 설문으로 바로 이동하지 않음
  const handleSelectItem = (itemId: string) => {
    setSelectedItemId(itemId)
  }

  // 폴더 더블클릭: 독립된 미니멀 macOS 새 설문 창 열기 (Step 0 트랙 선택부터 시작)
  const handleOpenItem = (itemId: string) => {
    setSelectedItemId(itemId)
    onOpenSurveyWindow?.("web", SINGLE_INQUIRY_FOLDER.title)
  }

  const isSelected = selectedItemId === SINGLE_INQUIRY_FOLDER.id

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
                onClick={() => setSelectedItemId(null)}
                className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer w-full ${
                  !isSelected
                    ? "bg-blue-600 text-white shadow-xs font-semibold"
                    : "text-slate-700 dark:text-zinc-200 hover:bg-slate-200/60 dark:hover:bg-zinc-800"
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <Folder
                    className={`w-4 h-4 shrink-0 ${
                      !isSelected ? "text-white" : "text-blue-500"
                    }`}
                  />
                  <span className="truncate">전체 의뢰 폴더</span>
                </div>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
                    !isSelected
                      ? "bg-white/20 text-white"
                      : "bg-slate-200/80 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400"
                  }`}
                >
                  {INQUIRY_FOLDER_ITEMS.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectItem(SINGLE_INQUIRY_FOLDER.id)}
                onDoubleClick={() => handleOpenItem(SINGLE_INQUIRY_FOLDER.id)}
                title={SINGLE_INQUIRY_FOLDER.actionHint}
                className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer w-full ${
                  isSelected
                    ? "bg-blue-600 text-white shadow-xs font-semibold"
                    : "text-slate-700 dark:text-zinc-200 hover:bg-slate-200/60 dark:hover:bg-zinc-800"
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <Sparkles
                    className={`w-4 h-4 shrink-0 ${
                      isSelected ? "text-white" : "text-blue-500"
                    }`}
                  />
                  <span className="truncate">{SINGLE_INQUIRY_FOLDER.title}</span>
                </div>
              </button>
            </nav>
          </div>
        </div>
      </aside>

      {/* ───────────────── MOBILE TOP BAR ───────────────── */}
      <div className="flex landscape:hidden md:hidden items-center gap-1.5 overflow-x-auto scrollbar-none px-2.5 py-2 border-b border-slate-200 dark:border-zinc-800 bg-slate-100/90 dark:bg-zinc-900/90 shrink-0">
        <button
          type="button"
          onClick={() => setSelectedItemId(null)}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            !isSelected
              ? "bg-blue-600 text-white shadow-xs"
              : "bg-white/80 dark:bg-zinc-800/80 text-slate-700 dark:text-zinc-200"
          }`}
        >
          <Folder className="w-3.5 h-3.5" />
          <span>전체 폴더</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectItem(SINGLE_INQUIRY_FOLDER.id)}
          onDoubleClick={() => handleOpenItem(SINGLE_INQUIRY_FOLDER.id)}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            isSelected
              ? "bg-blue-600 text-white shadow-xs"
              : "bg-white/80 dark:bg-zinc-800/80 text-slate-700 dark:text-zinc-200"
          }`}
        >
          <Sparkles className={`w-3.5 h-3.5 ${isSelected ? "text-white" : "text-blue-500"}`} />
          <span>{SINGLE_INQUIRY_FOLDER.title}</span>
        </button>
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
                {SINGLE_INQUIRY_FOLDER.subtitle}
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
            <StepEntryCategory
              items={INQUIRY_FOLDER_ITEMS}
              selectedId={selectedItemId}
              viewMode={viewMode}
              onSelectItem={handleSelectItem}
              onOpenItem={handleOpenItem}
            />
          </div>
        </main>

        {/* 순수 macOS Finder 하단 상태바 */}
        <footer className="h-10 px-4 border-t border-slate-200/80 dark:border-zinc-800 bg-slate-50/85 dark:bg-zinc-900/75 backdrop-blur-md flex items-center justify-between gap-3 shrink-0 text-[11px] text-slate-500 dark:text-zinc-400">
          <div className="flex items-center gap-1.5 shrink-0">
            <Layers className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>
              {SERVICE_PILLARS.length}개 축 · {PORTFOLIO_PROJECTS.length}개 포트폴리오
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
