"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { AlertCircle, ArrowLeft, ArrowRight, Loader2, Send, X } from "lucide-react"
import { STUDIO_CONFIG } from "@/data/studio"
import type { InquiryPrefillDraft } from "@/components/studio/types"
import {
  SIMPLE_SIX_STEP_SURVEY,
  STEP_SHORT_LABELS,
  SURVEY_BUDGET_TIERS,
  SURVEY_SCHEDULE_OPTIONS,
  type SurveyCategoryId,
  type SurveyChoiceOption,
  type SurveyTrackId,
} from "@/data/website-survey"
import {
  INITIAL_SURVEY_STATE,
  type SurveyStepNumber,
  type UnifiedSurveyState,
} from "@/components/survey/types"
import { StepChoiceList } from "@/components/survey/step-choice-list"
import { StepBusinessIntro } from "@/components/survey/step-business-intro"
import {
  StepStyleReference,
  isValidOptionalUrl,
  normalizeSurveyUrl,
} from "@/components/survey/step-style-reference"
import { StepScheduleBudget } from "@/components/survey/step-schedule-budget"
import {
  StepFinalContact,
  type FinalContactErrors,
  type SurveySummaryRow,
} from "@/components/survey/step-final-contact"
import {
  SurveyCompleteView,
  type SubmittedSurveyReceipt,
} from "@/components/survey/survey-complete-view"
import { showNotification } from "@/components/NotificationBanner"
import type {
  InquiryBudgetRange,
  InquiryProjectType,
  InquiryRecord,
  InquiryTimeline,
} from "@/lib/validations/inquiry"
import { saveLocalInquiryReceipt } from "@/lib/inquiry-history"
import { saveClientChatSession } from "@/lib/client-chat-sessions"

export interface StandaloneSurveyRunnerProps {
  category: SurveyCategoryId
  fullscreen?: boolean
  initialDraft?: InquiryPrefillDraft
  onClose?: () => void
  onOpenChatThread?: (threadId: string) => void
}

const TOTAL_QUESTION_STEPS = 6

function resolveInitialTrack(
  category: SurveyCategoryId,
  initialDraft?: InquiryPrefillDraft,
): SurveyTrackId {
  const planText = `${initialDraft?.selectedPlan || ""} ${initialDraft?.referenceNote || ""}`
  if (planText.includes("AI 홈페이지 + 브랜딩") || planText.includes("통합")) {
    return "integrated"
  }
  return category === "web" ? "ai-web" : "branding"
}

function resolveProjectTypeForSubmit(
  track: SurveyTrackId,
  selectedAddons: string[],
): InquiryProjectType {
  if (track === "ai-web" || track === "integrated") return "ai-web"
  const hasDesign = selectedAddons.includes("add-design")
  const hasVideo = selectedAddons.includes("add-video")
  const hasArt = selectedAddons.includes("add-art")
  if (hasVideo && !hasDesign && !hasArt) return "video"
  if (hasArt && !hasDesign && !hasVideo) return "art-drawing"
  return "design"
}

function createInitialStateForCategory(
  category: SurveyCategoryId,
  initialDraft?: InquiryPrefillDraft,
): UnifiedSurveyState {
  const initialTrack = resolveInitialTrack(category, initialDraft)

  const mappedBudgetRange: InquiryBudgetRange | "" =
    initialDraft?.budgetRange === "under-300"
      ? "starter-250"
      : initialDraft?.budgetRange === "300-700"
        ? "growth-550"
        : initialDraft?.budgetRange === "700-1500" || initialDraft?.budgetRange === "over-1500"
          ? "custom-1000"
          : initialDraft?.budgetRange === "undecided"
            ? "undecided"
            : ""

  const prefilledNote = [initialDraft?.selectedPlan, initialDraft?.referenceNote]
    .filter(Boolean)
    .join("\n")

  return {
    ...INITIAL_SURVEY_STATE,
    track: initialTrack,
    budgetRange: mappedBudgetRange,
    additionalNote: prefilledNote,
  }
}

