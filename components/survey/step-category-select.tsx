"use client"

import { Check, Film, Globe, Palette, PenTool, RotateCcw } from "lucide-react"
import {
  SERVICE_CATEGORIES,
  type ServiceCategoryId,
  type ServiceCategoryItem,
} from "@/data/service-survey"

interface StepCategorySelectProps {
  selectedCategories: ServiceCategoryId[]
  onToggleCategory: (categoryId: ServiceCategoryId) => void
  onResetCategories?: () => void
}

const CATEGORY_ICON_MAP: Record<ServiceCategoryId, typeof Globe> = {
  web: Globe,
  design: Palette,
  video: Film,
  art: PenTool,
}

const CATEGORY_ICON_STYLE: Record<
  ServiceCategoryId,
  { idle: string; selected: string }
> = {
  web: {
    idle: "bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400",
    selected: "bg-blue-600 text-white shadow-xs",
  },
  design: {
    idle: "bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400",
    selected: "bg-violet-600 text-white shadow-xs",
  },
  video: {
    idle: "bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400",
    selected: "bg-rose-600 text-white shadow-xs",
  },
  art: {
    idle: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
    selected: "bg-emerald-600 text-white shadow-xs",
  },
}

export function StepCategorySelect({
  selectedCategories,
  onToggleCategory,
  onResetCategories,
}: StepCategorySelectProps) {
  const selectedCount = selectedCategories.length

  return (
    <div className="space-y-4">
      {/* 상단 선택 상태 요약 바 */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-semibold transition-colors ${
              selectedCount > 0
                ? "bg-blue-100 text-blue-700 dark:bg-blue-950/80 dark:text-blue-300"
                : "bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400"
            }`}
          >
            {selectedCount > 0 ? `${selectedCount}개 선택됨` : "복수 선택 가능"}
          </span>
          <span className="hidden sm:inline text-[11px] text-slate-400 dark:text-zinc-500">
            선택 후 하단의 &lsquo;다음&rsquo; 버튼을 눌러 진행해 주세요.
          </span>
        </div>

        {selectedCount > 0 && onResetCategories && (
          <button
            type="button"
            onClick={onResetCategories}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors cursor-pointer px-2 py-1 rounded-md hover:bg-slate-100 dark:hover:bg-zinc-800"
          >
            <RotateCcw className="w-3 h-3" />
            <span>선택 초기화</span>
          </button>
        )}
      </div>

      {/* 4종 대분류 카드 그리드 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {SERVICE_CATEGORIES.map((category: ServiceCategoryItem) => {
          const Icon = CATEGORY_ICON_MAP[category.id]
          const iconStyles = CATEGORY_ICON_STYLE[category.id]
          const isSelected = selectedCategories.includes(category.id)

          return (
            <button
              key={category.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onToggleCategory(category.id)}
              className={`group relative text-left rounded-2xl border p-3.5 md:p-4 transition-all duration-200 cursor-pointer flex flex-col justify-between gap-3 min-h-[112px] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                isSelected
                  ? "border-blue-500 bg-blue-50/70 dark:bg-blue-950/30 ring-2 ring-blue-500/20 shadow-sm"
                  : "border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 hover:border-slate-300 dark:hover:border-zinc-700 hover:bg-slate-50/70 dark:hover:bg-zinc-900 hover:shadow-xs"
              }`}
            >
              {/* 상단: 아이콘 + 체크 인디케이터 */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all duration-200 ${
                      isSelected ? iconStyles.selected : iconStyles.idle
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[15px] md:text-base font-bold text-slate-900 dark:text-zinc-50 leading-tight truncate">
                      {category.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 line-clamp-1">
                      {category.subtitle}
                    </div>
                  </div>
                </div>

                {/* 우상단 체크 원형 뱃지 */}
                <span
                  className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-all duration-200 ${
                    isSelected
                      ? "bg-blue-600 border-blue-600 text-white scale-100"
                      : "border-slate-300 dark:border-zinc-700 bg-white/80 dark:bg-zinc-800/80 text-transparent group-hover:border-slate-400 dark:group-hover:border-zinc-600"
                  }`}
                >
                  <Check className="w-3.5 h-3.5 stroke-[2.75]" />
                </span>
              </div>

              {/* 하단: 세부 분야 미리보기 칩 */}
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200/60 dark:border-zinc-800/80">
                {category.subcategories.map((sub) => (
                  <span
                    key={sub.id}
                    className={`text-[11px] px-2 py-0.5 rounded-md transition-colors ${
                      isSelected
                        ? "bg-white/90 dark:bg-zinc-900/90 text-blue-700 dark:text-blue-300 font-medium border border-blue-200/70 dark:border-blue-800/60"
                        : "bg-slate-100/90 dark:bg-zinc-800/80 text-slate-600 dark:text-zinc-400"
                    }`}
                  >
                    {sub.title}
                  </span>
                ))}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
