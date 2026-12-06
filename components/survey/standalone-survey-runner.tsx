"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { AlertCircle, ArrowLeft, ArrowRight, Loader2, Send } from "lucide-react"
import {
  CATEGORY_SURVEY_CONFIGS,
  STEP_SHORT_LABELS,
  SURVEY_BUDGET_TIERS,
  SURVEY_SCHEDULE_OPTIONS,
  getSurveyCategoryEntry,
  type BuildModeId,
  type SurveyCategoryId,
  type SurveyChoiceOption,
} from "@/data/website-survey"
import {
  getWebsiteTemplateById,
  type WebsiteTemplateItem,
} from "@/data/website-templates"
import {
  INITIAL_SURVEY_STATE,
  type SurveyStepNumber,
  type UnifiedSurveyState,
} from "@/components/survey/types"
import { StepBuildMode } from "@/components/survey/step-build-mode"
import { StepTemplateGallery } from "@/components/survey/step-template-gallery"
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
  InquiryRecord,
  InquiryTimeline,
} from "@/lib/validations/inquiry"
import { saveLocalInquiryReceipt } from "@/lib/inquiry-history"
import { saveClientChatSession } from "@/lib/client-chat-sessions"

export interface StandaloneSurveyRunnerProps {
  category: SurveyCategoryId
  onClose?: () => void
  onOpenChatThread?: (threadId: string) => void
}

const TOTAL_QUESTION_STEPS = 10

function createInitialStateForCategory(category: SurveyCategoryId): UnifiedSurveyState {
  const cfg = CATEGORY_SURVEY_CONFIGS[category]
  return {
    ...INITIAL_SURVEY_STATE,
    category,
    selectedItems: [...cfg.step5.defaultSelectedIds],
  }
}

