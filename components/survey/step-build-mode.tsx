"use client"

import { Check, LayoutTemplate, Sparkles } from "lucide-react"
import type { BuildModeId, CategorySurveyConfig } from "@/data/website-survey"

interface StepBuildModeProps {
  options: CategorySurveyConfig["step1"]["options"]
  selectedMode: BuildModeId | null
  onSelectMode: (mode: BuildModeId) => void
  hasTemplateGallery?: boolean
}

export function StepBuildMode({
  options,
  selectedMode,
  onSelectMode,
  hasTemplateGallery,
}: StepBuildModeProps) {
  return (
    <div className="grid grid-cols-1 gap-3">
      {options.map((option) => {
        const isSelected = selectedMode === option.id
        const Icon = option.id === "custom" ? Sparkles : LayoutTemplate

        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelectMode(option.id)}
            className={`group relative text-left rounded-2xl border p-4 md:p-5 transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              isSelected
                ? "border-blue-500 bg-blue-50/75 dark:bg-blue-950/35 ring-2 ring-blue-500/20 shadow-sm"
                : "border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 hover:border-blue-300 dark:hover:border-blue-800 hover:bg-slate-50/80 dark:hover:bg-zinc-900 hover:shadow-xs"
            }`}
          >
            <div className="flex items-start justify-between gap-3.5">
              <div className="flex items-start gap-3.5 min-w-0">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    isSelected
                      ? "bg-blue-600 text-white shadow-xs"
                      : option.id === "custom"
                        ? "bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400"
                        : "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>

                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-[11px] font-bold">
                      {option.code}
                    </span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-100/80 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300">
                      {option.badge}
                    </span>
                  </div>

                  <div className="text-[15px] md:text-base font-bold text-slate-900 dark:text-zinc-50 leading-snug">
                    {option.title}
                  </div>
                  <p className="text-xs md:text-[13px] text-slate-500 dark:text-zinc-400 leading-relaxed">
                    {option.subtitle}
                  </p>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {option.highlights.map((item) => (
                      <span
                        key={item}
                        className={`text-[11px] px-2 py-0.5 rounded-md ${
                          isSelected
                            ? "bg-white/90 dark:bg-zinc-900/90 text-blue-700 dark:text-blue-300 border border-blue-200/70 dark:border-blue-800/60 font-medium"
                            : "bg-slate-100 dark:bg-zinc-800/80 text-slate-600 dark:text-zinc-300"
                        }`}
                      >
                        ✓ {item}
                      </span>
                    ))}
                  </div>

                  {option.id === "template" && hasTemplateGallery && (
                    <div className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 pt-0.5">
                      ※ 선택 시 대표 템플릿 갤러리에서 원하는 레이아웃을 먼저 고른 뒤 3단계로 바로 연결됩니다.
                    </div>
                  )}
                </div>
              </div>

              <span
                className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 mt-1 transition-all ${
                  isSelected
                    ? "bg-blue-600 border-blue-600 text-white"
                    : "border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-transparent group-hover:border-blue-400"
                }`}
              >
                <Check className="w-3.5 h-3.5 stroke-[2.75]" />
              </span>
            </div>
          </button>
        )
      })}
    </div>
  )
}
