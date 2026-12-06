"use client"

import { useState } from "react"
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Mail,
  MessageSquareText,
  Pencil,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react"
import type { SurveyStepNumber, UnifiedSurveyState } from "@/components/survey/types"

export interface FinalContactErrors {
  name?: string
  phone?: string
  email?: string
  privacyAgreed?: string
}

export interface SurveySummaryRow {
  label: string
  value: string
  editStep: SurveyStepNumber
}

interface StepFinalContactProps {
  state: UnifiedSurveyState
  fieldErrors: FinalContactErrors
  summaryRows: SurveySummaryRow[]
  onChangeField: <
    K extends "name" | "phone" | "email" | "additionalNote" | "privacyAgreed",
  >(
    key: K,
    value: UnifiedSurveyState[K],
  ) => void
  onEditStep: (step: SurveyStepNumber) => void
}

export function StepFinalContact({
  state,
  fieldErrors,
  summaryRows,
  onChangeField,
  onEditStep,
}: StepFinalContactProps) {
  const [summaryOpen, setSummaryOpen] = useState(true)

  return (
    <div className="space-y-5">
      {/* 1. 연락처 입력 */}
      <section className="space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* 성함 / 담당자명 */}
          <div className="space-y-1.5">
            <label
              htmlFor="survey-final-name"
              className="flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-zinc-200"
            >
              <span>성함 / 담당자명</span>
              <span className="text-rose-500">*</span>
            </label>
            <div className="relative flex items-center">
              <User className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3 pointer-events-none" />
              <input
                id="survey-final-name"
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

          {/* 연락처 (휴대폰 번호) */}
          <div className="space-y-1.5">
            <label
              htmlFor="survey-final-phone"
              className="flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-zinc-200"
            >
              <span>연락처 (휴대폰 번호)</span>
              <span className="text-rose-500">*</span>
            </label>
            <div className="relative flex items-center">
              <Phone className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3 pointer-events-none" />
              <input
                id="survey-final-phone"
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

          {/* 이메일 주소 */}
          <div className="space-y-1.5 sm:col-span-2">
            <label
              htmlFor="survey-final-email"
              className="flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-zinc-200"
            >
              <span>이메일 주소</span>
              <span className="text-rose-500">*</span>
              <span className="text-[11px] font-normal text-slate-400 dark:text-zinc-500 ml-1">
                (견적서 회신 및 1:1 상담방 접속용)
              </span>
            </label>
            <div className="relative flex items-center">
              <Mail className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3 pointer-events-none" />
              <input
                id="survey-final-email"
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

          {/* 추가 전달사항 (선택 사항) */}
          <div className="space-y-1.5 sm:col-span-2">
            <label
              htmlFor="survey-final-note"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-zinc-200"
            >
              <MessageSquareText className="w-3.5 h-3.5 text-slate-400" />
              <span>추가 전달사항</span>
              <span className="text-[10px] font-normal text-slate-400 dark:text-zinc-500">
                (선택 사항)
              </span>
            </label>
            <textarea
              id="survey-final-note"
              rows={2}
              maxLength={1000}
              value={state.additionalNote}
              onChange={(e) => onChangeField("additionalNote", e.target.value)}
              placeholder="궁금한 점이나 추가로 전달하고 싶은 내용이 있다면 자유롭게 적어주세요."
              className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900/80 px-3.5 py-2.5 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 leading-relaxed outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all resize-none"
            />
          </div>
        </div>

        {/* 개인정보 수집·이용 동의 */}
        <label
          htmlFor="survey-final-privacy"
          className={`flex items-start gap-2.5 rounded-xl border p-3.5 transition-colors cursor-pointer select-none ${
            fieldErrors.privacyAgreed
              ? "border-rose-300 bg-rose-50/60 dark:border-rose-900/70 dark:bg-rose-950/30"
              : state.privacyAgreed
                ? "border-blue-200 bg-blue-50/50 dark:border-blue-900/60 dark:bg-blue-950/20"
                : "border-slate-200/90 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-900/50 hover:border-slate-300 dark:hover:border-zinc-700"
          }`}
        >
          <input
            id="survey-final-privacy"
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
              입력하신 정보는 맞춤 견적서·기획안 전달 및 Messages 1:1 상담 진행 목적으로만
              안전하게 사용됩니다.
            </p>
            {fieldErrors.privacyAgreed && (
              <p className="text-[11px] text-rose-600 dark:text-rose-400 pt-0.5">
                {fieldErrors.privacyAgreed}
              </p>
            )}
          </div>
        </label>
      </section>

      {/* 2. 입력한 응답 한눈에 보기 (접이식) */}
      <section className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-slate-50/75 dark:bg-zinc-900/60 overflow-hidden">
        <button
          type="button"
          onClick={() => setSummaryOpen((prev) => !prev)}
          className="w-full px-4 py-3 flex items-center justify-between gap-2 bg-white/70 dark:bg-zinc-900/80 hover:bg-white dark:hover:bg-zinc-900 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span className="text-xs md:text-sm font-bold text-slate-900 dark:text-zinc-100">
              작성한 맞춤 설문 요약 ({summaryRows.length}개 항목)
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 dark:text-zinc-500">
            <span>{summaryOpen ? "접기" : "펼치기"}</span>
            {summaryOpen ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </span>
        </button>

        {summaryOpen && (
          <div className="divide-y divide-slate-200/70 dark:divide-zinc-800/80 border-t border-slate-200/80 dark:border-zinc-800 text-xs">
            {summaryRows.map((row) => (
              <div
                key={row.label}
                className="px-4 py-2.5 flex items-start justify-between gap-3"
              >
                <div className="min-w-0 flex-1 grid grid-cols-1 sm:grid-cols-[110px_1fr] gap-1 sm:gap-2">
                  <span className="text-[11px] font-medium text-slate-400 dark:text-zinc-500">
                    {row.label}
                  </span>
                  <span className="font-medium text-slate-800 dark:text-zinc-100 break-words leading-relaxed">
                    {row.value}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onEditStep(row.editStep)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer shrink-0"
                >
                  <Pencil className="w-3 h-3" />
                  <span>수정</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
