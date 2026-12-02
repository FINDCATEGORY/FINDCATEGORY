"use client"

import { Calendar, Check, Clock, Wallet } from "lucide-react"
import {
  SURVEY_BUDGET_OPTIONS,
  SURVEY_TIMELINE_PRESETS,
  type SurveyBudgetOption,
  type SurveyTimelinePreset,
} from "@/data/service-survey"
import type { SurveyTimelineMode } from "@/components/survey/types"

interface StepProjectConditionsProps {
  budgetRange: SurveyBudgetOption["id"] | ""
  timelineMode: SurveyTimelineMode
  timelinePreset: SurveyTimelinePreset["id"]
  targetDate: string
  onSelectBudget: (budget: SurveyBudgetOption["id"]) => void
  onChangeTimelineMode: (mode: SurveyTimelineMode) => void
  onSelectTimelinePreset: (preset: SurveyTimelinePreset["id"]) => void
  onChangeTargetDate: (date: string) => void
}

function getLocalDateOffset(daysFromToday: number): string {
  const d = new Date()
  d.setDate(d.getDate() + daysFromToday)
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, "0")
  const dd = String(d.getDate()).padStart(2, "0")
  return `${yyyy}-${mm}-${dd}`
}

const QUICK_DATE_CHIPS = [
  { label: "2주 뒤", days: 14 },
  { label: "1개월 뒤", days: 30 },
  { label: "2개월 뒤", days: 60 },
  { label: "3개월 뒤", days: 90 },
]

export function StepProjectConditions({
  budgetRange,
  timelineMode,
  timelinePreset,
  targetDate,
  onSelectBudget,
  onChangeTimelineMode,
  onSelectTimelinePreset,
  onChangeTargetDate,
}: StepProjectConditionsProps) {
  const minDate = getLocalDateOffset(0)

  return (
    <div className="space-y-6">
      {/* 1. 희망 예산 범위 */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Wallet className="w-3.5 h-3.5" />
            </span>
            <h2 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
              희망 예산 범위
            </h2>
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300">
              필수
            </span>
          </div>
          <span className="text-[11px] text-slate-400 dark:text-zinc-500">
            VAT 별도 기준
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {SURVEY_BUDGET_OPTIONS.map((option, index) => {
            const isSelected = budgetRange === option.id
            const isLastOdd =
              SURVEY_BUDGET_OPTIONS.length % 2 === 1 &&
              index === SURVEY_BUDGET_OPTIONS.length - 1

            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectBudget(option.id)}
                className={`group text-left rounded-xl border p-3.5 transition-all duration-200 cursor-pointer flex items-center justify-between gap-3 min-h-[64px] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  isLastOdd ? "sm:col-span-2" : ""
                } ${
                  isSelected
                    ? "border-blue-500 bg-blue-50/75 dark:bg-blue-950/35 ring-2 ring-blue-500/20 shadow-xs"
                    : "border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 hover:border-slate-300 dark:hover:border-zinc-700 hover:bg-slate-50/70 dark:hover:bg-zinc-900"
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 dark:text-zinc-50 leading-snug">
                    {option.label}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
                    {option.hint}
                  </div>
                </div>
                <span
                  className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-all ${
                    isSelected
                      ? "bg-blue-600 border-blue-600 text-white"
                      : "border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-transparent group-hover:border-slate-400"
                  }`}
                >
                  <Check className="w-3 h-3 stroke-[2.75]" />
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* 2. 희망 완료 일정 */}
      <section className="space-y-3 pt-2 border-t border-slate-200/80 dark:border-zinc-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Calendar className="w-3.5 h-3.5" />
            </span>
            <h2 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
              희망 완료 일정
            </h2>
          </div>

          {/* macOS 스타일 세그먼트 토글 (기간 선택 / 날짜 지정) */}
          <div
            role="tablist"
            aria-label="일정 선택 방식"
            className="inline-flex items-center rounded-lg bg-slate-100 dark:bg-zinc-800/90 p-0.5 border border-slate-200/70 dark:border-zinc-700/70"
          >
            <button
              type="button"
              role="tab"
              aria-selected={timelineMode === "preset"}
              onClick={() => onChangeTimelineMode("preset")}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                timelineMode === "preset"
                  ? "bg-white dark:bg-zinc-700 text-slate-900 dark:text-zinc-50 shadow-xs"
                  : "text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200"
              }`}
            >
              <Clock className="w-3 h-3" />
              <span>기간 선택</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={timelineMode === "date"}
              onClick={() => onChangeTimelineMode("date")}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                timelineMode === "date"
                  ? "bg-white dark:bg-zinc-700 text-slate-900 dark:text-zinc-50 shadow-xs"
                  : "text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200"
              }`}
            >
              <Calendar className="w-3 h-3" />
              <span>날짜 지정</span>
            </button>
          </div>
        </div>

        {timelineMode === "preset" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {SURVEY_TIMELINE_PRESETS.map((preset) => {
              const isSelected = timelinePreset === preset.id
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelectTimelinePreset(preset.id)}
                  className={`group text-left rounded-xl border p-3.5 transition-all duration-200 cursor-pointer flex items-center justify-between gap-3 min-h-[60px] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    isSelected
                      ? "border-blue-500 bg-blue-50/75 dark:bg-blue-950/35 ring-2 ring-blue-500/20 shadow-xs"
                      : "border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 hover:border-slate-300 dark:hover:border-zinc-700 hover:bg-slate-50/70 dark:hover:bg-zinc-900"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-zinc-50">
                      {preset.label}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
                      {preset.hint}
                    </div>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-all ${
                      isSelected
                        ? "bg-blue-600 border-blue-600 text-white"
                        : "border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-transparent group-hover:border-slate-400"
                    }`}
                  >
                    <Check className="w-3 h-3 stroke-[2.75]" />
                  </span>
                </button>
              )
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200/90 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 p-4 space-y-3">
            <div className="space-y-1.5">
              <label
                htmlFor="survey-target-date"
                className="block text-xs font-semibold text-slate-700 dark:text-zinc-200"
              >
                목표 완료(런칭) 날짜
              </label>
              <input
                id="survey-target-date"
                type="date"
                min={minDate}
                value={targetDate}
                onChange={(e) => onChangeTargetDate(e.target.value)}
                className="w-full sm:max-w-xs rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2.5 text-sm font-medium text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-400 dark:text-zinc-500 mr-1">
                빠른 선택:
              </span>
              {QUICK_DATE_CHIPS.map((chip) => {
                const chipDate = getLocalDateOffset(chip.days)
                const isSelected = targetDate === chipDate
                return (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => onChangeTargetDate(chipDate)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                      isSelected
                        ? "border-blue-500 bg-blue-600 text-white"
                        : "border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400"
                    }`}
                  >
                    {chip.label} ({chipDate.slice(5).replace("-", "/")})
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