export function StandaloneSurveyRunner({
  category,
  fullscreen = false,
  initialDraft,
  onClose,
  onOpenChatThread,
}: StandaloneSurveyRunnerProps) {
  const [step, setStep] = useState<SurveyStepNumber>(1)
  const [transitionDir, setTransitionDir] = useState<"forward" | "backward">("forward")
  const [surveyState, setSurveyState] = useState<UnifiedSurveyState>(() =>
    createInitialStateForCategory(category, initialDraft),
  )
  const [isLaunching, setIsLaunching] = useState(fullscreen)
  const [isClosing, setIsClosing] = useState(false)
  const [honeypot, setHoneypot] = useState("")
  const [stepError, setStepError] = useState<string | null>(null)
  const [contactErrors, setContactErrors] = useState<FinalContactErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedReceipt, setSubmittedReceipt] = useState<SubmittedSurveyReceipt | null>(null)
  const mainScrollRef = useRef<HTMLElement>(null)

  const handleRequestClose = useCallback(() => {
    if (!onClose) return
    if (!fullscreen) {
      onClose()
      return
    }
    if (isClosing) return
    setIsClosing(true)
    window.setTimeout(() => {
      onClose()
    }, 180)
  }, [fullscreen, isClosing, onClose])

  useEffect(() => {
    if (!fullscreen) return
    const timer = window.setTimeout(() => {
      setIsLaunching(false)
    }, 2500)
    return () => window.clearTimeout(timer)
  }, [fullscreen])

  useEffect(() => {
    if (!fullscreen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        handleRequestClose()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [fullscreen, handleRequestClose])

  const activeTrack: SurveyTrackId =
    surveyState.track || resolveInitialTrack(category, initialDraft)

  const progressPercent = submittedReceipt
    ? 100
    : Math.round((step / TOTAL_QUESTION_STEPS) * 100)

  useEffect(() => {
    mainScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" })
  }, [step, submittedReceipt])

  const goToStep = (nextStep: SurveyStepNumber) => {
    const safeStep = nextStep < 1 ? 1 : nextStep
    setTransitionDir(safeStep >= step ? "forward" : "backward")
    setStepError(null)
    setStep(safeStep)
  }

  const handleSelectTrack = (trackId: string) => {
    setStepError(null)
    setSurveyState((prev) => ({
      ...prev,
      track: trackId as SurveyTrackId,
    }))
  }

  const handleSelectPurpose = (purposeId: string) => {
    setStepError(null)
    setSurveyState((prev) => ({
      ...prev,
      purpose: purposeId,
    }))
  }

  const handleToggleStyle = (styleId: string) => {
    setStepError(null)
    setSurveyState((prev) => {
      const exists = prev.selectedStyles.includes(styleId)
      return {
        ...prev,
        selectedStyles: exists
          ? prev.selectedStyles.filter((id) => id !== styleId)
          : [...prev.selectedStyles, styleId],
      }
    })
  }

  const handleChangeReferenceUrl = (index: number, value: string) => {
    setStepError(null)
    setSurveyState((prev) => {
      const next = [...prev.referenceUrls]
      next[index] = value
      return { ...prev, referenceUrls: next }
    })
  }

  const handleAddReferenceUrl = () => {
    setSurveyState((prev) => {
      if (prev.referenceUrls.length >= 2) return prev
      return { ...prev, referenceUrls: [...prev.referenceUrls, ""] }
    })
  }

  const handleRemoveReferenceUrl = (index: number) => {
    setStepError(null)
    setSurveyState((prev) => {
      const next = prev.referenceUrls.filter((_, idx) => idx !== index)
      return { ...prev, referenceUrls: next.length > 0 ? next : [""] }
    })
  }

  const handleToggleAddon = (option: SurveyChoiceOption) => {
    setStepError(null)
    setSurveyState((prev) => {
      const exists = prev.selectedAddons.includes(option.id)
      if (option.exclusive) {
        return {
          ...prev,
          selectedAddons: exists ? [] : [option.id],
        }
      }
      const exclusiveIds = new Set(
        SIMPLE_SIX_STEP_SURVEY.step4.addons
          .filter((o) => o.exclusive)
          .map((o) => o.id),
      )
      const withoutExclusive = prev.selectedAddons.filter((id) => !exclusiveIds.has(id))
      return {
        ...prev,
        selectedAddons: exists
          ? withoutExclusive.filter((id) => id !== option.id)
          : [...withoutExclusive, option.id],
      }
    })
  }

  const handleSelectReadiness = (readinessId: string) => {
    setStepError(null)
    setSurveyState((prev) => ({ ...prev, contentReadiness: readinessId }))
  }

  const handleSelectTimeline = (timeline: InquiryTimeline) => {
    setStepError(null)
    setSurveyState((prev) => ({ ...prev, timeline }))
  }

  const handleSelectBudget = (budgetRange: InquiryBudgetRange) => {
    setStepError(null)
    setSurveyState((prev) => ({ ...prev, budgetRange }))
  }

  const handleChangeContactField = <
    K extends "name" | "phone" | "email" | "additionalNote" | "privacyAgreed",
  >(
    key: K,
    value: UnifiedSurveyState[K],
  ) => {
    setStepError(null)
    setContactErrors((prev) => ({ ...prev, [key]: undefined }))
    setSurveyState((prev) => ({ ...prev, [key]: value }))
  }

  const validateStep = (targetStep: SurveyStepNumber): string | null => {
    if (targetStep === 1 && !surveyState.track) {
      return "작업 범위를 선택해 주세요."
    }
    if (targetStep === 2) {
      if (surveyState.brandName.trim().length < 1) {
        return "브랜드 또는 회사 이름을 입력해 주세요."
      }
      if (surveyState.businessIntro.trim().length < 4) {
        return "하시는 일을 간단히 4자 이상 입력해 주세요."
      }
    }
    if (targetStep === 3) {
      if (!surveyState.purpose) {
        return "제작 목적을 하나 선택해 주세요."
      }
      if (surveyState.selectedStyles.length === 0) {
        return "원하는 분위기를 1개 이상 선택해 주세요."
      }
      const hasInvalidUrl = surveyState.referenceUrls.some(
        (url) => url.trim().length > 0 && !isValidOptionalUrl(url),
      )
      if (hasInvalidUrl) {
        return "참고 URL 형식을 확인해 주세요. (예: example.com)"
      }
    }
    if (targetStep === 4) {
      if (surveyState.selectedAddons.length === 0) {
        return "같이 필요한 항목을 1개 이상 선택해 주세요."
      }
      if (!surveyState.contentReadiness) {
        return "현재 준비 상태를 선택해 주세요."
      }
    }
    if (targetStep === 5) {
      if (!surveyState.timeline) {
        return "희망 일정을 선택해 주세요."
      }
      if (!surveyState.budgetRange) {
        return "예상 예산 범위를 선택해 주세요."
      }
    }
    return null
  }

  const validateStep6Contact = (): boolean => {
    const errors: FinalContactErrors = {}
    const nameTrim = surveyState.name.trim()
    const phoneDigits = surveyState.phone.replace(/[^0-9]/g, "")
    const emailTrim = surveyState.email.trim()

    if (nameTrim.length < 2) {
      errors.name = "성함 또는 담당자명을 2자 이상 입력해 주세요."
    }
    if (phoneDigits.length < 8) {
      errors.phone = "연락 가능한 휴대폰 번호를 입력해 주세요. (예: 010-1234-5678)"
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
    const errorMsg = validateStep(step)
    if (errorMsg) {
      setStepError(errorMsg)
      return
    }
    if (step === 3) {
      setSurveyState((prev) => ({
        ...prev,
        referenceUrls: prev.referenceUrls.map((u) =>
          u.trim() ? normalizeSurveyUrl(u) : "",
        ),
      }))
    }
    if (step < 6) {
      goToStep((step + 1) as SurveyStepNumber)
    }
  }

  const resolvedLabels = useMemo(() => {
    const trackLabel =
      SIMPLE_SIX_STEP_SURVEY.step1.options.find((o) => o.id === activeTrack)?.label ||
      "AI 홈페이지 제작"

    const purposeLabel =
      SIMPLE_SIX_STEP_SURVEY.step3.purposes.find((o) => o.id === surveyState.purpose)
        ?.label || ""

    const styleLabels = SIMPLE_SIX_STEP_SURVEY.step3.styleConfig.styles
      .filter((o) => surveyState.selectedStyles.includes(o.id))
      .map((o) => o.label)

    const addonLabels = SIMPLE_SIX_STEP_SURVEY.step4.addons
      .filter((o) => surveyState.selectedAddons.includes(o.id))
      .map((o) => o.label)

    const readinessLabel =
      SIMPLE_SIX_STEP_SURVEY.step4.readiness.find(
        (o) => o.id === surveyState.contentReadiness,
      )?.label || ""

    const scheduleLabel =
      SURVEY_SCHEDULE_OPTIONS.find((o) => o.id === surveyState.timeline)?.label || ""

    const budgetLabel =
      SURVEY_BUDGET_TIERS.find((o) => o.id === surveyState.budgetRange)?.label || ""

    const cleanedUrls = surveyState.referenceUrls
      .map((u) => normalizeSurveyUrl(u))
      .filter(Boolean)

    return {
      trackLabel,
      purposeLabel,
      styleLabels,
      addonLabels,
      readinessLabel,
      scheduleLabel,
      budgetLabel,
      cleanedUrls,
    }
  }, [activeTrack, surveyState])

  const summaryRows: SurveySummaryRow[] = useMemo(() => {
    return [
      {
        label: "작업 범위",
        value: resolvedLabels.trackLabel || "미선택",
        editStep: 1,
      },
      {
        label: "브랜드 · 하는 일",
        value: [surveyState.brandName.trim(), surveyState.businessIntro.trim()]
          .filter(Boolean)
          .join(" / "),
        editStep: 2,
      },
      {
        label: "목적 · 분위기",
        value: [
          resolvedLabels.purposeLabel,
          resolvedLabels.styleLabels.join(", "),
          resolvedLabels.cleanedUrls.length > 0
            ? `참고: ${resolvedLabels.cleanedUrls.join(", ")}`
            : "",
        ]
          .filter(Boolean)
          .join(" · "),
        editStep: 3,
      },
      {
        label: "필요 항목 · 준비",
        value: [resolvedLabels.addonLabels.join(", "), resolvedLabels.readinessLabel]
          .filter(Boolean)
          .join(" / "),
        editStep: 4,
      },
      {
        label: "일정 · 예산",
        value: [resolvedLabels.scheduleLabel, resolvedLabels.budgetLabel]
          .filter(Boolean)
          .join(" / "),
        editStep: 5,
      },
    ]
  }, [resolvedLabels, surveyState.brandName, surveyState.businessIntro])

  const handleSubmit = async () => {
    if (isSubmitting) return
    if (!validateStep6Contact()) return

    const structuredMessageLines = [
      `[작업 범위] ${resolvedLabels.trackLabel}`,
      `[브랜드 / 하는 일] ${surveyState.brandName.trim()} — ${surveyState.businessIntro.trim()}`,
      `[제작 목적] ${resolvedLabels.purposeLabel}`,
      `[원하는 분위기] ${resolvedLabels.styleLabels.join(", ")}`,
      resolvedLabels.cleanedUrls.length > 0
        ? `[참고 링크] ${resolvedLabels.cleanedUrls.join(", ")}`
        : null,
      `[같이 필요한 것] ${resolvedLabels.addonLabels.join(", ")}`,
      `[현재 준비 상태] ${resolvedLabels.readinessLabel}`,
      `[희망 일정 / 예산] ${resolvedLabels.scheduleLabel} / ${resolvedLabels.budgetLabel}`,
      surveyState.additionalNote.trim()
        ? `[더 하고 싶은 말씀] ${surveyState.additionalNote.trim()}`
        : null,
    ].filter((line): line is string => Boolean(line))

    const structuredMessage = structuredMessageLines.join("\n")
    const selectedPlanRaw = [resolvedLabels.trackLabel, resolvedLabels.purposeLabel]
      .filter(Boolean)
      .join(" · ")
    const selectedPlan =
      selectedPlanRaw.length > 195
        ? `${selectedPlanRaw.slice(0, 192)}...`
        : selectedPlanRaw

    const submittedServiceCategories =
      activeTrack === "integrated"
        ? ["AI 홈페이지 제작", "브랜딩"]
        : [resolvedLabels.trackLabel]

    const submittedProjectType = resolveProjectTypeForSubmit(
      activeTrack,
      surveyState.selectedAddons,
    )

    setIsSubmitting(true)
    setStepError(null)

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: surveyState.name.trim(),
          company: surveyState.brandName.trim(),
          phone: surveyState.phone.trim(),
          email: surveyState.email.trim(),
          projectType: submittedProjectType,
          serviceCategories: submittedServiceCategories,
          serviceSubcategories: resolvedLabels.addonLabels.slice(0, 20),
          budgetRange: surveyState.budgetRange || "undecided",
          timeline: surveyState.timeline || "flexible",
          selectedPlan,
          referenceUrl: resolvedLabels.cleanedUrls[0] || "",
          message: structuredMessage,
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
          clientCompany: surveyState.brandName.trim() || undefined,
          createdAt: result.createdAt || new Date().toISOString(),
        })
      }

      const receipt: SubmittedSurveyReceipt = {
        inquiryId: result.inquiryId,
        createdAt: result.createdAt || new Date().toISOString(),
        threadId: result.threadId,
        serviceCategories: submittedServiceCategories,
        serviceSubcategories: resolvedLabels.addonLabels,
        budgetLabel: resolvedLabels.budgetLabel || "잘 모르겠어요 (상담 후 결정)",
        timelineLabel: resolvedLabels.scheduleLabel || "일정 협의 가능",
        clientName: surveyState.name.trim(),
        clientCompany: surveyState.brandName.trim() || undefined,
        clientEmail: surveyState.email.trim(),
      }
      setSubmittedReceipt(receipt)

      showNotification({
        app: "Finder",
        iconType: "finder",
        title: `제작 문의가 접수되었습니다 (${receipt.inquiryId})`,
        message: `${resolvedLabels.trackLabel} 요청이 등록되었으며 전용 1:1 상담방이 열렸습니다.`,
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
    setSurveyState(createInitialStateForCategory(category, initialDraft))
    setHoneypot("")
    setContactErrors({})
    setStepError(null)
    setSubmittedReceipt(null)
    setTransitionDir("backward")
    setStep(1)
  }

  const currentTitleAndDesc = (() => {
    if (step === 1) {
      return {
        title: SIMPLE_SIX_STEP_SURVEY.step1.question,
        description: SIMPLE_SIX_STEP_SURVEY.step1.description,
      }
    }
    if (step === 2) {
      return {
        title: SIMPLE_SIX_STEP_SURVEY.step2.question,
        description: SIMPLE_SIX_STEP_SURVEY.step2.description,
      }
    }
    if (step === 3) {
      return {
        title: SIMPLE_SIX_STEP_SURVEY.step3.question,
        description: SIMPLE_SIX_STEP_SURVEY.step3.description,
      }
    }
    if (step === 4) {
      return {
        title: SIMPLE_SIX_STEP_SURVEY.step4.question,
        description: SIMPLE_SIX_STEP_SURVEY.step4.description,
      }
    }
    if (step === 5) {
      return {
        title: SIMPLE_SIX_STEP_SURVEY.step5.question,
        description: SIMPLE_SIX_STEP_SURVEY.step5.description,
      }
    }
    return {
      title: SIMPLE_SIX_STEP_SURVEY.step6.question,
      description: SIMPLE_SIX_STEP_SURVEY.step6.description,
    }
  })()

  const stepHeaderLabel = STEP_SHORT_LABELS[step] || ""

  return (
    <div
      className={
        fullscreen
          ? `fixed inset-0 z-[90] w-screen h-[100dvh] flex flex-col bg-white dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 font-sans overflow-hidden transition-all duration-200 ${
              isClosing
                ? "opacity-0 scale-[0.985] pointer-events-none"
                : "animate-survey-app-curtain"
            }`
          : "w-full h-full flex flex-col bg-white dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 font-sans overflow-hidden"
      }
    >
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

      {fullscreen && isLaunching ? (
        <div
          onClick={() => setIsLaunching(false)}
          className="flex-1 flex flex-col items-center justify-center px-6 select-none cursor-pointer bg-white dark:bg-zinc-950"
          title="클릭하여 바로 시작"
        >
          <div className="animate-survey-app-splash-logo flex flex-col items-center gap-4">
            <img
              src="/apple bk.svg"
              alt={STUDIO_CONFIG.brandName}
              className="w-14 h-14 object-contain dark:hidden"
            />
            <img
              src="/apple wh.svg"
              alt={STUDIO_CONFIG.brandName}
              className="w-14 h-14 object-contain hidden dark:block"
            />
            <div className="text-center space-y-1">
              <div className="text-sm font-bold tracking-tight text-slate-900 dark:text-zinc-100">
                {STUDIO_CONFIG.brandName} 제작 문의
              </div>
              <div className="text-xs text-slate-400 dark:text-zinc-500">
                브랜드 디렉터가 맞춤 설문을 준비하고 있습니다...
              </div>
            </div>
            <div className="w-36 h-[3px] rounded-full bg-slate-200/80 dark:bg-zinc-800 overflow-hidden mt-1">
              <div className="h-full w-full rounded-full bg-slate-900 dark:bg-white animate-survey-app-progress" />
            </div>
          </div>
        </div>
      ) : (
        <div
          className={`flex-1 flex flex-col min-h-0 overflow-hidden ${
            fullscreen ? "animate-survey-app-content-in" : ""
          }`}
        >
          {/* 초미니멀 1px 진행률 바 */}
          <div
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="w-full h-[3px] bg-slate-100 dark:bg-zinc-900 shrink-0 overflow-hidden"
          >
            <div
              className={`h-full transition-all duration-300 ease-out ${
                submittedReceipt ? "bg-emerald-500" : "bg-blue-600"
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {fullscreen && (
            <header className="h-14 px-5 sm:px-8 border-b border-slate-100 dark:border-zinc-900 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md flex items-center justify-between gap-3 shrink-0 select-none">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src="/apple bk.svg"
                  alt={STUDIO_CONFIG.brandName}
                  className="w-5 h-5 object-contain shrink-0 dark:hidden"
                />
                <img
                  src="/apple wh.svg"
                  alt={STUDIO_CONFIG.brandName}
                  className="w-5 h-5 object-contain shrink-0 hidden dark:block"
                />
                <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-zinc-100 truncate">
                  제작 문의
                </span>
              </div>

              <button
                type="button"
                onClick={handleRequestClose}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-zinc-300 transition-colors cursor-pointer shrink-0"
                title="데스크톱으로 돌아가기 (ESC)"
              >
                <span className="hidden sm:inline text-[10px] font-mono text-slate-400 dark:text-zinc-500">
                  ESC
                </span>
                <span>닫기</span>
                <X className="w-3.5 h-3.5" />
              </button>
            </header>
          )}

          {/* 본문 스크롤 영역 */}
          <main
            ref={mainScrollRef}
            className={
              fullscreen
                ? "flex-1 overflow-y-auto px-5 sm:px-8 py-8 sm:py-12 select-text"
                : "flex-1 overflow-y-auto px-5 sm:px-7 py-5 sm:py-6 select-text"
            }
          >
            <div
              className={
                fullscreen
                  ? "max-w-xl mx-auto w-full min-h-full flex flex-col justify-center"
                  : "max-w-xl mx-auto"
              }
            >
              {submittedReceipt ? (
                <SurveyCompleteView
                  receipt={submittedReceipt}
                  onOpenChatThread={onOpenChatThread}
                  onResetSurvey={handleResetSurvey}
                  onClose={handleRequestClose}
                />
              ) : (
                <div
                  key={`step-${step}`}
                  className={`space-y-4 ${
                    transitionDir === "forward"
                      ? "animate-survey-forward"
                      : "animate-survey-backward"
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-medium text-slate-400 dark:text-zinc-500">
                      <span className="font-semibold text-blue-600 dark:text-blue-400">
                        STEP {step}. {stepHeaderLabel}
                      </span>
                      <span className="tabular-nums">
                        {step} / {TOTAL_QUESTION_STEPS}
                      </span>
                    </div>
                    <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-zinc-50 leading-snug">
                      {currentTitleAndDesc.title}
                    </h1>
                    <p className="text-xs sm:text-[13px] text-slate-500 dark:text-zinc-400 leading-relaxed">
                      {currentTitleAndDesc.description}
                    </p>
                  </div>

                  {step === 1 && (
                    <StepChoiceList
                      mode="single"
                      options={SIMPLE_SIX_STEP_SURVEY.step1.options}
                      selectedIds={surveyState.track ? [surveyState.track] : []}
                      onSelectSingle={handleSelectTrack}
                    />
                  )}

                  {step === 2 && (
                    <StepBusinessIntro
                      config={SIMPLE_SIX_STEP_SURVEY.step2}
                      brandName={surveyState.brandName}
                      businessIntro={surveyState.businessIntro}
                      onChangeBrandName={(val) => {
                        setStepError(null)
                        setSurveyState((prev) => ({ ...prev, brandName: val }))
                      }}
                      onChangeBusinessIntro={(val) => {
                        setStepError(null)
                        setSurveyState((prev) => ({ ...prev, businessIntro: val }))
                      }}
                    />
                  )}

                  {step === 3 && (
                    <div className="space-y-6">
                      <section className="space-y-2.5">
                        <h2 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                          {SIMPLE_SIX_STEP_SURVEY.step3.purposeLabel}
                        </h2>
                        <StepChoiceList
                          mode="single"
                          options={SIMPLE_SIX_STEP_SURVEY.step3.purposes}
                          selectedIds={surveyState.purpose ? [surveyState.purpose] : []}
                          onSelectSingle={handleSelectPurpose}
                        />
                      </section>

                      <div className="pt-3 border-t border-slate-200/80 dark:border-zinc-800">
                        <StepStyleReference
                          config={SIMPLE_SIX_STEP_SURVEY.step3.styleConfig}
                          selectedStyles={surveyState.selectedStyles}
                          referenceUrls={surveyState.referenceUrls}
                          onToggleStyle={handleToggleStyle}
                          onChangeReferenceUrl={handleChangeReferenceUrl}
                          onAddReferenceUrl={handleAddReferenceUrl}
                          onRemoveReferenceUrl={handleRemoveReferenceUrl}
                        />
                      </div>
                    </div>
                  )}

                  {step === 4 && (
                    <div className="space-y-6">
                      <section className="space-y-2.5">
                        <h2 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                          {SIMPLE_SIX_STEP_SURVEY.step4.addonsLabel}
                        </h2>
                        <StepChoiceList
                          mode="multi"
                          columns={2}
                          options={SIMPLE_SIX_STEP_SURVEY.step4.addons}
                          selectedIds={surveyState.selectedAddons}
                          onToggleMulti={handleToggleAddon}
                        />
                      </section>

                      <section className="space-y-2.5 pt-3 border-t border-slate-200/80 dark:border-zinc-800">
                        <h2 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                          {SIMPLE_SIX_STEP_SURVEY.step4.readinessLabel}
                        </h2>
                        <StepChoiceList
                          mode="single"
                          options={SIMPLE_SIX_STEP_SURVEY.step4.readiness}
                          selectedIds={
                            surveyState.contentReadiness ? [surveyState.contentReadiness] : []
                          }
                          onSelectSingle={handleSelectReadiness}
                        />
                      </section>
                    </div>
                  )}

                  {step === 5 && (
                    <StepScheduleBudget
                      timeline={surveyState.timeline}
                      budgetRange={surveyState.budgetRange}
                      onSelectTimeline={handleSelectTimeline}
                      onSelectBudget={handleSelectBudget}
                    />
                  )}

                  {step === 6 && (
                    <StepFinalContact
                      state={surveyState}
                      fieldErrors={contactErrors}
                      summaryRows={summaryRows}
                      onChangeField={handleChangeContactField}
                      onEditStep={(target) => goToStep(target)}
                    />
                  )}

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

          {/* 하단 미니멀 네비게이션 */}
          {!submittedReceipt && (
            <footer
              className={
                fullscreen
                  ? "px-5 sm:px-8 py-4 border-t border-slate-100 dark:border-zinc-900 bg-white/95 dark:bg-zinc-950/95 shrink-0 select-none"
                  : "px-5 py-3 border-t border-slate-100 dark:border-zinc-900 bg-white/95 dark:bg-zinc-950/95 flex items-center justify-between gap-3 shrink-0 select-none"
              }
            >
              <div
                className={
                  fullscreen
                    ? "max-w-xl mx-auto w-full flex items-center justify-between gap-3"
                    : "w-full flex items-center justify-between gap-3"
                }
              >
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={step <= 1 || isSubmitting}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 disabled:opacity-30 disabled:cursor-not-allowed px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-zinc-200 transition-colors cursor-pointer min-h-[40px]"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>이전</span>
                </button>

                {step < 6 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-xs sm:text-sm font-semibold shadow-xs transition-colors cursor-pointer min-h-[40px]"
                  >
                    <span>다음</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white px-4 py-2 text-xs sm:text-sm font-semibold shadow-xs transition-colors cursor-pointer min-h-[40px]"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>접수 중...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>{SIMPLE_SIX_STEP_SURVEY.step6.submitCta}</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </footer>
          )}
        </div>
      )}
    </div>
  )
}
