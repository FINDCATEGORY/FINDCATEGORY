"use client"

import { Calendar, Check, Wallet } from "lucide-react"
import { SURVEY_BUDGET_TIERS, SURVEY_SCHEDULE_OPTIONS } from "@/data/website-survey"
import type { InquiryBudgetRange, InquiryTimeline } from "@/lib/validations/inquiry"

interface StepScheduleBudgetProps {
  timeline: InquiryTimeline | ""
  budgetRange: InquiryBudgetRange | ""
  onSelectTimeline: (value: InquiryTimeline) => void
  onSelectBudget: (value: InquiryBudgetRange) => void
}

export function StepScheduleBudget({
  timeline,
  budgetRange,
  onSelectTimeline,
  onSelectBudget,
}: StepScheduleBudgetProps) {
  return (
    <div className="space-y-6">
      {/* 1. 희망 일정 */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Calendar className="w-3.5 h-3.5" />
          </span>
          <h2 className="text-sm font-bold text-slate-900 dark:text-zinc-100">희망 일정</h2>
          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300">
            필수
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {SURVEY_SCHEDULE_OPTIONS.map((option) => {
            const isSelected = timeline === option.id
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectTimeline(option.id)}
                className={`group text-left rounded-xl border p-3.5 transition-all duration-200 cursor-pointer flex items-center justify-between gap-3 min-h-[60px] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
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

      {/* 2. 예상 예산 범위 */}
      <section className="space-y-3 pt-3 border-t border-slate-200/80 dark:border-zinc-800">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Wallet className="w-3.5 h-3.5" />
            </span>
            <h2 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
              예상 예산 범위
            </h2>
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300">
              필수
            </span>
          </div>
          <span className="text-[11px] text-slate-400 dark:text-zinc-500">VAT 별도 기준</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {SURVEY_BUDGET_TIERS.map((option, index) => {
            const isSelected = budgetRange === option.id
            const isLastOdd =
              SURVEY_BUDGET_TIERS.length % 2 === 1 &&
              index === SURVEY_BUDGET_TIERS.length - 1

            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectBudget(option.id)}
                className={`group text-left rounded-xl border p-3.5 transition-all duration-200 cursor-pointer flex items-center justify-between gap-3 min-h-[60px] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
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
    </div>
  )
}
