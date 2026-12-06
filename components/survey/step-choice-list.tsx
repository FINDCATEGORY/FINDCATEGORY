"use client"

import { Check } from "lucide-react"
import type { SurveyChoiceOption } from "@/data/website-survey"

interface StepChoiceListProps {
  mode: "single" | "multi"
  options: SurveyChoiceOption[]
  selectedIds: string[]
  onSelectSingle?: (id: string, isOther?: boolean) => void
  onToggleMulti?: (option: SurveyChoiceOption) => void
  otherValue?: string
  otherPlaceholder?: string
  onChangeOtherValue?: (value: string) => void
  columns?: 1 | 2
}

export function StepChoiceList({
  mode,
  options,
  selectedIds,
  onSelectSingle,
  onToggleMulti,
  otherValue = "",
  otherPlaceholder = "직접 입력해 주세요",
  onChangeOtherValue,
  columns = 1,
}: StepChoiceListProps) {
  const isOtherSelected = options.some(
    (opt) => opt.isOther && selectedIds.includes(opt.id),
  )

  return (
    <div className="space-y-3">
      <div
        className={`grid grid-cols-1 gap-2.5 ${
          columns === 2 ? "sm:grid-cols-2" : ""
        }`}
      >
        {options.map((option) => {
          const isSelected = selectedIds.includes(option.id)
          const spanFull = columns === 2 && (option.exclusive || option.isOther)

          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => {
                if (mode === "single") {
                  onSelectSingle?.(option.id, option.isOther)
                } else {
                  onToggleMulti?.(option)
                }
              }}
              className={`group text-left rounded-xl border px-4 py-3.5 transition-all duration-200 cursor-pointer flex items-center justify-between gap-3 min-h-[58px] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                spanFull ? "sm:col-span-2" : ""
              } ${
                isSelected
                  ? option.exclusive
                    ? "border-slate-700 dark:border-zinc-300 bg-slate-100/90 dark:bg-zinc-800/80 ring-2 ring-slate-500/15"
                    : "border-blue-500 bg-blue-50/75 dark:bg-blue-950/35 ring-2 ring-blue-500/20 shadow-xs"
                  : "border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 hover:border-slate-300 dark:hover:border-zinc-700 hover:bg-slate-50/70 dark:hover:bg-zinc-900"
              }`}
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-zinc-50 leading-snug">
                    {option.label}
                  </span>
                  {option.badge && (
                    <span
                      className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${
                        isSelected
                          ? "bg-blue-600 text-white"
                          : "bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400"
                      }`}
                    >
                      {option.badge}
                    </span>
                  )}
                </div>
                {option.description && (
                  <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                    {option.description}
                  </p>
                )}
              </div>

              <span
                className={`w-5 h-5 ${
                  mode === "single" ? "rounded-full" : "rounded-md"
                } border flex items-center justify-center shrink-0 transition-all ${
                  isSelected
                    ? option.exclusive
                      ? "bg-slate-800 border-slate-800 dark:bg-zinc-200 dark:border-zinc-200 text-white dark:text-zinc-900"
                      : "bg-blue-600 border-blue-600 text-white"
                    : "border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-transparent group-hover:border-slate-400"
                }`}
              >
                <Check className="w-3 h-3 stroke-[2.75]" />
              </span>
            </button>
          )
        })}
      </div>

      {/* '기타 (직접 입력)' 선택 시 표시되는 텍스트 입력 */}
      {isOtherSelected && onChangeOtherValue && (
        <div className="rounded-xl border border-blue-200/80 dark:border-blue-900/60 bg-blue-50/40 dark:bg-blue-950/20 p-3.5 space-y-1.5">
          <label
            htmlFor="survey-purpose-other"
            className="block text-xs font-semibold text-slate-700 dark:text-zinc-200"
          >
            원하시는 목적을 직접 입력해 주세요
          </label>
          <input
            id="survey-purpose-other"
            type="text"
            autoFocus
            maxLength={120}
            value={otherValue}
            onChange={(e) => onChangeOtherValue(e.target.value)}
            placeholder={otherPlaceholder}
            className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
          />
        </div>
      )}
    </div>
  )
}
