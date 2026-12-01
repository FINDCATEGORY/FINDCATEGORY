"use client"

import { useMemo, useState } from "react"
import { Check, ArrowRight, Calculator, Copy, RotateCcw, Send } from "lucide-react"
import { ESTIMATE_OPTIONS, PRICING_TIERS, STUDIO_CONFIG, type PricingTier } from "@/data/studio"
import { showNotification } from "@/components/NotificationBanner"
import type { StudioViewCommonProps } from "./types"

const PAGE_SCOPES = [
  { id: "p-1-3", label: "1 – 3페이지", extraPriceMan: 0, extraWeeks: 0 },
  { id: "p-4-7", label: "4 – 7페이지", extraPriceMan: 120, extraWeeks: 1 },
  { id: "p-8-12", label: "8 – 12페이지", extraPriceMan: 260, extraWeeks: 2 },
  { id: "p-13-plus", label: "13페이지 이상", extraPriceMan: 420, extraWeeks: 3 },
] as const

function resolveBudgetRange(totalMan: number): "under-300" | "300-700" | "700-1500" | "over-1500" {
  if (totalMan < 300) return "under-300"
  if (totalMan < 700) return "300-700"
  if (totalMan < 1500) return "700-1500"
  return "over-1500"
}

export function StudioPricingView({ onStartInquiry }: StudioViewCommonProps) {
  const [selectedTierId, setSelectedTierId] = useState<PricingTier["id"]>("growth")
  const [pageScopeId, setPageScopeId] = useState<(typeof PAGE_SCOPES)[number]["id"]>("p-4-7")
  const [selectedOptionIds, setSelectedOptionIds] = useState<string[]>(["opt-cms"])

  const selectedTier =
    PRICING_TIERS.find((t) => t.id === selectedTierId) || PRICING_TIERS[1]
  const selectedScope =
    PAGE_SCOPES.find((s) => s.id === pageScopeId) || PAGE_SCOPES[1]

  const toggleOption = (id: string) => {
    setSelectedOptionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const estimate = useMemo(() => {
    const chosenOptions = ESTIMATE_OPTIONS.filter((o) => selectedOptionIds.includes(o.id))
    const optionsPrice = chosenOptions.reduce((sum, o) => sum + o.priceMan, 0)
    const optionsWeeks = chosenOptions.reduce((sum, o) => sum + o.weeks, 0)

    const baseWeeks = selectedTier.id === "starter" ? 2 : selectedTier.id === "growth" ? 3.5 : 5.5
    const minPrice = selectedTier.basePriceMan + selectedScope.extraPriceMan + optionsPrice
    const maxPrice = Math.round(minPrice * 1.15)
    const minWeeks = Math.max(1.5, Math.round((baseWeeks + selectedScope.extraWeeks + optionsWeeks) * 2) / 2)
    const maxWeeks = Math.ceil(minWeeks + 1)

    return {
      chosenOptions,
      minPrice,
      maxPrice,
      minWeeks,
      maxWeeks,
    }
  }, [selectedTier, selectedScope, selectedOptionIds])

  const buildSummaryText = () => {
    const optLabels =
      estimate.chosenOptions.length > 0
        ? estimate.chosenOptions.map((o) => o.label).join(", ")
        : "추가 옵션 없음"
    return `[예상 견적 시뮬레이션]
- 기준 패키지: ${selectedTier.name} (${selectedTier.priceLabel})
- 예상 페이지 규모: ${selectedScope.label}
- 선택 옵션: ${optLabels}
- 예상 견적 범위: ${estimate.minPrice.toLocaleString()}만원 ~ ${estimate.maxPrice.toLocaleString()}만원 (예상 기간 약 ${estimate.minWeeks}~${estimate.maxWeeks}주)`
  }

  const handleCopyEstimate = async () => {
    try {
      await navigator.clipboard.writeText(buildSummaryText())
      showNotification({
        app: STUDIO_CONFIG.brandName,
        title: "예상 견적 요약 복사 완료",
        message: "클립보드에 견적 시뮬레이션 요약이 복사되었습니다.",
        iconType: "finder",
      })
    } catch {
      showNotification({
        app: STUDIO_CONFIG.brandName,
        title: "복사 안내",
        message: "'이 조건으로 제작 문의하기'를 누르면 문의 폼에 자동 입력됩니다.",
        iconType: "finder",
      })
    }
  }

  const handleResetEstimator = () => {
    setSelectedTierId("growth")
    setPageScopeId("p-4-7")
    setSelectedOptionIds([])
  }

  return (
    <div className="p-5 md:p-7 space-y-6 max-w-4xl">
      {/* Section Header */}
      <div className="space-y-1">
        <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">요금 · 예상견적</h2>
        <p className="text-xs md:text-sm text-slate-500 dark:text-zinc-400">
          투명한 기준 패키지를 비교하고, 하단 시뮬레이터로 프로젝트 예상 견적과 기간을 바로 계산해 보세요.
        </p>
      </div>

      {/* 3-Tier Package Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PRICING_TIERS.map((tier) => (
          <div
            key={tier.id}
            className={`rounded-2xl border p-5 flex flex-col justify-between gap-5 transition-all ${
              tier.popular
                ? "border-blue-500/70 bg-blue-50/40 dark:bg-blue-950/20 shadow-sm"
                : "border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70"
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-zinc-50">
                  {tier.name}
                </h3>
                {tier.badge && (
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      tier.popular
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300"
                    }`}
                  >
                    {tier.badge}
                  </span>
                )}
              </div>

              <div>
                <div className="text-2xl font-bold font-mono text-slate-900 dark:text-zinc-50">
                  {tier.priceLabel}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                  예상 기간 {tier.duration} · {tier.target}
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
                {tier.description}
              </p>

              <ul className="space-y-1.5 pt-2 border-t border-slate-200/70 dark:border-zinc-800">
                {tier.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2 text-xs text-slate-700 dark:text-zinc-200"
                  >
                    <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() =>
                onStartInquiry({
                  projectType: tier.defaultProjectType,
                  budgetRange: tier.defaultBudgetRange,
                  selectedPlan: `${tier.name} (${tier.priceLabel})`,
                })
              }
              className={`w-full inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                tier.popular
                  ? "bg-blue-600 hover:bg-blue-700 text-white"
                  : "bg-slate-900 hover:bg-slate-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900"
              }`}
            >
              <span>이 플랜으로 문의하기</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Interactive Quote Estimator */}
      <section className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/50 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
              <Calculator className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                인터랙티브 예상 견적 계산기
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                필요한 범위와 기능을 선택하면 대략적인 예산과 일정을 실시간으로 산출합니다.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetEstimator}
            className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>초기화</span>
          </button>
        </div>

        {/* Step 1: Base Plan & Page Scope */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-700 dark:text-zinc-200">
              1. 기준 패키지 선택
            </div>
            <div className="grid grid-cols-3 gap-2">
              {PRICING_TIERS.map((tier) => {
                const active = selectedTierId === tier.id
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setSelectedTierId(tier.id)}
                    className={`rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                      active
                        ? "border-blue-600 bg-blue-600 text-white shadow-xs"
                        : "border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:border-blue-400"
                    }`}
                  >
                    <div className="text-xs font-bold">{tier.name}</div>
                    <div className={`text-[10px] font-mono ${active ? "text-blue-100" : "text-slate-400"}`}>
                      {tier.basePriceMan.toLocaleString()}만~
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-700 dark:text-zinc-200">
              2. 예상 페이지 규모
            </div>
            <div className="grid grid-cols-2 gap-2">
              {PAGE_SCOPES.map((scope) => {
                const active = pageScopeId === scope.id
                return (
                  <button
                    key={scope.id}
                    type="button"
                    onClick={() => setPageScopeId(scope.id)}
                    className={`rounded-xl border px-3 py-2 text-left transition-all cursor-pointer flex items-center justify-between ${
                      active
                        ? "border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-semibold"
                        : "border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 hover:border-blue-400"
                    }`}
                  >
                    <span className="text-xs">{scope.label}</span>
                    <span className="text-[10px] font-mono opacity-75">
                      {scope.extraPriceMan > 0 ? `+${scope.extraPriceMan}만` : "기본"}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Step 3: Optional Features */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-700 dark:text-zinc-200">
            3. 추가 기능 옵션 (복수 선택 가능)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {ESTIMATE_OPTIONS.map((opt) => {
              const checked = selectedOptionIds.includes(opt.id)
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggleOption(opt.id)}
                  className={`rounded-xl border p-3 text-left transition-all cursor-pointer space-y-1 ${
                    checked
                      ? "border-blue-600 bg-blue-50/70 dark:bg-blue-950/30"
                      : "border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-slate-300 dark:hover:border-zinc-700"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-zinc-100">
                      {opt.label}
                    </span>
                    <span
                      className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 border ${
                        checked
                          ? "bg-blue-600 border-blue-600 text-white"
                          : "border-slate-300 dark:border-zinc-600"
                      }`}
                    >
                      {checked && <Check className="w-2.5 h-2.5" />}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-snug">
                    {opt.description}
                  </p>
                  <div className="text-[10px] font-mono text-blue-600 dark:text-blue-400 font-semibold pt-0.5">
                    +{opt.priceMan}만원 · +{opt.weeks}주
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Result Summary Box */}
        <div className="rounded-xl border border-blue-200/80 dark:border-blue-900/50 bg-white dark:bg-zinc-950 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
              실시간 예상 견적 범위 (VAT 별도 기준)
            </div>
            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className="text-xl md:text-2xl font-bold font-mono text-blue-600 dark:text-blue-400">
                {estimate.minPrice.toLocaleString()}만원 ~ {estimate.maxPrice.toLocaleString()}만원
              </span>
              <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300">
                예상 기간 약 {estimate.minWeeks}–{estimate.maxWeeks}주
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyEstimate}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 px-3 py-2 text-xs font-medium text-slate-700 dark:text-zinc-200 transition-colors cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>견적 복사</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onStartInquiry({
                  projectType: selectedTier.defaultProjectType,
                  budgetRange: resolveBudgetRange(estimate.minPrice),
                  selectedPlan: `${selectedTier.name} · ${selectedScope.label} (${estimate.minPrice.toLocaleString()}~${estimate.maxPrice.toLocaleString()}만원)`,
                  referenceNote: buildSummaryText(),
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>이 조건으로 제작 문의</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
