"use client"

import { useEffect, useRef, useState } from "react"
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Send,
} from "lucide-react"
import {
  ALL_SUBCATEGORIES,
  SERVICE_CATEGORIES,
  SURVEY_BUDGET_OPTIONS,
  SURVEY_STEPS,
  SURVEY_TIMELINE_PRESETS,
  type ServiceCategoryId,
  type SurveyBudgetOption,
  type SurveyTimelinePreset,
} from "@/data/service-survey"
import {
  INITIAL_SURVEY_STATE,
  type ServiceSurveyState,
  type SurveyStepNumber,
  type SurveyTimelineMode,
} from "@/components/survey/types"
import { StepCategorySelect } from "@/components/survey/step-category-select"
import { StepSubcategorySelect } from "@/components/survey/step-subcategory-select"
import { StepProjectConditions } from "@/components/survey/step-project-conditions"
import {
  StepDetailsReference,
  isValidOptionalUrl,
  normalizeSurveyUrl,
} from "@/components/survey/step-details-reference"
import {
  StepContactSummary,
  type ContactFieldErrors,
} from "@/components/survey/step-contact-summary"
import {
  SurveyCompleteView,
  type SubmittedSurveyReceipt,
} from "@/components/survey/survey-complete-view"
import { showNotification } from "@/components/NotificationBanner"
import type { InquiryProjectType, InquiryRecord } from "@/lib/validations/inquiry"
import { saveLocalInquiryReceipt } from "@/lib/inquiry-history"
import { saveClientChatSession } from "@/lib/client-chat-sessions"

export interface ServiceSurveyShellProps {
  onClose?: () => void
  onOpenChatThread?: (threadId: string) => void
}

const CATEGORY_TO_PROJECT_TYPE: Record<ServiceCategoryId, InquiryProjectType> = {
  web: "ai-web",
  design: "design",
  video: "video",
  art: "art-drawing",
}

function buildSelectedPlanSummary(state: ServiceSurveyState): string {
  const parts = SERVICE_CATEGORIES.filter((cat) =>
    state.selectedCategories.includes(cat.id),
  ).map((cat) => {
    const subs = cat.subcategories
      .filter((sub) => state.selectedSubcategories.includes(sub.id))
      .map((sub) => sub.title)
    return subs.length > 0 ? `${cat.title}(${subs.join(", ")})` : cat.title
  })
  const joined = parts.join(" · ")
  return joined.length > 195 ? `${joined.slice(0, 192)}...` : joined
}

