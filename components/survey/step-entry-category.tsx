"use client"

import { MacOSFolderIcon } from "@/components/app-icons"
import {
  SURVEY_ENTRY_CATEGORIES,
  type SurveyCategoryEntry,
  type SurveyCategoryId,
} from "@/data/website-survey"

interface StepEntryCategoryProps {
  selectedCategory: SurveyCategoryId | null
  viewMode: "grid" | "list"
  onSelectCategory: (categoryId: SurveyCategoryId) => void
  onOpenCategory?: (categoryId: SurveyCategoryId) => void
}

export function StepEntryCategory({
  selectedCategory,
  viewMode,
  onSelectCategory,
  onOpenCategory,
}: StepEntryCategoryProps) {
  if (viewMode === "list") {
    return (
      <div className="divide-y divide-slate-200/70 dark:divide-zinc-800/80 rounded-xl border border-slate-200/80 dark:border-zinc-800 overflow-hidden bg-white dark:bg-zinc-900/60">
        {/* 리스트 헤더 */}
        <div className="grid grid-cols-[1fr_140px_90px] gap-3 px-3.5 py-1.5 bg-slate-50/90 dark:bg-zinc-900 text-[11px] font-medium text-slate-400 dark:text-zinc-500 select-none">
          <span>이름</span>
          <span className="hidden sm:block">주요 항목</span>
          <span className="text-right">종류</span>
        </div>

        {SURVEY_ENTRY_CATEGORIES.map((category: SurveyCategoryEntry) => {
          const isSelected = selectedCategory === category.id
          return (
            <button
              key={category.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectCategory(category.id)}
              onDoubleClick={() => onOpenCategory?.(category.id)}
              className={`w-full grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_140px_90px] items-center gap-3 px-3.5 py-2 text-left transition-colors cursor-pointer focus:outline-none ${
                isSelected
                  ? "bg-blue-600 text-white"
                  : "hover:bg-slate-100/80 dark:hover:bg-zinc-800/70 text-slate-800 dark:text-zinc-100"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <MacOSFolderIcon className="!w-7 !h-6 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[13px] font-medium truncate leading-tight">
                    {category.title}
                  </div>
                  <div
                    className={`text-[11px] truncate mt-0.5 ${
                      isSelected ? "text-blue-100" : "text-slate-400 dark:text-zinc-500"
                    }`}
                  >
                    {category.subtitle}
                  </div>
                </div>
              </div>

              <span
                className={`hidden sm:block text-[11px] truncate ${
                  isSelected ? "text-blue-100" : "text-slate-500 dark:text-zinc-400"
                }`}
              >
                {category.tags.slice(0, 2).join(" · ")}
              </span>

              <span
                className={`text-[11px] text-right shrink-0 ${
                  isSelected ? "text-blue-100" : "text-slate-400 dark:text-zinc-500"
                }`}
              >
                폴더
              </span>
            </button>
          )
        })}
      </div>
    )
  }

  /* ─── 정통 macOS Finder 폴더 아이콘 그리드 뷰 ─── */
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pt-2">
      {SURVEY_ENTRY_CATEGORIES.map((category: SurveyCategoryEntry) => {
        const isSelected = selectedCategory === category.id

        return (
          <button
            key={category.id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelectCategory(category.id)}
            onDoubleClick={() => onOpenCategory?.(category.id)}
            title={`${category.title} — 클릭하여 선택, 더블클릭하여 바로 시작`}
            className="group flex flex-col items-center text-center rounded-xl px-2.5 py-3 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            {/* macOS 파란색 폴더 아이콘 래퍼 (선택 시 Finder 스타일 하이라이트 박스) */}
            <div
              className={`relative flex items-center justify-center w-[88px] h-[76px] rounded-xl mb-1.5 transition-all duration-150 ${
                isSelected
                  ? "bg-slate-200/85 dark:bg-zinc-700/75 ring-1 ring-slate-300/80 dark:ring-zinc-600/80"
                  : "group-hover:bg-slate-100/80 dark:group-hover:bg-zinc-800/60"
              }`}
            >
              <MacOSFolderIcon className="!w-[72px] !h-[60px]" />
            </div>

            {/* 폴더 이름 (선택 시 macOS Finder 정통 파란 알약 하이라이트) */}
            <span
              className={`text-[13px] font-medium leading-snug px-2 py-0.5 rounded-md transition-colors max-w-full truncate ${
                isSelected
                  ? "bg-blue-600 text-white font-semibold shadow-2xs"
                  : "text-slate-800 dark:text-zinc-100 group-hover:text-slate-950 dark:group-hover:text-white"
              }`}
            >
              {category.title}
            </span>

            {/* 보조 키워드 한 줄 */}
            <span className="text-[11px] text-slate-400 dark:text-zinc-500 mt-1 line-clamp-1 max-w-full">
              {category.tags.slice(0, 2).join(" · ")}
            </span>
          </button>
        )
      })}
    </div>
  )
}