export function StandaloneSurveyRunner({
  category,
  onClose,
  onOpenChatThread,
}: StandaloneSurveyRunnerProps) {
  const [step, setStep] = useState<SurveyStepNumber>(1)
  const [transitionDir, setTransitionDir] = useState<"forward" | "backward">("forward")
  const [surveyState, setSurveyState] = useState<UnifiedSurveyState>(() =>
    createInitialStateForCategory(category),
  )
  const [honeypot, setHoneypot] = useState("")
  const [stepError, setStepError] = useState<string | null>(null)
  const [contactErrors, setContactErrors] = useState<FinalContactErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedReceipt, setSubmittedReceipt] = useState<SubmittedSurveyReceipt | null>(null)
  const mainScrollRef = useRef<HTMLElement>(null)

  const activeConfig = CATEGORY_SURVEY_CONFIGS[category]
  const activeEntry = getSurveyCategoryEntry(category)
  const isTemplateGalleryStep =
    step === 2 &&
    category === "web" &&
    surveyState.buildMode === "template" &&
    Boolean(activeConfig.step2.hasTemplateGallery)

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

  const handleSelectBuildMode = (mode: BuildModeId) => {
    setStepError(null)
    setSurveyState((prev) => ({
      ...prev,
      buildMode: mode,
      ...(mode === "custom" ? { selectedTemplateId: "" } : {}),
    }))
  }

  const handleSelectTemplate = (template: WebsiteTemplateItem) => {
    setStepError(null)
    setSurveyState((prev) => ({
      ...prev,
      selectedTemplateId: template.id,
      purpose: template.categoryLabel,
      selectedItems:
        prev.selectedItems.length <= 1
          ? [...template.recommendedPages]
          : prev.selectedItems,
      selectedStyles:
        prev.selectedStyles.length === 0
          ? [...template.recommendedStyles]
          : prev.selectedStyles,
    }))
  }

  const handleSelectPurpose = (purposeId: string, isOther?: boolean) => {
    setStepError(null)
    setSurveyState((prev) => ({
      ...prev,
      purpose: purposeId,
      ...(isOther ? {} : { purposeOther: "" }),
    }))
  }

  const handleSelectTarget = (targetId: string) => {
    setStepError(null)
    setSurveyState((prev) => ({ ...prev, targetAudience: targetId }))
  }

  const handleToggleItem = (option: SurveyChoiceOption) => {
    setStepError(null)
    setSurveyState((prev) => {
      const exists = prev.selectedItems.includes(option.id)
      return {
        ...prev,
        selectedItems: exists
          ? prev.selectedItems.filter((id) => id !== option.id)
          : [...prev.selectedItems, option.id],
      }
    })
  }

  const handleToggleFeature = (option: SurveyChoiceOption) => {
    setStepError(null)
    setSurveyState((prev) => {
      const exists = prev.selectedFeatures.includes(option.id)
      if (option.exclusive) {
        return {
          ...prev,
          selectedFeatures: exists ? [] : [option.id],
        }
      }
      const exclusiveIds = new Set(
        activeConfig.step6.options.filter((o) => o.exclusive).map((o) => o.id),
      )
      const withoutExclusive = prev.selectedFeatures.filter((id) => !exclusiveIds.has(id))
      return {
        ...prev,
        selectedFeatures: exists
          ? withoutExclusive.filter((id) => id !== option.id)
          : [...withoutExclusive, option.id],
      }
    })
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
    if (targetStep === 1 && !surveyState.buildMode) {
      return "진행 방식을 선택해 주세요."
    }
    if (targetStep === 2) {
      if (isTemplateGalleryStep) {
        if (!surveyState.selectedTemplateId) {
          return "커스텀할 기본 템플릿을 하나 선택해 주세요."
        }
      } else {
        if (!surveyState.purpose) {
          return "가장 큰 목적을 하나 선택해 주세요."
        }
        const selectedPurposeOpt = activeConfig.step2.options.find(
          (o) => o.id === surveyState.purpose,
        )
        if (selectedPurposeOpt?.isOther && surveyState.purposeOther.trim().length < 2) {
          return "기타 목적을 2자 이상 직접 입력해 주세요."
        }
      }
    }
    if (targetStep === 3) {
      if (surveyState.brandName.trim().length < 1) {
        return "브랜드 또는 회사 이름을 입력해 주세요."
      }
      if (surveyState.businessIntro.trim().length < 4) {
        return "업종 및 주요 사업 내용을 간단히 입력해 주세요. (4자 이상)"
      }
    }
    if (targetStep === 4 && !surveyState.targetAudience) {
      return "핵심 타겟 고객을 선택해 주세요."
    }
    if (targetStep === 5 && surveyState.selectedItems.length === 0) {
      return "필요한 항목을 1개 이상 선택해 주세요."
    }
    if (targetStep === 6 && surveyState.selectedFeatures.length === 0) {
      return "필요한 기능 또는 기본 옵션을 1개 이상 선택해 주세요."
    }
    if (targetStep === 7) {
      if (surveyState.selectedStyles.length === 0) {
        return "선호하는 분위기를 1개 이상 선택해 주세요."
      }
      const hasInvalidUrl = surveyState.referenceUrls.some(
        (url) => url.trim().length > 0 && !isValidOptionalUrl(url),
      )
      if (hasInvalidUrl) {
        return "참고 URL 형식을 확인해 주세요. (예: example.com)"
      }
    }
    if (targetStep === 8 && !surveyState.contentReadiness) {
      return "보유 자료 준비 현황을 선택해 주세요."
    }
    if (targetStep === 9) {
      if (!surveyState.timeline) {
        return "희망 일정을 선택해 주세요."
      }
      if (!surveyState.budgetRange) {
        return "예상 예산 범위를 선택해 주세요."
      }
    }
    return null
  }

  const validateStep10Contact = (): boolean => {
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
    if (step === 7) {
      setSurveyState((prev) => ({
        ...prev,
        referenceUrls: prev.referenceUrls.map((u) =>
          u.trim() ? normalizeSurveyUrl(u) : "",
        ),
      }))
    }
    if (step < 10) {
      goToStep((step + 1) as SurveyStepNumber)
    }
  }

  const resolvedLabels = useMemo(() => {
    const buildModeOpt = activeConfig.step1.options.find(
      (o) => o.id === surveyState.buildMode,
    )
    const selectedTemplate = surveyState.selectedTemplateId
      ? getWebsiteTemplateById(surveyState.selectedTemplateId)
      : undefined
    const purposeOpt = activeConfig.step2.options.find(
      (o) => o.id === surveyState.purpose,
    )
    const purposeText = selectedTemplate
      ? `템플릿 커스텀 (${selectedTemplate.name})`
      : purposeOpt?.isOther
        ? `기타: ${surveyState.purposeOther.trim()}`
        : purposeOpt?.label || ""

    const targetText =
      activeConfig.step4.options.find((o) => o.id === surveyState.targetAudience)
        ?.label || ""

    const itemLabels = activeConfig.step5.options
      .filter((o) => surveyState.selectedItems.includes(o.id))
      .map((o) => o.label)

    const featureLabels = activeConfig.step6.options
      .filter((o) => surveyState.selectedFeatures.includes(o.id))
      .map((o) => o.label)

    const styleLabels = activeConfig.step7.styles
      .filter((o) => surveyState.selectedStyles.includes(o.id))
      .map((o) => o.label)

    const readinessText =
      activeConfig.step8.options.find((o) => o.id === surveyState.contentReadiness)
        ?.label || ""

    const scheduleLabel =
      SURVEY_SCHEDULE_OPTIONS.find((o) => o.id === surveyState.timeline)?.label || ""

    const budgetLabel =
      SURVEY_BUDGET_TIERS.find((o) => o.id === surveyState.budgetRange)?.label || ""

    const cleanedUrls = surveyState.referenceUrls
      .map((u) => normalizeSurveyUrl(u))
      .filter(Boolean)

    return {
      buildModeTitle: buildModeOpt ? `${buildModeOpt.code}. ${buildModeOpt.title}` : "",
      buildModeBadge: buildModeOpt?.badge || "",
      selectedTemplate,
      purposeText,
      targetText,
      itemLabels,
      featureLabels,
      styleLabels,
      readinessText,
      scheduleLabel,
      budgetLabel,
      cleanedUrls,
    }
  }, [activeConfig, surveyState])

  const summaryRows: SurveySummaryRow[] = useMemo(() => {
    return [
      {
        label: "제작 방식",
        value: resolvedLabels.buildModeTitle || "미선택",
        editStep: 1,
      },
      {
        label: resolvedLabels.selectedTemplate ? "선택 템플릿" : "제작 목적",
        value: resolvedLabels.selectedTemplate
          ? `${resolvedLabels.selectedTemplate.name} (${resolvedLabels.selectedTemplate.categoryLabel})`
          : resolvedLabels.purposeText || "미선택",
        editStep: 2,
      },
      {
        label: "브랜드 · 소개",
        value: [surveyState.brandName.trim(), surveyState.businessIntro.trim()]
          .filter(Boolean)
          .join(" / "),
        editStep: 3,
      },
      {
        label: "핵심 타겟",
        value: resolvedLabels.targetText || "미선택",
        editStep: 4,
      },
      {
        label: "필요 구성",
        value: resolvedLabels.itemLabels.join(", ") || "미선택",
        editStep: 5,
      },
      {
        label: "필수 기능 · 옵션",
        value: resolvedLabels.featureLabels.join(", ") || "미선택",
        editStep: 6,
      },
      {
        label: "분위기 · 참고",
        value: [
          resolvedLabels.styleLabels.join(", "),
          resolvedLabels.cleanedUrls.length > 0
            ? `URL: ${resolvedLabels.cleanedUrls.join(", ")}`
            : "",
        ]
          .filter(Boolean)
          .join(" · "),
        editStep: 7,
      },
      {
        label: "보유 자료",
        value: resolvedLabels.readinessText || "미선택",
        editStep: 8,
      },
      {
        label: "일정 · 예산",
        value: [resolvedLabels.scheduleLabel, resolvedLabels.budgetLabel]
          .filter(Boolean)
          .join(" / "),
        editStep: 9,
      },
    ]
  }, [resolvedLabels, surveyState.brandName, surveyState.businessIntro])

  const handleSubmit = async () => {
    if (isSubmitting) return
    if (!validateStep10Contact()) return

    const structuredMessageLines = [
      `[의뢰 분야] ${activeEntry.title}`,
      `[제작 방식] ${resolvedLabels.buildModeTitle}`,
      resolvedLabels.selectedTemplate
        ? `[선택 템플릿] ${resolvedLabels.selectedTemplate.name} (${resolvedLabels.selectedTemplate.categoryLabel})`
        : `[제작 목적] ${resolvedLabels.purposeText}`,
      `[브랜드/사업 소개] ${surveyState.brandName.trim()} — ${surveyState.businessIntro.trim()}`,
      `[핵심 타겟] ${resolvedLabels.targetText}`,
      `[필요 구성] ${resolvedLabels.itemLabels.join(", ")}`,
      `[필수 기능/옵션] ${resolvedLabels.featureLabels.join(", ")}`,
      `[선호 분위기] ${resolvedLabels.styleLabels.join(", ")}`,
      resolvedLabels.cleanedUrls.length > 0
        ? `[참고 사이트] ${resolvedLabels.cleanedUrls.join(", ")}`
        : null,
      `[보유 자료 현황] ${resolvedLabels.readinessText}`,
      `[희망 일정 / 예산] ${resolvedLabels.scheduleLabel} / ${resolvedLabels.budgetLabel}`,
      surveyState.additionalNote.trim()
        ? `[추가 전달사항] ${surveyState.additionalNote.trim()}`
        : null,
    ].filter((line): line is string => Boolean(line))

    const structuredMessage = structuredMessageLines.join("\n")
    const selectedPlanRaw = [
      activeEntry.title,
      resolvedLabels.buildModeBadge,
      resolvedLabels.selectedTemplate?.name || resolvedLabels.purposeText,
    ]
      .filter(Boolean)
      .join(" · ")
    const selectedPlan =
      selectedPlanRaw.length > 195
        ? `${selectedPlanRaw.slice(0, 192)}...`
        : selectedPlanRaw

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
          projectType: activeEntry.projectType,
          serviceCategories: [activeEntry.title],
          serviceSubcategories: resolvedLabels.itemLabels.slice(0, 20),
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
        serviceCategories: [activeEntry.title],
        serviceSubcategories: resolvedLabels.itemLabels,
        buildModeLabel: resolvedLabels.buildModeBadge || undefined,
        selectedTemplateName: resolvedLabels.selectedTemplate?.name,
        budgetLabel: resolvedLabels.budgetLabel || "견적 상담 후 결정",
        timelineLabel: resolvedLabels.scheduleLabel || "일정 협의 가능",
        clientName: surveyState.name.trim(),
        clientCompany: surveyState.brandName.trim() || undefined,
        clientEmail: surveyState.email.trim(),
      }
      setSubmittedReceipt(receipt)

      showNotification({
        app: "Finder",
        iconType: "finder",
        title: `맞춤 제작 문의가 접수되었습니다 (${receipt.inquiryId})`,
        message: `${activeEntry.title} 의뢰와 기획안이 등록되었으며 전용 1:1 상담방이 개설되었습니다.`,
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
    setSurveyState(createInitialStateForCategory(category))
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
        title: activeConfig.step1.question,
        description: activeConfig.step1.description,
      }
    }
    if (step === 2) {
      if (isTemplateGalleryStep) {
        return {
          title: "마음에 드는 기본 템플릿을 골라주세요",
          description:
            "검증된 레이아웃 중 원하는 템플릿을 선택한 뒤 '다음'을 눌러 3단계로 이동해 주세요.",
        }
      }
      return {
        title: activeConfig.step2.question,
        description: activeConfig.step2.description,
      }
    }
    if (step === 3) {
      return {
        title: activeConfig.step3.question,
        description: activeConfig.step3.description,
      }
    }
    if (step === 4) {
      return {
        title: activeConfig.step4.question,
        description: activeConfig.step4.description,
      }
    }
    if (step === 5) {
      return {
        title: activeConfig.step5.question,
        description: activeConfig.step5.description,
      }
    }
    if (step === 6) {
      return {
        title: activeConfig.step6.question,
        description: activeConfig.step6.description,
      }
    }
    if (step === 7) {
      return {
        title: activeConfig.step7.question,
        description: activeConfig.step7.description,
      }
    }
    if (step === 8) {
      return {
        title: activeConfig.step8.question,
        description: activeConfig.step8.description,
      }
    }
    if (step === 9) {
      return {
        title: activeConfig.step9.question,
        description: activeConfig.step9.description,
      }
    }
    return {
      title: activeConfig.step10.question,
      description: activeConfig.step10.description,
    }
  })()

  const stepHeaderLabel = isTemplateGalleryStep
    ? "템플릿 갤러리"
    : STEP_SHORT_LABELS[step] || ""

  return (
    <div className="w-full h-full flex flex-col bg-white dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 font-sans overflow-hidden">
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

      {/* 본문 스크롤 영역 (사이드바·툴바 없는 순수 설문 화면) */}
      <main
        ref={mainScrollRef}
        className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 sm:py-6 select-text"
      >
        <div className="max-w-xl mx-auto">
          {submittedReceipt ? (
            <SurveyCompleteView
              receipt={submittedReceipt}
              onOpenChatThread={onOpenChatThread}
              onResetSurvey={handleResetSurvey}
              onClose={onClose}
            />
          ) : (
            <div
              key={`${category}-${step}-${isTemplateGalleryStep ? "tpl" : "std"}`}
              className={`space-y-4 ${
                transitionDir === "forward"
                  ? "animate-survey-forward"
                  : "animate-survey-backward"
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-medium text-slate-400 dark:text-zinc-500">
                  <span className="font-semibold text-blue-600 dark:text-blue-400">
                    Q{step}. {stepHeaderLabel}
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
                <StepBuildMode
                  options={activeConfig.step1.options}
                  selectedMode={surveyState.buildMode}
                  onSelectMode={handleSelectBuildMode}
                  hasTemplateGallery={activeConfig.step2.hasTemplateGallery}
                />
              )}

              {step === 2 &&
                (isTemplateGalleryStep ? (
                  <StepTemplateGallery
                    selectedTemplateId={surveyState.selectedTemplateId}
                    onSelectTemplate={handleSelectTemplate}
                  />
                ) : (
                  <StepChoiceList
                    mode="single"
                    options={activeConfig.step2.options}
                    selectedIds={surveyState.purpose ? [surveyState.purpose] : []}
                    onSelectSingle={handleSelectPurpose}
                    otherValue={surveyState.purposeOther}
                    otherPlaceholder={activeConfig.step2.otherPlaceholder}
                    onChangeOtherValue={(val) => {
                      setStepError(null)
                      setSurveyState((prev) => ({ ...prev, purposeOther: val }))
                    }}
                  />
                ))}

              {step === 3 && (
                <StepBusinessIntro
                  config={activeConfig.step3}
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

              {step === 4 && (
                <StepChoiceList
                  mode="single"
                  options={activeConfig.step4.options}
                  selectedIds={surveyState.targetAudience ? [surveyState.targetAudience] : []}
                  onSelectSingle={handleSelectTarget}
                />
              )}

              {step === 5 && (
                <StepChoiceList
                  mode="multi"
                  columns={2}
                  options={activeConfig.step5.options}
                  selectedIds={surveyState.selectedItems}
                  onToggleMulti={handleToggleItem}
                />
              )}

              {step === 6 && (
                <StepChoiceList
                  mode="multi"
                  columns={2}
                  options={activeConfig.step6.options}
                  selectedIds={surveyState.selectedFeatures}
                  onToggleMulti={handleToggleFeature}
                />
              )}

              {step === 7 && (
                <StepStyleReference
                  config={activeConfig.step7}
                  selectedStyles={surveyState.selectedStyles}
                  referenceUrls={surveyState.referenceUrls}
                  onToggleStyle={handleToggleStyle}
                  onChangeReferenceUrl={handleChangeReferenceUrl}
                  onAddReferenceUrl={handleAddReferenceUrl}
                  onRemoveReferenceUrl={handleRemoveReferenceUrl}
                />
              )}

              {step === 8 && (
                <StepChoiceList
                  mode="single"
                  options={activeConfig.step8.options}
                  selectedIds={
                    surveyState.contentReadiness ? [surveyState.contentReadiness] : []
                  }
                  onSelectSingle={handleSelectReadiness}
                />
              )}

              {step === 9 && (
                <StepScheduleBudget
                  timeline={surveyState.timeline}
                  budgetRange={surveyState.budgetRange}
                  onSelectTimeline={handleSelectTimeline}
                  onSelectBudget={handleSelectBudget}
                />
              )}

              {step === 10 && (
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
        <footer className="px-5 py-3 border-t border-slate-100 dark:border-zinc-900 bg-white/95 dark:bg-zinc-950/95 flex items-center justify-between gap-3 shrink-0 select-none">
          <button
            type="button"
            onClick={handlePrev}
            disabled={step <= 1 || isSubmitting}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 disabled:opacity-30 disabled:cursor-not-allowed px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-zinc-200 transition-colors cursor-pointer min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>이전</span>
          </button>

          {step < 10 ? (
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
                  <span>{activeConfig.step10.submitCta}</span>
                </>
              )}
            </button>
          )}
        </footer>
      )}
    </div>
  )
}
