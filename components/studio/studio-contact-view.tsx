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
  MessageSquare,
  ArrowLeft,
  ArrowRight,
  Check,
  Pencil,
  CornerDownLeft,
} from "lucide-react"
import { STUDIO_CONFIG, STUDIO_SERVICES } from "@/data/studio"
import { showNotification } from "@/components/NotificationBanner"
import {
  BUDGET_RANGE_LABELS,
  BUDGET_RANGES,
  TIMELINE_LABELS,
  TIMELINE_OPTIONS,
  getProjectTypeLabel,
  inquirySchema,
  type InquiryBudgetRange,
  type InquiryFormValues,
  type InquiryProjectType,
  type InquiryRecord,
  type InquiryTimeline,
} from "@/lib/validations/inquiry"
import {
  getLocalInquiryReceipts,
  saveLocalInquiryReceipt,
} from "@/lib/inquiry-history"
import { saveClientChatSession } from "@/lib/client-chat-sessions"
import {
  BUDGET_DESCRIPTIONS,
  CONTACT_WIZARD_STEPS,
  TIMELINE_DESCRIPTIONS,
  type ContactWizardStepId,
} from "./contact-wizard-steps"
import type { InquiryPrefillDraft } from "./types"

interface StudioContactViewProps {
  prefillDraft?: InquiryPrefillDraft | null
  onOpenChatThread?: (threadId: string) => void
}

const TOTAL_STEPS = CONTACT_WIZARD_STEPS.length

