"use client"

import { useState } from "react"
import { Check, Sparkles } from "lucide-react"
import {
  WEBSITE_TEMPLATES,
  WEBSITE_TEMPLATE_CATEGORIES,
  type WebsiteTemplateCategory,
  type WebsiteTemplateItem,
} from "@/data/website-templates"

interface StepTemplateGalleryProps {
  selectedTemplateId: string
  onSelectTemplate: (template: WebsiteTemplateItem) => void
}

export function StepTemplateGallery({
  selectedTemplateId,
  onSelectTemplate,
}: StepTemplateGalleryProps) {
  const [activeFilter, setActiveFilter] = useState<WebsiteTemplateCategory>("all")

  const filteredTemplates =
    activeFilter === "all"
      ? WEBSITE_TEMPLATES
      : WEBSITE_TEMPLATES.filter((tpl) => tpl.category === activeFilter)

  return (
    <div className="space-y-4">
      {/* 카테고리 필터 바 */}
      <div className="flex flex-wrap items-center gap-1.5">
        {WEBSITE_TEMPLATE_CATEGORIES.map((cat) => {
          const isActive = activeFilter === cat.id
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveFilter(cat.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                isActive
                  ? "bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-xs"
                  : "bg-slate-100 dark:bg-zinc-800/90 text-slate-600 dark:text-zinc-300 hover:bg-slate-200/80 dark:hover:bg-zinc-700"
              }`}
            >
              {cat.label}
            </button>
          )
        })}
      </div>

      {/* 안내 배너 */}
      <div className="flex items-center gap-2 rounded-xl border border-blue-200/70 dark:border-blue-900/60 bg-blue-50/60 dark:bg-blue-950/25 px-3.5 py-2 text-[11px] text-blue-700 dark:text-blue-300">
        <Sparkles className="w-3.5 h-3.5 shrink-0" />
        <span>
          템플릿을 선택하면 해당 구성에 맞는 추천 페이지와 분위기가 자동으로 반영됩니다. 선택 후 &lsquo;다음&rsquo;을 눌러 3단계로 이동해 주세요.
        </span>
      </div>

      {/* 대표 템플릿 6종 카드 그리드 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {filteredTemplates.map((tpl) => {
          const isSelected = selectedTemplateId === tpl.id
          return (
            <button
              key={tpl.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectTemplate(tpl)}
              className={`group text-left rounded-2xl border overflow-hidden transition-all duration-200 cursor-pointer flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                isSelected
                  ? "border-blue-500 bg-blue-50/60 dark:bg-blue-950/30 ring-2 ring-blue-500/20 shadow-sm"
                  : "border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 hover:border-blue-300 dark:hover:border-blue-800 hover:shadow-xs"
              }`}
            >
              {/* 상단 비주얼 목업 프리뷰 */}
              <div
                className={`relative h-28 w-full bg-gradient-to-br ${tpl.previewGradient} p-3 flex flex-col justify-between overflow-hidden`}
              >
                {/* 미니 브라우저 상단 바 */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-white/40" />
                    <span className="w-2 h-2 rounded-full bg-white/40" />
                    <span className="w-2 h-2 rounded-full bg-white/40" />
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-sm text-white">
                    {tpl.badge}
                  </span>
                </div>

                {/* 미니 와이어프레임 실루엣 */}
                <div className="space-y-1.5">
                  <div className="w-2/3 h-2.5 rounded-full bg-white/80" />
                  <div className="w-1/2 h-1.5 rounded-full bg-white/40" />
                  <div className="grid grid-cols-3 gap-1.5 pt-1">
                    <div className="h-6 rounded-md bg-white/15 border border-white/15" />
                    <div className="h-6 rounded-md bg-white/15 border border-white/15" />
                    <div className="h-6 rounded-md bg-white/15 border border-white/15" />
                  </div>
                </div>

                {/* 선택 체크 표시 */}
                {isSelected && (
                  <span className="absolute bottom-2.5 right-2.5 w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-md ring-2 ring-white">
                    <Check className="w-3.5 h-3.5 stroke-[2.75]" />
                  </span>
                )}
              </div>

              {/* 하단 텍스트 메타 */}
              <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${tpl.accentDot}`} />
                    <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                      {tpl.categoryLabel}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-zinc-50 leading-snug">
                    {tpl.name}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-relaxed line-clamp-2">
                    {tpl.tagline}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1 pt-2 border-t border-slate-200/60 dark:border-zinc-800/80">
                  {tpl.highlights.map((h) => (
                    <span
                      key={h}
                      className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300"
                    >
                      {h}
                    </span>
                  ))}
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
