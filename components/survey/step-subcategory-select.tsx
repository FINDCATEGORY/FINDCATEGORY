"use client"

import { ArrowLeft, Check, CheckSquare, Layers } from "lucide-react"
import {
  SERVICE_CATEGORIES,
  type ServiceCategoryId,
  type ServiceCategoryItem,
  type ServiceSubcategoryItem,
} from "@/data/service-survey"

interface StepSubcategorySelectProps {
  selectedCategories: ServiceCategoryId[]
  selectedSubcategories: string[]
  onToggleSubcategory: (subcategoryId: string) => void
  onToggleCategoryAll: (categoryId: ServiceCategoryId) => void
  onBackToCategories: () => void
}

export function StepSubcategorySelect({
  selectedCategories,
  selectedSubcategories,
  onToggleSubcategory,
  onToggleCategoryAll,
  onBackToCategories,
}: StepSubcategorySelectProps) {
  const activeCategoryItems: ServiceCategoryItem[] = SERVICE_CATEGORIES.filter((cat) =>
    selectedCategories.includes(cat.id),
  )

  if (activeCategoryItems.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 dark:border-zinc-700 bg-slate-50/70 dark:bg-zinc-900/50 p-8 text-center space-y-3">
        <p className="text-sm font-medium text-slate-700 dark:text-zinc-200">
          먼저 Step 1에서 원하시는 서비스 대분류를 선택해 주세요.
        </p>
        <button
          type="button"
          onClick={onBackToCategories}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-xs font-semibold transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>대분류 선택으로 돌아가기</span>
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* 상단 선택 요약 배지 */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-xs">
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-semibold transition-colors ${
              selectedSubcategories.length > 0
                ? "bg-blue-100 text-blue-700 dark:bg-blue-950/80 dark:text-blue-300"
                : "bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400"
            }`}
          >
            <Layers className="w-3 h-3" />
            {selectedSubcategories.length > 0
              ? `총 ${selectedSubcategories.length}개 세부 분야 선택됨`
              : "1개 이상 선택해 주세요"}
          </span>
          <span className="hidden sm:inline text-[11px] text-slate-400 dark:text-zinc-500">
            각 카드의 주요 산출물을 확인하고 필요한 항목을 모두 선택하세요.
          </span>
        </div>
      </div>

      {/* 선택한 대분류별 동적 섹션 */}
      <div className="space-y-6">
        {activeCategoryItems.map((category) => {
          const categorySubIds = category.subcategories.map((sub) => sub.id)
          const selectedInCategory = categorySubIds.filter((id) =>
            selectedSubcategories.includes(id),
          )
          const allSelectedInCategory =
            categorySubIds.length > 0 && selectedInCategory.length === categorySubIds.length

          return (
            <section key={category.id} className="space-y-3">
              {/* 대분류 그룹 헤더 */}
              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-200/80 dark:border-zinc-800">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${category.dotColor}`} />
                  <h2 className="text-sm font-bold text-slate-900 dark:text-zinc-100 truncate">
                    {category.title}
                  </h2>
                  <span className="text-[11px] font-mono px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 shrink-0">
                    {selectedInCategory.length} / {category.subcategories.length}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleCategoryAll(category.id)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-blue-600 dark:text-zinc-400 dark:hover:text-blue-400 transition-colors cursor-pointer px-2 py-1 rounded-md hover:bg-slate-100 dark:hover:bg-zinc-800 shrink-0"
                >
                  <CheckSquare className="w-3 h-3" />
                  <span>{allSelectedInCategory ? "전체 해제" : "전체 선택"}</span>
                </button>
              </div>

              {/* 해당 대분류의 세부 분야 카드 목록 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {category.subcategories.map((sub: ServiceSubcategoryItem) => {
                  const isSelected = selectedSubcategories.includes(sub.id)
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => onToggleSubcategory(sub.id)}
                      className={`group relative text-left rounded-xl border p-4 transition-all duration-200 cursor-pointer flex flex-col justify-between gap-3 min-h-[108px] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                        isSelected
                          ? "border-blue-500 bg-blue-50/70 dark:bg-blue-950/30 ring-2 ring-blue-500/20 shadow-xs"
                          : "border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 hover:border-slate-300 dark:hover:border-zinc-700 hover:bg-slate-50/70 dark:hover:bg-zinc-900"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <span className="text-sm font-bold text-slate-900 dark:text-zinc-50 leading-snug">
                          {sub.title}
                        </span>
                        <span
                          className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                            isSelected
                              ? "bg-blue-600 border-blue-600 text-white"
                              : "border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-transparent group-hover:border-slate-400 dark:group-hover:border-zinc-600"
                          }`}
                        >
                          <Check className="w-3.5 h-3.5 stroke-[2.75]" />
                        </span>
                      </div>

                      {/* 주요 산출물 태그 목록 */}
                      <div className="space-y-1.5">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                          주요 산출물
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {sub.deliverables.map((item) => (
                            <span
                              key={item}
                              className={`text-[11px] leading-tight px-2 py-0.5 rounded-md transition-colors ${
                                isSelected
                                  ? "bg-white/95 dark:bg-zinc-900/90 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/60 font-medium"
                                  : "bg-slate-100 dark:bg-zinc-800/90 text-slate-600 dark:text-zinc-300"
                              }`}
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
