"use client"

import { Check, Link2, Palette, Plus, X } from "lucide-react"
import type { CategorySurveyConfig } from "@/data/website-survey"

interface StepStyleReferenceProps {
  config: CategorySurveyConfig["step7"]
  selectedStyles: string[]
  referenceUrls: string[]
  onToggleStyle: (styleId: string) => void
  onChangeReferenceUrl: (index: number, value: string) => void
  onAddReferenceUrl: () => void
  onRemoveReferenceUrl: (index: number) => void
}

export function normalizeSurveyUrl(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ""
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

export function isValidOptionalUrl(raw: string): boolean {
  const trimmed = raw.trim()
  if (!trimmed) return true
  if (/\s/.test(trimmed)) return false
  try {
    const parsed = new URL(normalizeSurveyUrl(trimmed))
    return (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      parsed.hostname.includes(".")
    )
  } catch {
    return false
  }
}

export function StepStyleReference({
  config,
  selectedStyles,
  referenceUrls,
  onToggleStyle,
  onChangeReferenceUrl,
  onAddReferenceUrl,
  onRemoveReferenceUrl,
}: StepStyleReferenceProps) {
  return (
    <div className="space-y-6">
      {/* 1. 스타일 칩 (복수 선택) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 flex items-center justify-center">
              <Palette className="w-3.5 h-3.5" />
            </span>
            <h2 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
              {config.styleLabel}
            </h2>
          </div>
          {selectedStyles.length > 0 && (
            <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">
              {selectedStyles.length}개 선택됨
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {config.styles.map((style) => {
            const isSelected = selectedStyles.includes(style.id)
            return (
              <button
                key={style.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onToggleStyle(style.id)}
                className={`group text-left rounded-xl border p-3.5 transition-all duration-200 cursor-pointer flex items-center justify-between gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  isSelected
                    ? "border-blue-500 bg-blue-50/75 dark:bg-blue-950/35 ring-2 ring-blue-500/20 shadow-xs"
                    : "border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 hover:border-slate-300 dark:hover:border-zinc-700 hover:bg-slate-50/70 dark:hover:bg-zinc-900"
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    {style.swatchColors && style.swatchColors.length > 0 && (
                      <span className="inline-flex items-center -space-x-1 shrink-0">
                        {style.swatchColors.map((hex, i) => (
                          <span
                            key={`${style.id}-c-${i}`}
                            className="w-3.5 h-3.5 rounded-full border border-white dark:border-zinc-900 shadow-2xs"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </span>
                    )}
                    <span className="text-sm font-bold text-slate-900 dark:text-zinc-50 leading-snug">
                      {style.label}
                    </span>
                  </div>
                  {style.description && (
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                      {style.description}
                    </p>
                  )}
                </div>

                <span
                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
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

      {/* 2. 참고 URL 입력 (선택 사항 · 최대 2개) */}
      <section className="space-y-2.5 pt-3 border-t border-slate-200/80 dark:border-zinc-800">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Link2 className="w-3.5 h-3.5" />
            </span>
            <h2 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
              {config.urlLabel}
            </h2>
          </div>

          {referenceUrls.length < 2 && (
            <button
              type="button"
              onClick={onAddReferenceUrl}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>링크 1개 더 추가</span>
            </button>
          )}
        </div>

        <div className="space-y-2">
          {referenceUrls.map((url, idx) => {
            const invalid = url.trim().length > 0 && !isValidOptionalUrl(url)
            return (
              <div key={`ref-url-${idx}`} className="space-y-1">
                <div className="relative flex items-center">
                  <Link2 className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 pointer-events-none" />
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => onChangeReferenceUrl(idx, e.target.value)}
                    placeholder={
                      idx === 0
                        ? config.urlPlaceholder
                        : "https://example2.com (두 번째 참고 주소)"
                    }
                    className={`w-full rounded-xl border bg-white dark:bg-zinc-900/80 pl-10 pr-9 py-2.5 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 outline-none focus:ring-2 transition-all ${
                      invalid
                        ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                        : "border-slate-300 dark:border-zinc-700 focus:border-blue-500 focus:ring-blue-500/20"
                    }`}
                  />
                  {(url || referenceUrls.length > 1) && (
                    <button
                      type="button"
                      onClick={() =>
                        referenceUrls.length > 1
                          ? onRemoveReferenceUrl(idx)
                          : onChangeReferenceUrl(idx, "")
                      }
                      title="삭제"
                      className="absolute right-2.5 p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                {invalid && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400">
                    올바른 웹사이트 주소 형식으로 입력해 주세요. (예: example.com)
                  </p>
                )}
              </div>
            )
          })}
        </div>

        <p className="text-[11px] text-slate-400 dark:text-zinc-500">{config.urlHint}</p>
      </section>
    </div>
  )
}