export function ServiceSurveyShell({
  onClose,
  onOpenChatThread,
}: ServiceSurveyShellProps) {
  const [step, setStep] = useState<SurveyStepNumber>(1)
  const [transitionDir, setTransitionDir] = useState<"forward" | "backward">("forward")
  const [surveyState, setSurveyState] = useState<ServiceSurveyState>(INITIAL_SURVEY_STATE)
  const [honeypot, setHoneypot] = useState("")
  const [stepError, setStepError] = useState<string | null>(null)
  const [contactErrors, setContactErrors] = useState<ContactFieldErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedReceipt, setSubmittedReceipt] = useState<SubmittedSurveyReceipt | null>(null)
  const mainScrollRef = useRef<HTMLElement>(null)

  const currentStepMeta = SURVEY_STEPS[step - 1]
  const progressPercent = submittedReceipt ? 100 : (step / SURVEY_STEPS.length) * 100

  useEffect(() => {
    mainScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" })
  }, [step, submittedReceipt])

  const goToStep = (nextStep: SurveyStepNumber) => {
    setTransitionDir(nextStep >= step ? "forward" : "backward")
    setStepError(null)
    setStep(nextStep)
  }

  // Step 1: 대분류 토글 (대분류 해제 시 하위 세부 분야도 자동 정리)
  const handleToggleCategory = (categoryId: ServiceCategoryId) => {
    setStepError(null)
    setSurveyState((prev) => {
      const exists = prev.selectedCategories.includes(categoryId)
      if (exists) {
        const nextCategories = prev.selectedCategories.filter((id) => id !== categoryId)
        const removedSubIds = new Set(
          ALL_SUBCATEGORIES.filter((sub) => sub.categoryId === categoryId).map((sub) => sub.id),
        )
        const nextSubcategories = prev.selectedSubcategories.filter(
          (subId) => !removedSubIds.has(subId),
        )
        return {
          ...prev,
          selectedCategories: nextCategories,
          selectedSubcategories: nextSubcategories,
        }
      }
      return {
        ...prev,
        selectedCategories: [...prev.selectedCategories, categoryId],
      }
    })
  }

  const handleResetCategories = () => {
    setStepError(null)
    setSurveyState((prev) => ({
      ...prev,
      selectedCategories: [],
      selectedSubcategories: [],
    }))
  }

  // Step 2: 세부 분야 개별 토글
  const handleToggleSubcategory = (subcategoryId: string) => {
    setStepError(null)
    setSurveyState((prev) => {
      const exists = prev.selectedSubcategories.includes(subcategoryId)
      return {
        ...prev,
        selectedSubcategories: exists
          ? prev.selectedSubcategories.filter((id) => id !== subcategoryId)
          : [...prev.selectedSubcategories, subcategoryId],
      }
    })
  }

  // Step 2: 특정 대분류 내 세부 분야 전체 선택/해제
  const handleToggleCategoryAll = (categoryId: ServiceCategoryId) => {
    setStepError(null)
    const targetCategory = SERVICE_CATEGORIES.find((cat) => cat.id === categoryId)
    if (!targetCategory) return
    const targetSubIds = targetCategory.subcategories.map((sub) => sub.id)

    setSurveyState((prev) => {
      const allSelected = targetSubIds.every((id) => prev.selectedSubcategories.includes(id))
      if (allSelected) {
        const removeSet = new Set(targetSubIds)
        return {
          ...prev,
          selectedSubcategories: prev.selectedSubcategories.filter((id) => !removeSet.has(id)),
        }
      }
      const merged = new Set([...prev.selectedSubcategories, ...targetSubIds])
      return {
        ...prev,
        selectedSubcategories: Array.from(merged),
      }
    })
  }

  // Step 3: 예산 및 일정 핸들러
  const handleSelectBudget = (budgetRange: SurveyBudgetOption["id"]) => {
    setStepError(null)
    setSurveyState((prev) => ({ ...prev, budgetRange }))
  }

  const handleChangeTimelineMode = (timelineMode: SurveyTimelineMode) => {
    setStepError(null)
    setSurveyState((prev) => ({ ...prev, timelineMode }))
  }

  const handleSelectTimelinePreset = (timelinePreset: SurveyTimelinePreset["id"]) => {
    setStepError(null)
    setSurveyState((prev) => ({ ...prev, timelinePreset }))
  }

  const handleChangeTargetDate = (targetDate: string) => {
    setStepError(null)
    setSurveyState((prev) => ({ ...prev, targetDate }))
  }

  // Step 4: 상세 내용 및 레퍼런스 핸들러
  const handleChangeDetails = (details: string) => {
    setStepError(null)
    setSurveyState((prev) => ({ ...prev, details }))
  }

  const handleChangeReferenceUrl = (referenceUrl: string) => {
    setStepError(null)
    setSurveyState((prev) => ({ ...prev, referenceUrl }))
  }

  // Step 5: 연락처 필드 핸들러
  const handleChangeContactField = <
    K extends "name" | "company" | "phone" | "email" | "privacyAgreed",
  >(
    key: K,
    value: ServiceSurveyState[K],
  ) => {
    setStepError(null)
    setContactErrors((prev) => ({ ...prev, [key]: undefined }))
    setSurveyState((prev) => ({ ...prev, [key]: value }))
  }

  const validateCurrentStep = (targetStep: SurveyStepNumber): string | null => {
    if (targetStep === 1 && surveyState.selectedCategories.length === 0) {
      return "원하시는 서비스 대분류를 1개 이상 선택해 주세요."
    }
    if (targetStep === 2 && surveyState.selectedSubcategories.length === 0) {
      return "세부 제작 분야를 1개 이상 선택해 주세요."
    }
    if (targetStep === 3) {
      if (!surveyState.budgetRange) {
        return "희망 예산 범위를 선택해 주세요."
      }
      if (surveyState.timelineMode === "date" && !surveyState.targetDate) {
        return "희망 완료 날짜를 선택하거나 '기간 선택' 탭을 이용해 주세요."
      }
    }
    if (targetStep === 4) {
      if (surveyState.details.trim().length < 10) {
        return "요청사항을 최소 10자 이상 입력해 주세요."
      }
      if (!isValidOptionalUrl(surveyState.referenceUrl)) {
        return "참고 레퍼런스 링크의 URL 형식을 확인해 주세요."
      }
    }
    return null
  }

  const validateStep5Contact = (): boolean => {
    const errors: ContactFieldErrors = {}
    const nameTrim = surveyState.name.trim()
    const phoneDigits = surveyState.phone.replace(/[^0-9]/g, "")
    const emailTrim = surveyState.email.trim()

    if (nameTrim.length < 2) {
      errors.name = "이름 또는 담당자명을 2자 이상 입력해 주세요."
    }
    if (phoneDigits.length < 8) {
      errors.phone = "연락 가능한 전화번호를 입력해 주세요. (예: 010-1234-5678)"
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim)) {
      errors.email = "올바른 이메일 주소를 입력해 주세요."
    }
    if (!surveyState.privacyAgreed) {
      errors.privacyAgreed = "개인정보 수집 및 이용에 동의해 주세요."
    }

    setContactErrors(errors)
    if (Object.keys(errors).length > 0) {
      setStepError("필수 연락처 항목과 개인정보 동의를 확인해 주세요.")
      return false
    }
    return true
  }

  const handlePrev = () => {
    if (isSubmitting || step <= 1) return
    goToStep((step - 1) as SurveyStepNumber)
  }

  const handleNext = () => {
    const errorMsg = validateCurrentStep(step)
    if (errorMsg) {
      setStepError(errorMsg)
      return
    }
    if (step === 4 && surveyState.referenceUrl.trim()) {
      setSurveyState((prev) => ({
        ...prev,
        referenceUrl: normalizeSurveyUrl(prev.referenceUrl),
      }))
    }
    if (step < 5) {
      goToStep((step + 1) as SurveyStepNumber)
    }
  }

  const handleSubmit = async () => {
    if (isSubmitting) return
    if (!validateStep5Contact()) return

    const primaryCategoryId = surveyState.selectedCategories[0] || "web"
    const categoryTitles = SERVICE_CATEGORIES.filter((cat) =>
      surveyState.selectedCategories.includes(cat.id),
    ).map((cat) => cat.title)
    const subcategoryTitles = ALL_SUBCATEGORIES.filter((sub) =>
      surveyState.selectedSubcategories.includes(sub.id),
    ).map((sub) => sub.title)

    const budgetLabel =
      SURVEY_BUDGET_OPTIONS.find((item) => item.id === surveyState.budgetRange)?.label ?? ""
    const timelineLabel =
      surveyState.timelineMode === "date" && surveyState.targetDate
        ? `목표일 ${surveyState.targetDate}`
        : (SURVEY_TIMELINE_PRESETS.find((item) => item.id === surveyState.timelinePreset)
            ?.label ?? "일정 협의 가능")

    const normalizedRefUrl = surveyState.referenceUrl.trim()
      ? normalizeSurveyUrl(surveyState.referenceUrl)
      : ""

    setIsSubmitting(true)
    setStepError(null)

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: surveyState.name.trim(),
          company: surveyState.company.trim(),
          phone: surveyState.phone.trim(),
          email: surveyState.email.trim(),
          projectType: CATEGORY_TO_PROJECT_TYPE[primaryCategoryId],
          serviceCategories: categoryTitles,
          serviceSubcategories: subcategoryTitles,
          budgetRange: surveyState.budgetRange || "undecided",
          timeline: surveyState.timelinePreset,
          targetDate: surveyState.timelineMode === "date" ? surveyState.targetDate : "",
          selectedPlan: buildSelectedPlanSummary(surveyState),
          referenceUrl: normalizedRefUrl,
          message: surveyState.details.trim(),
          privacyAgreed: surveyState.privacyAgreed,
          website: honeypot,
        }),
      })

      const result = (await response.json().catch(() => null)) as {
        ok?: boolean
        error?: string
        fieldErrors?: Record<string, string>
        inquiryId?: string
        createdAt?: string
        record?: InquiryRecord
        threadId?: string
        accessToken?: string
      } | null

      if (!response.ok || !result?.ok || !result.inquiryId) {
        if (result?.fieldErrors) {
          setContactErrors({
            name: result.fieldErrors.name,
            phone: result.fieldErrors.phone,
            email: result.fieldErrors.email,
            privacyAgreed: result.fieldErrors.privacyAgreed,
          })
        }
        setStepError(
          result?.error || "의뢰 접수 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.",
        )
        return
      }

      if (result.record) {
        saveLocalInquiryReceipt(result.record)
      }

      if (result.threadId && result.accessToken) {
        saveClientChatSession({
          threadId: result.threadId,
          inquiryId: result.inquiryId,
          accessToken: result.accessToken,
          clientName: surveyState.name.trim(),
          clientEmail: surveyState.email.trim(),
          clientCompany: surveyState.company.trim() || undefined,
          createdAt: result.createdAt || new Date().toISOString(),
        })
      }

      const receipt: SubmittedSurveyReceipt = {
        inquiryId: result.inquiryId,
        createdAt: result.createdAt || new Date().toISOString(),
        threadId: result.threadId,
        serviceCategories: categoryTitles,
        serviceSubcategories: subcategoryTitles,
        budgetLabel,
        timelineLabel,
        clientName: surveyState.name.trim(),
        clientCompany: surveyState.company.trim() || undefined,
        clientEmail: surveyState.email.trim(),
      }
      setSubmittedReceipt(receipt)

      // macOS 시스템 알림 배너 발송 (클릭 시 1:1 상담방 바로 이동)
      showNotification({
        app: "Finder",
        iconType: "finder",
        title: `제작 문의가 접수되었습니다 (${receipt.inquiryId})`,
        message: `${categoryTitles.join(" · ")} 의뢰가 등록되었으며 전용 1:1 상담방이 개설되었습니다.`,
        duration: 6000,
        onClick: () => {
          if (receipt.threadId && onOpenChatThread) {
            onOpenChatThread(receipt.threadId)
          }
        },
      })
    } catch {
      setStepError("네트워크 연결을 확인한 뒤 다시 제출해 주세요.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleResetSurvey = () => {
    setSurveyState(INITIAL_SURVEY_STATE)
    setHoneypot("")
    setContactErrors({})
    setStepError(null)
    setSubmittedReceipt(null)
    setTransitionDir("backward")
    setStep(1)
  }

  const selectedBudgetLabel =
    SURVEY_BUDGET_OPTIONS.find((item) => item.id === surveyState.budgetRange)?.label ?? ""
  const selectedTimelineLabel =
    surveyState.timelineMode === "date" && surveyState.targetDate
      ? `목표일 ${surveyState.targetDate}`
      : (SURVEY_TIMELINE_PRESETS.find((item) => item.id === surveyState.timelinePreset)?.label ??
        "")

  const footerSelectionHint =
    step === 1
      ? surveyState.selectedCategories.length > 0
        ? `대분류 ${surveyState.selectedCategories.length}개 선택됨`
        : "1 / 5"
      : step === 2
        ? surveyState.selectedSubcategories.length > 0
          ? `세부 분야 ${surveyState.selectedSubcategories.length}개 선택됨`
          : "2 / 5"
        : step === 3
          ? selectedBudgetLabel
            ? `${selectedBudgetLabel} · ${selectedTimelineLabel}`
            : "예산 범위를 선택해 주세요"
          : step === 4
            ? surveyState.details.trim().length >= 10
              ? `요청사항 ${surveyState.details.trim().length}자 작성됨`
              : "요청사항 10자 이상 입력"
            : "입력 완료 후 의뢰를 제출해 주세요"

  return (
    <div className="w-full h-full flex flex-col bg-white/95 dark:bg-zinc-950/95 text-slate-900 dark:text-zinc-100 font-sans overflow-hidden">
      {/* Anti-spam Honeypot */}
      <input
        type="text"
        name="website"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      {/* ─── Minimal Top Progress Header ─── */}
      <header className="shrink-0 bg-slate-50/75 dark:bg-zinc-900/70 backdrop-blur-md select-none">
        <div className="px-4 md:px-6 py-2.5 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-semibold text-blue-600 dark:text-blue-400 shrink-0">
              {submittedReceipt ? "접수 완료" : `${step} / ${SURVEY_STEPS.length}`}
            </span>
            <span className="text-slate-300 dark:text-zinc-700">·</span>
            <span className="font-medium text-slate-600 dark:text-zinc-300 truncate">
              {submittedReceipt ? submittedReceipt.inquiryId : currentStepMeta.shortLabel}
            </span>
          </div>

          <span className="text-[11px] font-medium text-slate-400 dark:text-zinc-500 tabular-nums shrink-0">
            {Math.round(progressPercent)}%
          </span>
        </div>

        {/* Sleek Edge-to-Edge Progress Bar */}
        <div
          role="progressbar"
          aria-valuenow={Math.round(progressPercent)}
          aria-valuemin={0}
          aria-valuemax={100}
          className="w-full h-1 bg-slate-200/70 dark:bg-zinc-800 overflow-hidden"
        >
          <div
            className={`h-full transition-all duration-300 ease-out ${
              submittedReceipt ? "bg-emerald-500" : "bg-blue-600"
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      {/* ─── Main Scrollable Survey Stage ─── */}
      <main
        ref={mainScrollRef}
        className="flex-1 overflow-y-auto px-4 sm:px-6 md:px-7 py-4 md:py-5"
      >
        <div className="max-w-2xl mx-auto">
          {submittedReceipt ? (
            <SurveyCompleteView
              receipt={submittedReceipt}
              onOpenChatThread={onOpenChatThread}
              onResetSurvey={handleResetSurvey}
              onClose={onClose}
            />
          ) : (
            <div
              key={step}
              className={`space-y-4 ${
                transitionDir === "forward"
                  ? "animate-survey-forward"
                  : "animate-survey-backward"
              }`}
            >
              <div className="space-y-1.5">
                <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50 leading-snug">
                  {currentStepMeta.title}
                </h1>
                <p className="text-xs md:text-sm text-slate-500 dark:text-zinc-400">
                  {currentStepMeta.description}
                </p>
              </div>

              {step === 1 && (
                <StepCategorySelect
                  selectedCategories={surveyState.selectedCategories}
                  onToggleCategory={handleToggleCategory}
                  onResetCategories={handleResetCategories}
                />
              )}

              {step === 2 && (
                <StepSubcategorySelect
                  selectedCategories={surveyState.selectedCategories}
                  selectedSubcategories={surveyState.selectedSubcategories}
                  onToggleSubcategory={handleToggleSubcategory}
                  onToggleCategoryAll={handleToggleCategoryAll}
                  onBackToCategories={() => goToStep(1)}
                />
              )}

              {step === 3 && (
                <StepProjectConditions
                  budgetRange={surveyState.budgetRange}
                  timelineMode={surveyState.timelineMode}
                  timelinePreset={surveyState.timelinePreset}
                  targetDate={surveyState.targetDate}
                  onSelectBudget={handleSelectBudget}
                  onChangeTimelineMode={handleChangeTimelineMode}
                  onSelectTimelinePreset={handleSelectTimelinePreset}
                  onChangeTargetDate={handleChangeTargetDate}
                />
              )}

              {step === 4 && (
                <StepDetailsReference
                  details={surveyState.details}
                  referenceUrl={surveyState.referenceUrl}
                  onChangeDetails={handleChangeDetails}
                  onChangeReferenceUrl={handleChangeReferenceUrl}
                />
              )}

              {step === 5 && (
                <StepContactSummary
                  state={surveyState}
                  fieldErrors={contactErrors}
                  onChangeField={handleChangeContactField}
                  onEditStep={(target) => goToStep(target)}
                />
              )}

              {/* 단계 유효성 검증 / 제출 오류 알림 */}
              {stepError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-rose-200 dark:border-rose-900/70 bg-rose-50/90 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{stepError}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* ─── Sticky Bottom Navigation Footer ─── */}
      {!submittedReceipt && (
        <footer className="px-4 md:px-6 py-3 md:py-3.5 border-t border-slate-200/80 dark:border-zinc-800 bg-slate-50/85 dark:bg-zinc-900/75 backdrop-blur-md flex items-center justify-between gap-3 shrink-0 select-none">
          <button
            type="button"
            onClick={handlePrev}
            disabled={step === 1 || isSubmitting}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 disabled:opacity-35 disabled:cursor-not-allowed px-4 py-2.5 text-xs md:text-sm font-medium text-slate-700 dark:text-zinc-200 transition-colors cursor-pointer min-h-[44px] shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>이전</span>
          </button>

          <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400 truncate text-center">
            {footerSelectionHint}
          </span>

          {step < 5 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 text-xs md:text-sm font-semibold shadow-xs transition-colors cursor-pointer min-h-[44px] shrink-0"
            >
              <span>다음</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white px-5 py-2.5 text-xs md:text-sm font-semibold shadow-xs transition-colors cursor-pointer min-h-[44px] shrink-0"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>접수 중...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>의뢰 제출하기</span>
                </>
              )}
            </button>
          )}
        </footer>
      )}
    </div>
  )
}
