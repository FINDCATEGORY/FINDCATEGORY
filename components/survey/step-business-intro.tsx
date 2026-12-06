"use client"

import { Building2, FileText, Sparkles } from "lucide-react"
import type { CategorySurveyConfig } from "@/data/website-survey"

interface StepBusinessIntroProps {
  config: CategorySurveyConfig["step3"]
  brandName: string
  businessIntro: string
  onChangeBrandName: (value: string) => void
  onChangeBusinessIntro: (value: string) => void
}

export function StepBusinessIntro({
  config,
  brandName,
  businessIntro,
  onChangeBrandName,
  onChangeBusinessIntro,
}: StepBusinessIntroProps) {
  const handleQuickExample = (example: string) => {
    if (businessIntro.includes(example)) return
    const next = businessIntro.trim() ? `${businessIntro.trim()} · ${example}` : example
    onChangeBusinessIntro(next.slice(0, 400))
  }

  return (
    <div className="space-y-5">
      {/* 1. 브랜드 / 회사명 (단답형) */}
      <div className="space-y-2">
        <label
          htmlFor="survey-brand-name"
          className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-zinc-100"
        >
          <span className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Building2 className="w-3.5 h-3.5" />
          </span>
          <span>{config.brandLabel}</span>
          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300">
            필수
          </span>
        </label>

        <input
          id="survey-brand-name"
          type="text"
          maxLength={80}
          value={brandName}
          onChange={(e) => onChangeBrandName(e.target.value)}
          placeholder={config.brandPlaceholder}
          className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900/80 px-4 py-3 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
        />
      </div>

      {/* 2. 업종 및 주요 사업 소개 (1~2줄 서술형) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="survey-business-intro"
            className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-zinc-100"
          >
            <span className="w-6 h-6 rounded-lg bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 flex items-center justify-center">
              <FileText className="w-3.5 h-3.5" />
            </span>
            <span>{config.introLabel}</span>
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300">
              필수
            </span>
          </label>
          <span className="text-[11px] font-mono text-slate-400 dark:text-zinc-500">
            {businessIntro.length} / 400
          </span>
        </div>

        {/* 빠른 업종 키워드 칩 */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 dark:text-zinc-500 mr-0.5">
            <Sparkles className="w-3 h-3 text-blue-500" />
            빠른 추가:
          </span>
          {config.quickExamples.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => handleQuickExample(example)}
              className="px-2.5 py-1 rounded-md text-[11px] font-medium border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
            >
              + {example}
            </button>
          ))}
        </div>

        <textarea
          id="survey-business-intro"
          rows={3}
          maxLength={400}
          value={businessIntro}
          onChange={(e) => onChangeBusinessIntro(e.target.value)}
          placeholder={config.introPlaceholder}
          className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900/80 px-4 py-3 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 leading-relaxed outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all resize-none"
        />
      </div>
    </div>
  )
}
