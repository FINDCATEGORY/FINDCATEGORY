"use client"

import {
  Building2,
  Calendar,
  CheckCircle2,
  FileText,
  Layers,
  Link2,
  Mail,
  Pencil,
  Phone,
  ShieldCheck,
  User,
  Wallet,
} from "lucide-react"
import {
  SERVICE_CATEGORIES,
  SURVEY_BUDGET_OPTIONS,
  SURVEY_TIMELINE_PRESETS,
} from "@/data/service-survey"
import type { ServiceSurveyState, SurveyStepNumber } from "@/components/survey/types"

export interface ContactFieldErrors {
  name?: string
  phone?: string
  email?: string
  privacyAgreed?: string
}

interface StepContactSummaryProps {
  state: ServiceSurveyState
  fieldErrors: ContactFieldErrors
  onChangeField: <
    K extends "name" | "company" | "phone" | "email" | "privacyAgreed",
  >(
    key: K,
    value: ServiceSurveyState[K],
  ) => void
  onEditStep: (targetStep: SurveyStepNumber) => void
}

export function StepContactSummary({
  state,
  fieldErrors,
  onChangeField,
  onEditStep,
}: StepContactSummaryProps) {
  const selectedCategoryGroups = SERVICE_CATEGORIES.filter((cat) =>
    state.selectedCategories.includes(cat.id),
  ).map((cat) => ({
    ...cat,
    pickedSubs: cat.subcategories.filter((sub) =>
      state.selectedSubcategories.includes(sub.id),
    ),
  }))

  const budgetLabel =
    SURVEY_BUDGET_OPTIONS.find((opt) => opt.id === state.budgetRange)?.label ?? "미선택"

  const timelineLabel =
    state.timelineMode === "date" && state.targetDate
      ? `목표 완료일 ${state.targetDate}`
      : (SURVEY_TIMELINE_PRESETS.find((opt) => opt.id === state.timelinePreset)?.label ??
        "일정 협의 가능")

  return (
    <div className="space-y-6">
      {/* ─── 1. 연락처 입력 섹션 ─── */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <User className="w-3.5 h-3.5" />
          </span>
          <h2 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
            담당자 연락처 정보
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* 이름 / 담당자명 */}
          <div className="space-y-1.5">
            <label
              htmlFor="survey-name"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-zinc-200"
            >
              <span>이름 / 담당자명</span>
              <span className="text-rose-500">*</span>
            </label>
            <div className="relative flex items-center">
              <User className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3 pointer-events-none" />
              <input
                id="survey-name"
                type="text"
                autoComplete="name"
                maxLength={60}
                value={state.name}
                onChange={(e) => onChangeField("name", e.target.value)}
                placeholder="홍길동"
                className={`w-full rounded-xl border bg-white dark:bg-zinc-900/80 pl-9 pr-3.5 py-2.5 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 outline-none focus:ring-2 transition-all ${
                  fieldErrors.name
                    ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                    : "border-slate-300 dark:border-zinc-700 focus:border-blue-500 focus:ring-blue-500/20"
                }`}
              />
            </div>
            {fieldErrors.name && (
              <p className="text-[11px] text-rose-600 dark:text-rose-400">{fieldErrors.name}</p>
            )}
          </div>

          {/* 업체명 / 브랜드명 */}
          <div className="space-y-1.5">
            <label
              htmlFor="survey-company"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-zinc-200"
            >
              <span>업체명 / 브랜드명</span>
              <span className="text-[10px] font-normal text-slate-400 dark:text-zinc-500">
                (선택)
              </span>
            </label>
            <div className="relative flex items-center">
              <Building2 className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3 pointer-events-none" />
              <input
                id="survey-company"
                type="text"
                autoComplete="organization"
                maxLength={80}
                value={state.company}
                onChange={(e) => onChangeField("company", e.target.value)}
                placeholder="개인 또는 브랜드/회사명"
                className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900/80 pl-9 pr-3.5 py-2.5 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
              />
            </div>
          </div>

          {/* 연락처 */}
          <div className="space-y-1.5">
            <label
              htmlFor="survey-phone"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-zinc-200"
            >
              <span>연락처</span>
              <span className="text-rose-500">*</span>
            </label>
            <div className="relative flex items-center">
              <Phone className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3 pointer-events-none" />
              <input
                id="survey-phone"
                type="tel"
                autoComplete="tel"
                maxLength={30}
                value={state.phone}
                onChange={(e) => onChangeField("phone", e.target.value)}
                placeholder="010-0000-0000"
                className={`w-full rounded-xl border bg-white dark:bg-zinc-900/80 pl-9 pr-3.5 py-2.5 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 outline-none focus:ring-2 transition-all ${
                  fieldErrors.phone
                    ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                    : "border-slate-300 dark:border-zinc-700 focus:border-blue-500 focus:ring-blue-500/20"
                }`}
              />
            </div>
            {fieldErrors.phone && (
              <p className="text-[11px] text-rose-600 dark:text-rose-400">{fieldErrors.phone}</p>
            )}
          </div>

          {/* 이메일 */}
          <div className="space-y-1.5">
            <label
              htmlFor="survey-email"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-zinc-200"
            >
              <span>이메일</span>
              <span className="text-rose-500">*</span>
            </label>
            <div className="relative flex items-center">
              <Mail className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3 pointer-events-none" />
              <input
                id="survey-email"
                type="email"
                autoComplete="email"
                value={state.email}
                onChange={(e) => onChangeField("email", e.target.value)}
                placeholder="hello@company.com"
                className={`w-full rounded-xl border bg-white dark:bg-zinc-900/80 pl-9 pr-3.5 py-2.5 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 outline-none focus:ring-2 transition-all ${
                  fieldErrors.email
                    ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                    : "border-slate-300 dark:border-zinc-700 focus:border-blue-500 focus:ring-blue-500/20"
                }`}
              />
            </div>
            {fieldErrors.email && (
              <p className="text-[11px] text-rose-600 dark:text-rose-400">{fieldErrors.email}</p>
            )}
          </div>
        </div>

        {/* 개인정보 수집 및 이용 동의 */}
        <label
          htmlFor="survey-privacy"
          className={`flex items-start gap-2.5 rounded-xl border p-3.5 transition-colors cursor-pointer select-none ${
            fieldErrors.privacyAgreed
              ? "border-rose-300 bg-rose-50/60 dark:border-rose-900/70 dark:bg-rose-950/30"
              : state.privacyAgreed
                ? "border-blue-200 bg-blue-50/50 dark:border-blue-900/60 dark:bg-blue-950/20"
                : "border-slate-200/90 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-900/50 hover:border-slate-300 dark:hover:border-zinc-700"
          }`}
        >
          <input
            id="survey-privacy"
            type="checkbox"
            checked={state.privacyAgreed}
            onChange={(e) => onChangeField("privacyAgreed", e.target.checked)}
            className="mt-0.5 w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer shrink-0"
          />
          <div className="space-y-0.5 text-xs">
            <div className="font-semibold text-slate-800 dark:text-zinc-100 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>개인정보 수집 및 이용에 동의합니다 (필수)</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-relaxed">
              입력하신 이름·업체명·연락처·이메일은 제작 견적 안내 및 Messages 1:1 상담 진행
              목적으로만 안전하게 사용됩니다.
            </p>
            {fieldErrors.privacyAgreed && (
              <p className="text-[11px] text-rose-600 dark:text-rose-400 pt-0.5">
                {fieldErrors.privacyAgreed}
              </p>
            )}
          </div>
        </label>
      </section>

      {/* ─── 2. 최종 선택 항목 요약 카드 ─── */}
      <section className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-slate-50/75 dark:bg-zinc-900/60 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200/80 dark:border-zinc-800 flex items-center justify-between gap-2 bg-white/60 dark:bg-zinc-900/80">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <h2 className="text-xs md:text-sm font-bold text-slate-900 dark:text-zinc-100">
              선택한 의뢰 내용 한눈에 보기
            </h2>
          </div>
          <span className="text-[11px] text-slate-400 dark:text-zinc-500">
            항목별 수정 가능
          </span>
        </div>

        <div className="divide-y divide-slate-200/70 dark:divide-zinc-800/80 text-xs">
          {/* 요약 1: 선택 서비스 및 세부 분야 */}
          <div className="p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-zinc-200">
                <Layers className="w-3.5 h-3.5 text-blue-500" />
                선택 서비스 ({state.selectedSubcategories.length}개 세부 분야)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onEditStep(1)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  <Pencil className="w-3 h-3" />
                  <span>대분류</span>
                </button>
                <span className="text-slate-300 dark:text-zinc-700">·</span>
                <button
                  type="button"
                  onClick={() => onEditStep(2)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  <Pencil className="w-3 h-3" />
                  <span>세부 분야</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {selectedCategoryGroups.map((group) => (
                <div
                  key={group.id}
                  className="rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950/70 p-3 space-y-1.5"
                >
                  <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-zinc-100">
                    <span className={`w-2 h-2 rounded-full ${group.dotColor}`} />
                    <span>{group.title}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {group.pickedSubs.map((sub) => (
                      <span
                        key={sub.id}
                        className="inline-flex items-center px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/70 dark:border-blue-800/60 font-medium text-[11px]"
                      >
                        {sub.title}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 요약 2: 예산 및 희망 일정 */}
          <div className="p-4 flex items-start justify-between gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 min-w-0">
              <div className="space-y-0.5">
                <div className="inline-flex items-center gap-1 text-[11px] text-slate-400 dark:text-zinc-500">
                  <Wallet className="w-3 h-3" />
                  <span>희망 예산</span>
                </div>
                <div className="font-semibold text-slate-800 dark:text-zinc-100">
                  {budgetLabel}
                </div>
              </div>
              <div className="space-y-0.5">
                <div className="inline-flex items-center gap-1 text-[11px] text-slate-400 dark:text-zinc-500">
                  <Calendar className="w-3 h-3" />
                  <span>희망 완료 일정</span>
                </div>
                <div className="font-semibold text-slate-800 dark:text-zinc-100">
                  {timelineLabel}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onEditStep(3)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer shrink-0"
            >
              <Pencil className="w-3 h-3" />
              <span>수정</span>
            </button>
          </div>

          {/* 요약 3: 상세 요청사항 및 참고 링크 */}
          <div className="p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-zinc-200">
                <FileText className="w-3.5 h-3.5 text-blue-500" />
                상세 요청사항 및 레퍼런스
              </span>
              <button
                type="button"
                onClick={() => onEditStep(4)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer shrink-0"
              >
                <Pencil className="w-3 h-3" />
                <span>수정</span>
              </button>
            </div>

            <p className="text-slate-600 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap break-words bg-white dark:bg-zinc-950/70 rounded-xl border border-slate-200/80 dark:border-zinc-800 p-3 max-h-36 overflow-y-auto">
              {state.details.trim()}
            </p>

            {state.referenceUrl.trim() && (
              <div className="inline-flex items-center gap-1.5 text-[11px] text-blue-600 dark:text-blue-400 break-all">
                <Link2 className="w-3.5 h-3.5 shrink-0" />
                <span>{state.referenceUrl.trim()}</span>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
