"use client"

import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Mail,
  Clock,
  Send,
  CheckCircle2,
  Loader2,
  AlertCircle,
  ShieldCheck,
  History,
  X,
  Copy,
} from "lucide-react"
import { STUDIO_CONFIG } from "@/data/studio"
import { showNotification } from "@/components/NotificationBanner"
import {
  BUDGET_RANGE_LABELS,
  BUDGET_RANGES,
  PROJECT_TYPE_LABELS,
  PROJECT_TYPES,
  TIMELINE_LABELS,
  TIMELINE_OPTIONS,
  inquirySchema,
  type InquiryFormValues,
  type InquiryRecord,
} from "@/lib/validations/inquiry"
import {
  getLocalInquiryReceipts,
  saveLocalInquiryReceipt,
} from "@/lib/inquiry-history"
import type { InquiryPrefillDraft } from "./types"

interface StudioContactViewProps {
  prefillDraft?: InquiryPrefillDraft | null
}

export function StudioContactView({ prefillDraft }: StudioContactViewProps) {
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submittedRecord, setSubmittedRecord] = useState<InquiryRecord | null>(null)
  const [showPrivacyDetail, setShowPrivacyDetail] = useState(false)
  const [showReceipts, setShowReceipts] = useState(false)
  const [receipts, setReceipts] = useState<InquiryRecord[]>([])
  const [dismissedPlanBanner, setDismissedPlanBanner] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InquiryFormValues>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      name: "",
      company: "",
      email: "",
      phone: "",
      projectType: prefillDraft?.projectType || "brand",
      budgetRange: prefillDraft?.budgetRange || "300-700",
      timeline: "flexible",
      selectedPlan: prefillDraft?.selectedPlan || "",
      referenceUrl: "",
      message: "",
      privacyAgreed: false,
      website: "",
    },
  })

  const messageValue = watch("message") || ""
  const selectedPlanValue = watch("selectedPlan") || ""

  useEffect(() => {
    setReceipts(getLocalInquiryReceipts())
  }, [])

  useEffect(() => {
    if (!prefillDraft) return
    setDismissedPlanBanner(false)
    setSubmittedRecord(null)
    if (prefillDraft.projectType) {
      setValue("projectType", prefillDraft.projectType)
    }
    if (prefillDraft.budgetRange) {
      setValue("budgetRange", prefillDraft.budgetRange)
    }
    if (prefillDraft.selectedPlan) {
      setValue("selectedPlan", prefillDraft.selectedPlan)
    }
    if (prefillDraft.referenceNote) {
      setValue("message", `${prefillDraft.referenceNote}\n\n`, { shouldDirty: true })
    }
  }, [prefillDraft, setValue])

  const onSubmit = async (values: InquiryFormValues) => {
    setSubmitError(null)
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok || !data?.ok) {
        setSubmitError(
          data?.error || "문의 접수 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.",
        )
        return
      }

      const record: InquiryRecord = data.record || {
        id: data.inquiryId,
        createdAt: data.createdAt || new Date().toISOString(),
        name: values.name,
        company: values.company || undefined,
        email: values.email,
        phone: values.phone || undefined,
        projectType: values.projectType,
        budgetRange: values.budgetRange,
        timeline: values.timeline,
        selectedPlan: values.selectedPlan || undefined,
        referenceUrl: values.referenceUrl || undefined,
        message: values.message,
      }

      const updatedReceipts = saveLocalInquiryReceipt(record)
      setReceipts(updatedReceipts)
      setSubmittedRecord(record)

      showNotification({
        app: STUDIO_CONFIG.brandName,
        title: `제작 문의 접수 완료 (${record.id})`,
        message: `${record.name}님의 문의가 정상 접수되었습니다. ${STUDIO_CONFIG.responseSla} 안내드리겠습니다.`,
        iconType: "finder",
      })
    } catch {
      setSubmitError("네트워크 연결을 확인한 뒤 다시 시도해 주세요.")
    }
  }

  const handleCopyInquiryId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id)
      showNotification({
        app: STUDIO_CONFIG.brandName,
        title: "접수번호 복사 완료",
        message: `접수번호 ${id}가 클립보드에 복사되었습니다.`,
        iconType: "finder",
      })
    } catch {}
  }

  const handleStartNew = () => {
    setSubmittedRecord(null)
    setSubmitError(null)
    reset({
      name: "",
      company: "",
      email: "",
      phone: "",
      projectType: "brand",
      budgetRange: "300-700",
      timeline: "flexible",
      selectedPlan: "",
      referenceUrl: "",
      message: "",
      privacyAgreed: false,
      website: "",
    })
  }

  return (
    <div className="p-5 md:p-7 space-y-5 max-w-3xl">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">제작 문의</h2>
          <p className="text-xs md:text-sm text-slate-500 dark:text-zinc-400">
            프로젝트 개요를 남겨주시면 검토 후 맞춤 제안과 예상 일정을 회신해 드립니다.
          </p>
        </div>

        <div className="flex flex-col gap-1 text-[11px] text-slate-500 dark:text-zinc-400 bg-slate-50 dark:bg-zinc-900/70 border border-slate-200/80 dark:border-zinc-800 rounded-xl px-3.5 py-2.5">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-zinc-200">
            <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            {STUDIO_CONFIG.responseSla}
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono">
            <Mail className="w-3.5 h-3.5 text-slate-400" />
            {STUDIO_CONFIG.email}
          </span>
        </div>
      </div>

      {/* Submitted Receipt View */}
      {submittedRecord ? (
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/60 dark:bg-emerald-950/20 p-6 space-y-5">
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="w-11 h-11 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100">
              제작 문의가 정상적으로 접수되었습니다
            </h3>
            <p className="text-xs text-slate-600 dark:text-zinc-300">
              {STUDIO_CONFIG.responseSla} 기준으로 <strong>{submittedRecord.email}</strong> 주소로
              상세 안내를 보내드리겠습니다.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-zinc-800">
              <span className="text-slate-500 dark:text-zinc-400">접수번호</span>
              <button
                type="button"
                onClick={() => handleCopyInquiryId(submittedRecord.id)}
                className="inline-flex items-center gap-1 font-mono font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                <span>{submittedRecord.id}</span>
                <Copy className="w-3 h-3" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <div className="flex justify-between sm:block">
                <span className="text-slate-400 dark:text-zinc-500 block text-[11px]">담당자</span>
                <span className="font-medium text-slate-800 dark:text-zinc-100">
                  {submittedRecord.name}
                  {submittedRecord.company ? ` (${submittedRecord.company})` : ""}
                </span>
              </div>
              <div className="flex justify-between sm:block">
                <span className="text-slate-400 dark:text-zinc-500 block text-[11px]">유형 / 예산</span>
                <span className="font-medium text-slate-800 dark:text-zinc-100">
                  {PROJECT_TYPE_LABELS[submittedRecord.projectType]} ·{" "}
                  {BUDGET_RANGE_LABELS[submittedRecord.budgetRange]}
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleStartNew}
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 text-xs font-medium text-slate-700 dark:text-zinc-200 transition-colors cursor-pointer"
            >
              새 프로젝트 문의 작성하기
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 space-y-4"
        >
          {/* Hidden Honeypot Anti-Spam Input */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
            {...register("website")}
          />

          {/* Selected Plan Banner */}
          {selectedPlanValue && !dismissedPlanBanner && (
            <div className="rounded-xl bg-blue-50/80 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-900/50 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs text-blue-800 dark:text-blue-200">
              <div className="truncate">
                선택된 견적 기준: <strong>{selectedPlanValue}</strong>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDismissedPlanBanner(true)
                  setValue("selectedPlan", "")
                }}
                className="p-0.5 rounded hover:bg-blue-200/50 dark:hover:bg-blue-900/50 shrink-0 cursor-pointer"
                title="선택 플랜 해제"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Server Error Alert */}
          {submitError && (
            <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/80 dark:bg-rose-950/30 px-3.5 py-2.5 flex items-center gap-2 text-xs text-rose-700 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          {/* Row 1: Name & Company */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label
                htmlFor="inquiry-name"
                className="text-xs font-medium text-slate-700 dark:text-zinc-200 block"
              >
                담당자명 <span className="text-rose-500">*</span>
              </label>
              <input
                id="inquiry-name"
                type="text"
                placeholder="홍길동"
                {...register("name")}
                className={`w-full rounded-lg border bg-slate-50/60 dark:bg-zinc-950 px-3 py-2 text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500 ${
                  errors.name ? "border-rose-400" : "border-slate-200 dark:border-zinc-700"
                }`}
              />
              {errors.name && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label
                htmlFor="inquiry-company"
                className="text-xs font-medium text-slate-700 dark:text-zinc-200 block"
              >
                회사 / 브랜드명
              </label>
              <input
                id="inquiry-company"
                type="text"
                placeholder="(주)스튜디오"
                {...register("company")}
                className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50/60 dark:bg-zinc-950 px-3 py-2 text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Row 2: Email & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label
                htmlFor="inquiry-email"
                className="text-xs font-medium text-slate-700 dark:text-zinc-200 block"
              >
                이메일 <span className="text-rose-500">*</span>
              </label>
              <input
                id="inquiry-email"
                type="email"
                placeholder="name@company.com"
                {...register("email")}
                className={`w-full rounded-lg border bg-slate-50/60 dark:bg-zinc-950 px-3 py-2 text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500 ${
                  errors.email ? "border-rose-400" : "border-slate-200 dark:border-zinc-700"
                }`}
              />
              {errors.email && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label
                htmlFor="inquiry-phone"
                className="text-xs font-medium text-slate-700 dark:text-zinc-200 block"
              >
                연락처 (선택)
              </label>
              <input
                id="inquiry-phone"
                type="tel"
                placeholder="010-0000-0000"
                {...register("phone")}
                className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50/60 dark:bg-zinc-950 px-3 py-2 text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Row 3: Type, Budget, Timeline */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="space-y-1">
              <label
                htmlFor="inquiry-type"
                className="text-xs font-medium text-slate-700 dark:text-zinc-200 block"
              >
                프로젝트 유형
              </label>
              <select
                id="inquiry-type"
                {...register("projectType")}
                className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50/60 dark:bg-zinc-950 px-3 py-2 text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500"
              >
                {PROJECT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {PROJECT_TYPE_LABELS[type]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="inquiry-budget"
                className="text-xs font-medium text-slate-700 dark:text-zinc-200 block"
              >
                예상 예산 범위
              </label>
              <select
                id="inquiry-budget"
                {...register("budgetRange")}
                className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50/60 dark:bg-zinc-950 px-3 py-2 text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500"
              >
                {BUDGET_RANGES.map((range) => (
                  <option key={range} value={range}>
                    {BUDGET_RANGE_LABELS[range]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="inquiry-timeline"
                className="text-xs font-medium text-slate-700 dark:text-zinc-200 block"
              >
                희망 오픈 일정
              </label>
              <select
                id="inquiry-timeline"
                {...register("timeline")}
                className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50/60 dark:bg-zinc-950 px-3 py-2 text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500"
              >
                {TIMELINE_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {TIMELINE_LABELS[t]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 4: Reference URL */}
          <div className="space-y-1">
            <label
              htmlFor="inquiry-ref-url"
              className="text-xs font-medium text-slate-700 dark:text-zinc-200 block"
            >
              참고 사이트 또는 현재 운영 중인 URL (선택)
            </label>
            <input
              id="inquiry-ref-url"
              type="text"
              placeholder="https://example.com"
              {...register("referenceUrl")}
              className={`w-full rounded-lg border bg-slate-50/60 dark:bg-zinc-950 px-3 py-2 text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500 ${
                errors.referenceUrl ? "border-rose-400" : "border-slate-200 dark:border-zinc-700"
              }`}
            />
            {errors.referenceUrl && (
              <p className="text-[11px] text-rose-600 dark:text-rose-400">
                {errors.referenceUrl.message}
              </p>
            )}
          </div>

          {/* Row 5: Message */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label
                htmlFor="inquiry-message"
                className="text-xs font-medium text-slate-700 dark:text-zinc-200"
              >
                프로젝트 상세 설명 <span className="text-rose-500">*</span>
              </label>
              <span className="text-[10px] font-mono text-slate-400 dark:text-zinc-500">
                {messageValue.length} / 3,000
              </span>
            </div>
            <textarea
              id="inquiry-message"
              rows={5}
              placeholder="제작 목적, 원하시는 분위기나 꼭 필요한 기능, 희망 일정 등을 자유롭게 작성해 주세요. (최소 10자)"
              {...register("message")}
              className={`w-full rounded-lg border bg-slate-50/60 dark:bg-zinc-950 px-3 py-2 text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500 resize-none ${
                errors.message ? "border-rose-400" : "border-slate-200 dark:border-zinc-700"
              }`}
            />
            {errors.message && (
              <p className="text-[11px] text-rose-600 dark:text-rose-400">{errors.message.message}</p>
            )}
          </div>

          {/* Row 6: Privacy Consent */}
          <div className="space-y-1.5 pt-1">
            <div className="flex items-start justify-between gap-2">
              <label className="inline-flex items-start gap-2 text-xs text-slate-600 dark:text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  {...register("privacyAgreed")}
                  className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <span>
                  [필수] 프로젝트 상담 및 견적 회신을 위한 개인정보(성함, 이메일, 연락처) 수집·이용에
                  동의합니다.
                </span>
              </label>
              <button
                type="button"
                onClick={() => setShowPrivacyDetail((prev) => !prev)}
                className="text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300 underline shrink-0 cursor-pointer"
              >
                {showPrivacyDetail ? "닫기" : "내용 보기"}
              </button>
            </div>

            {showPrivacyDetail && (
              <div className="rounded-lg bg-slate-50 dark:bg-zinc-950 border border-slate-200/80 dark:border-zinc-800 p-3 text-[11px] text-slate-500 dark:text-zinc-400 leading-relaxed">
                수집 항목: 담당자명, 회사/브랜드명, 이메일, 연락처, 프로젝트 문의 내용 · 이용 목적:
                웹사이트 제작 상담 및 견적 회신 · 보유 기간: 상담 완료 후 1년 (요청 시 즉시 파기)
              </div>
            )}

            {errors.privacyAgreed && (
              <p className="text-[11px] text-rose-600 dark:text-rose-400">
                {errors.privacyAgreed.message}
              </p>
            )}
          </div>

          {/* Submit Footer */}
          <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400 dark:text-zinc-500">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              문의 내용은 상담 목적 외 절대 외부 공유되지 않습니다.
            </span>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-4 py-2 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>접수 중...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>프로젝트 문의 보내기</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Local Recent Receipts Accordion */}
      {receipts.length > 0 && (
        <div className="rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/40 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowReceipts((prev) => !prev)}
            className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-medium text-slate-600 dark:text-zinc-300 hover:bg-slate-100/70 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5">
              <History className="w-3.5 h-3.5 text-slate-400" />
              <span>이 브라우저에서 접수한 최근 문의 ({receipts.length}건)</span>
            </span>
            <span className="text-[11px] text-slate-400">{showReceipts ? "접기" : "보기"}</span>
          </button>

          {showReceipts && (
            <div className="divide-y divide-slate-200/70 dark:divide-zinc-800 border-t border-slate-200/70 dark:border-zinc-800">
              {receipts.map((item) => (
                <div
                  key={item.id}
                  className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs bg-white/70 dark:bg-zinc-950/40"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                        {item.id}
                      </span>
                      <span className="text-slate-700 dark:text-zinc-200 font-medium">
                        {PROJECT_TYPE_LABELS[item.projectType]}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {BUDGET_RANGE_LABELS[item.budgetRange]}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate max-w-md">
                      {item.message}
                    </p>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 shrink-0">
                    {new Date(item.createdAt).toLocaleDateString("ko-KR")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