export function StudioContactView({ prefillDraft, onOpenChatThread }: StudioContactViewProps) {
  const [stepIndex, setStepIndex] = useState(0)
  const [returnToReview, setReturnToReview] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submittedRecord, setSubmittedRecord] = useState<InquiryRecord | null>(null)
  const [createdThreadId, setCreatedThreadId] = useState<string | null>(null)
  const [showPrivacyDetail, setShowPrivacyDetail] = useState(false)
  const [showReceipts, setShowReceipts] = useState(false)
  const [receipts, setReceipts] = useState<InquiryRecord[]>([])
  const [dismissedPlanBanner, setDismissedPlanBanner] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InquiryFormValues>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      name: "",
      company: "",
      email: "",
      phone: "",
      projectType: prefillDraft?.projectType || "ai-web",
      budgetRange: prefillDraft?.budgetRange || "300-700",
      timeline: "flexible",
      selectedPlan: prefillDraft?.selectedPlan || "",
      referenceUrl: "",
      message: "",
      privacyAgreed: false,
      website: "",
    },
  })

  const values = watch()
  const currentStep = CONTACT_WIZARD_STEPS[stepIndex]
  const progressPercent = Math.round(((stepIndex + 1) / TOTAL_STEPS) * 100)

  useEffect(() => {
    setReceipts(getLocalInquiryReceipts())
  }, [])

  useEffect(() => {
    if (!prefillDraft) return
    setDismissedPlanBanner(false)
    setSubmittedRecord(null)
    setReturnToReview(false)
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
    setStepIndex(0)
  }, [prefillDraft, setValue])

  const goNext = async () => {
    if (currentStep.fieldName) {
      const valid = await trigger(currentStep.fieldName)
      if (!valid) return
    }
    if (returnToReview) {
      setReturnToReview(false)
      setStepIndex(TOTAL_STEPS - 1)
      return
    }
    setStepIndex((prev) => Math.min(TOTAL_STEPS - 1, prev + 1))
  }

  const goBack = () => {
    if (returnToReview) {
      setReturnToReview(false)
      setStepIndex(TOTAL_STEPS - 1)
      return
    }
    setStepIndex((prev) => Math.max(0, prev - 1))
  }

  const handleSkip = () => {
    if (!currentStep.optional) return
    if (currentStep.fieldName) {
      setValue(currentStep.fieldName, "" as never)
    }
    if (returnToReview) {
      setReturnToReview(false)
      setStepIndex(TOTAL_STEPS - 1)
      return
    }
    setStepIndex((prev) => Math.min(TOTAL_STEPS - 1, prev + 1))
  }

  const jumpToEdit = (stepId: ContactWizardStepId) => {
    const idx = CONTACT_WIZARD_STEPS.findIndex((s) => s.id === stepId)
    if (idx >= 0) {
      setReturnToReview(true)
      setStepIndex(idx)
    }
  }

  const handleSelectProjectType = (type: InquiryProjectType) => {
    setValue("projectType", type, { shouldValidate: true })
  }

  const handleSelectBudget = (budget: InquiryBudgetRange) => {
    setValue("budgetRange", budget, { shouldValidate: true })
  }

  const handleSelectTimeline = (timeline: InquiryTimeline) => {
    setValue("timeline", timeline, { shouldValidate: true })
  }

  const handleSingleLineKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault()
      void goNext()
    }
  }

  const onSubmit = async (formData: InquiryFormValues) => {
    setSubmitError(null)
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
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
        name: formData.name,
        company: formData.company || undefined,
        email: formData.email,
        phone: formData.phone || undefined,
        projectType: formData.projectType,
        budgetRange: formData.budgetRange,
        timeline: formData.timeline,
        selectedPlan: formData.selectedPlan || undefined,
        referenceUrl: formData.referenceUrl || undefined,
        message: formData.message,
      }

      const updatedReceipts = saveLocalInquiryReceipt(record)
      setReceipts(updatedReceipts)
      setSubmittedRecord(record)

      if (data.threadId && data.accessToken) {
        saveClientChatSession({
          threadId: data.threadId,
          inquiryId: record.id,
          accessToken: data.accessToken,
          clientName: record.name,
          clientEmail: record.email,
          clientCompany: record.company,
          createdAt: record.createdAt,
        })
        setCreatedThreadId(data.threadId)
      } else {
        setCreatedThreadId(null)
      }

      showNotification({
        app: STUDIO_CONFIG.brandName,
        title: `제작 문의 접수 완료 (${record.id})`,
        message: "전용 1:1 상담방이 개설되었습니다. Messages에서 바로 대화를 이어가실 수 있습니다.",
        iconType: "messages",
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
    setCreatedThreadId(null)
    setSubmitError(null)
    setReturnToReview(false)
    setStepIndex(0)
    reset({
      name: "",
      company: "",
      email: "",
      phone: "",
      projectType: "ai-web",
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
    <div className="min-h-full flex flex-col justify-between p-5 md:p-7 max-w-2xl mx-auto space-y-6">
      {/* ───────────────── SUBMITTED RECEIPT VIEW ───────────────── */}
      {submittedRecord ? (
        <div className="my-auto rounded-2xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/60 dark:bg-emerald-950/20 p-6 md:p-7 space-y-5 animate-in fade-in duration-200">
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-zinc-100">
              제작 문의가 정상적으로 접수되었습니다
            </h3>
            <p className="text-xs text-slate-600 dark:text-zinc-300">
              {STUDIO_CONFIG.responseSla} 기준으로 <strong>{submittedRecord.email}</strong> 주소로
              안내드리며, 전용 1:1 상담방에서도 바로 대화하실 수 있습니다.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 p-4 space-y-2.5 text-xs">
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-0.5">
              <div>
                <span className="text-slate-400 dark:text-zinc-500 block text-[11px]">담당자</span>
                <span className="font-medium text-slate-800 dark:text-zinc-100">
                  {submittedRecord.name}
                  {submittedRecord.company ? ` (${submittedRecord.company})` : ""}
                </span>
              </div>
              <div>
                <span className="text-slate-400 dark:text-zinc-500 block text-[11px]">
                  서비스 · 예산
                </span>
                <span className="font-medium text-slate-800 dark:text-zinc-100">
                  {getProjectTypeLabel(submittedRecord.projectType)} ·{" "}
                  {BUDGET_RANGE_LABELS[submittedRecord.budgetRange]}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {createdThreadId && onOpenChatThread && (
              <button
                type="button"
                onClick={() => onOpenChatThread(createdThreadId)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Messages에서 1:1 상담 이어가기</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleStartNew}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 text-xs font-medium text-slate-700 dark:text-zinc-200 transition-colors cursor-pointer"
            >
              새 프로젝트 문의 작성하기
            </button>
          </div>
        </div>
      ) : (
        /* ───────────────── 10-STEP 1-ITEM-PER-SCREEN WIZARD ───────────────── */
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex-1 flex flex-col space-y-5">
          {/* Hidden Honeypot Anti-Spam Input */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
            {...register("website")}
          />

          {/* Top Progress Header */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                  STEP {String(currentStep.stepNumber).padStart(2, "0")} / {TOTAL_STEPS}
                </span>
                <span className="text-slate-400 dark:text-zinc-500">·</span>
                <span className="font-medium text-slate-600 dark:text-zinc-300">
                  {currentStep.label}
                </span>
                {currentStep.optional && (
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400">
                    선택
                  </span>
                )}
              </div>

              <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-400 dark:text-zinc-500">
                <Clock className="w-3 h-3 text-blue-500" />
                <span>{STUDIO_CONFIG.responseSla}</span>
              </div>
            </div>

            {/* Slim Progress Bar */}
            <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Prefilled Plan Banner (if coming from Pricing Estimator) */}
          {values.selectedPlan && !dismissedPlanBanner && (
            <div className="rounded-xl bg-blue-50/80 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-900/50 px-3.5 py-2 flex items-center justify-between gap-2 text-xs text-blue-800 dark:text-blue-200">
              <div className="truncate">
                선택된 견적 기준: <strong>{values.selectedPlan}</strong>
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

          {/* Active Single-Question Step Card */}
          <div
            key={currentStep.id}
            className="flex-1 flex flex-col justify-center py-2 space-y-5 animate-in fade-in slide-in-from-right-3 duration-200"
          >
            {/* Question Copy */}
            <div className="space-y-1.5">
              <h2 className="text-lg md:text-xl font-bold tracking-tight text-slate-900 dark:text-zinc-50 leading-snug">
                {currentStep.question}
              </h2>
              <p className="text-xs md:text-sm text-slate-500 dark:text-zinc-400">
                {currentStep.description}
              </p>
            </div>

            {/* ── STEP 1: 서비스 선택 (4종) ── */}
            {currentStep.id === "projectType" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {STUDIO_SERVICES.map((service) => {
                  const selected = values.projectType === service.projectType
                  return (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => handleSelectProjectType(service.projectType)}
                      className={`group text-left rounded-2xl border p-4 transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                        selected
                          ? "border-blue-600 bg-blue-50/70 dark:bg-blue-950/30 shadow-xs"
                          : "border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 hover:border-blue-400 dark:hover:border-blue-500/70"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-full ${service.dotColor}`} />
                          <span className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                            {service.title}
                          </span>
                        </div>
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center border transition-colors ${
                            selected
                              ? "bg-blue-600 border-blue-600 text-white"
                              : "border-slate-300 dark:border-zinc-700 group-hover:border-blue-400"
                          }`}
                        >
                          {selected && <Check className="w-3 h-3" />}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-zinc-400">
                        {service.description}
                      </p>
                    </button>
                  )
                })}
              </div>
            )}

            {/* ── STEP 2: 예상 예산 범위 ── */}
            {currentStep.id === "budgetRange" && (
              <div className="space-y-2.5">
                {BUDGET_RANGES.map((range) => {
                  const selected = values.budgetRange === range
                  return (
                    <button
                      key={range}
                      type="button"
                      onClick={() => handleSelectBudget(range)}
                      className={`w-full text-left rounded-xl border px-4 py-3.5 transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        selected
                          ? "border-blue-600 bg-blue-50/70 dark:bg-blue-950/30 shadow-xs"
                          : "border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 hover:border-blue-400"
                      }`}
                    >
                      <div>
                        <div className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                          {BUDGET_RANGE_LABELS[range]}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                          {BUDGET_DESCRIPTIONS[range]}
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 ${
                          selected
                            ? "bg-blue-600 border-blue-600 text-white"
                            : "border-slate-300 dark:border-zinc-700"
                        }`}
                      >
                        {selected && <Check className="w-3 h-3" />}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}

            {/* ── STEP 3: 희망 오픈 일정 ── */}
            {currentStep.id === "timeline" && (
              <div className="space-y-2.5">
                {TIMELINE_OPTIONS.map((opt) => {
                  const selected = values.timeline === opt
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleSelectTimeline(opt)}
                      className={`w-full text-left rounded-xl border px-4 py-3.5 transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        selected
                          ? "border-blue-600 bg-blue-50/70 dark:bg-blue-950/30 shadow-xs"
                          : "border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 hover:border-blue-400"
                      }`}
                    >
                      <div>
                        <div className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                          {TIMELINE_LABELS[opt]}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                          {TIMELINE_DESCRIPTIONS[opt]}
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 ${
                          selected
                            ? "bg-blue-600 border-blue-600 text-white"
                            : "border-slate-300 dark:border-zinc-700"
                        }`}
                      >
                        {selected && <Check className="w-3 h-3" />}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}

            {/* ── STEP 4: 프로젝트 상세 설명 ── */}
            {currentStep.id === "message" && (
              <div className="space-y-2">
                <textarea
                  autoFocus
                  rows={6}
                  placeholder="예: 신규 브랜드 런칭을 위한 AI 웹페이지 제작을 의뢰하고 싶습니다. 미니멀한 분위기로 포트폴리오와 문의 기능이 꼭 들어갔으면 합니다. (최소 10자)"
                  {...register("message")}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                      e.preventDefault()
                      void goNext()
                    }
                  }}
                  className={`w-full rounded-2xl border bg-slate-50/70 dark:bg-zinc-950 px-4 py-3.5 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 resize-none leading-relaxed ${
                    errors.message ? "border-rose-400" : "border-slate-200 dark:border-zinc-700"
                  }`}
                />
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-rose-600 dark:text-rose-400">
                    {errors.message?.message || ""}
                  </span>
                  <span className="font-mono text-slate-400 dark:text-zinc-500">
                    {(values.message || "").length} / 3,000
                  </span>
                </div>
              </div>
            )}

            {/* ── STEP 5: 참고 URL (선택) ── */}
            {currentStep.id === "referenceUrl" && (
              <div className="space-y-2">
                <input
                  type="text"
                  autoFocus
                  placeholder="https://example.com"
                  {...register("referenceUrl")}
                  onKeyDown={handleSingleLineKeyDown}
                  className={`w-full rounded-2xl border bg-slate-50/70 dark:bg-zinc-950 px-4 py-3.5 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 ${
                    errors.referenceUrl ? "border-rose-400" : "border-slate-200 dark:border-zinc-700"
                  }`}
                />
                {errors.referenceUrl ? (
                  <p className="text-xs text-rose-600 dark:text-rose-400">
                    {errors.referenceUrl.message}
                  </p>
                ) : (
                  <p className="text-[11px] text-slate-400 dark:text-zinc-500 inline-flex items-center gap-1">
                    <CornerDownLeft className="w-3 h-3" />
                    <span>Enter 키로 다음 단계로 이동할 수 있습니다.</span>
                  </p>
                )}
              </div>
            )}

            {/* ── STEP 6: 담당자명 (필수) ── */}
            {currentStep.id === "name" && (
              <div className="space-y-2">
                <input
                  type="text"
                  autoFocus
                  placeholder="홍길동"
                  {...register("name")}
                  onKeyDown={handleSingleLineKeyDown}
                  className={`w-full rounded-2xl border bg-slate-50/70 dark:bg-zinc-950 px-4 py-3.5 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 ${
                    errors.name ? "border-rose-400" : "border-slate-200 dark:border-zinc-700"
                  }`}
                />
                {errors.name && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">{errors.name.message}</p>
                )}
              </div>
            )}

            {/* ── STEP 7: 회사 / 브랜드명 (선택) ── */}
            {currentStep.id === "company" && (
              <div className="space-y-2">
                <input
                  type="text"
                  autoFocus
                  placeholder="(주)스튜디오 또는 브랜드명"
                  {...register("company")}
                  onKeyDown={handleSingleLineKeyDown}
                  className="w-full rounded-2xl border border-slate-200 dark:border-zinc-700 bg-slate-50/70 dark:bg-zinc-950 px-4 py-3.5 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
                />
                <p className="text-[11px] text-slate-400 dark:text-zinc-500">
                  입력 후 Enter 또는 아래 건너뛰기를 눌러 주세요.
                </p>
              </div>
            )}

            {/* ── STEP 8: 이메일 (필수) ── */}
            {currentStep.id === "email" && (
              <div className="space-y-2">
                <input
                  type="email"
                  autoFocus
                  placeholder="name@company.com"
                  {...register("email")}
                  onKeyDown={handleSingleLineKeyDown}
                  className={`w-full rounded-2xl border bg-slate-50/70 dark:bg-zinc-950 px-4 py-3.5 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 ${
                    errors.email ? "border-rose-400" : "border-slate-200 dark:border-zinc-700"
                  }`}
                />
                {errors.email && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">{errors.email.message}</p>
                )}
              </div>
            )}

            {/* ── STEP 9: 연락처 (선택) ── */}
            {currentStep.id === "phone" && (
              <div className="space-y-2">
                <input
                  type="tel"
                  autoFocus
                  placeholder="010-0000-0000"
                  {...register("phone")}
                  onKeyDown={handleSingleLineKeyDown}
                  className="w-full rounded-2xl border border-slate-200 dark:border-zinc-700 bg-slate-50/70 dark:bg-zinc-950 px-4 py-3.5 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
                />
                <p className="text-[11px] text-slate-400 dark:text-zinc-500">
                  입력 후 Enter 또는 아래 건너뛰기를 눌러 최종 확인으로 이동합니다.
                </p>
              </div>
            )}

            {/* ── STEP 10: 최종 확인 & 개인정보 동의 & 제출 ── */}
            {currentStep.id === "review" && (
              <div className="space-y-4">
                {submitError && (
                  <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/80 dark:bg-rose-950/30 px-3.5 py-2.5 flex items-center gap-2 text-xs text-rose-700 dark:text-rose-300">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                {/* Summary Card with per-field Edit Jump */}
                <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 divide-y divide-slate-100 dark:divide-zinc-800 text-xs overflow-hidden">
                  {(
                    [
                      {
                        stepId: "projectType" as ContactWizardStepId,
                        label: "서비스",
                        val: getProjectTypeLabel(values.projectType),
                      },
                      {
                        stepId: "budgetRange" as ContactWizardStepId,
                        label: "예상 예산",
                        val: BUDGET_RANGE_LABELS[values.budgetRange],
                      },
                      {
                        stepId: "timeline" as ContactWizardStepId,
                        label: "희망 일정",
                        val: TIMELINE_LABELS[values.timeline],
                      },
                      {
                        stepId: "name" as ContactWizardStepId,
                        label: "담당자명",
                        val: values.name || "-",
                      },
                      {
                        stepId: "company" as ContactWizardStepId,
                        label: "회사 · 브랜드",
                        val: values.company || "미입력",
                      },
                      {
                        stepId: "email" as ContactWizardStepId,
                        label: "이메일",
                        val: values.email || "-",
                      },
                      {
                        stepId: "phone" as ContactWizardStepId,
                        label: "연락처",
                        val: values.phone || "미입력",
                      },
                      {
                        stepId: "referenceUrl" as ContactWizardStepId,
                        label: "참고 URL",
                        val: values.referenceUrl || "미입력",
                      },
                    ] as const
                  ).map((row) => (
                    <div
                      key={row.stepId}
                      className="px-4 py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-20 shrink-0 text-slate-400 dark:text-zinc-500">
                          {row.label}
                        </span>
                        <span className="font-medium text-slate-800 dark:text-zinc-100 truncate">
                          {row.val}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => jumpToEdit(row.stepId)}
                        className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 shrink-0 cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>수정</span>
                      </button>
                    </div>
                  ))}

                  <div className="px-4 py-3 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 dark:text-zinc-500">프로젝트 설명</span>
                      <button
                        type="button"
                        onClick={() => jumpToEdit("message")}
                        className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>수정</span>
                      </button>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-zinc-200 whitespace-pre-wrap leading-relaxed bg-slate-50 dark:bg-zinc-950/60 rounded-xl p-3 border border-slate-100 dark:border-zinc-800">
                      {values.message}
                    </p>
                  </div>
                </div>

                {/* Privacy Consent */}
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <label className="inline-flex items-start gap-2 text-xs text-slate-600 dark:text-zinc-300 cursor-pointer">
                      <input
                        type="checkbox"
                        {...register("privacyAgreed")}
                        className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                      />
                      <span>
                        [필수] 상담 및 견적 회신을 위한 개인정보(성함, 이메일, 연락처) 수집·이용에
                        동의합니다.
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowPrivacyDetail((prev) => !prev)}
                      className="text-[11px] text-slate-400 hover:text-slate-600 underline shrink-0 cursor-pointer"
                    >
                      {showPrivacyDetail ? "닫기" : "내용 보기"}
                    </button>
                  </div>

                  {showPrivacyDetail && (
                    <div className="rounded-lg bg-slate-50 dark:bg-zinc-950 border border-slate-200/80 dark:border-zinc-800 p-3 text-[11px] text-slate-500 dark:text-zinc-400 leading-relaxed">
                      수집 항목: 담당자명, 회사/브랜드명, 이메일, 연락처, 문의 내용 · 이용 목적:
                      제작 상담 및 견적 회신 · 보유 기간: 상담 완료 후 1년 (요청 시 즉시 파기)
                    </div>
                  )}

                  {errors.privacyAgreed && (
                    <p className="text-[11px] text-rose-600 dark:text-rose-400">
                      {errors.privacyAgreed.message}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Wizard Navigation Bar */}
          <div className="pt-4 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={goBack}
              disabled={stepIndex === 0 && !returnToReview}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 disabled:opacity-35 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-zinc-200 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{returnToReview ? "취소" : "이전"}</span>
            </button>

            <div className="flex items-center gap-2">
              {currentStep.optional && (
                <button
                  type="button"
                  onClick={handleSkip}
                  className="px-3.5 py-2 rounded-xl text-xs font-medium text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  건너뛰기
                </button>
              )}

              {currentStep.id === "review" ? (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-5 py-2.5 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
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
              ) : (
                <button
                  type="button"
                  onClick={() => void goNext()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                >
                  <span>{returnToReview ? "확인 화면으로" : "다음"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Compact Footer Info */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 dark:text-zinc-500">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              상담 내용은 외부 공유되지 않습니다
            </span>
            <span className="inline-flex items-center gap-1 font-mono">
              <Mail className="w-3 h-3" />
              {STUDIO_CONFIG.email}
            </span>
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
                        {getProjectTypeLabel(item.projectType)}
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
