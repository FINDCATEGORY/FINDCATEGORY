"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Film,
  Folder,
  Globe,
  Grid3x3,
  List,
  Loader2,
  Palette,
  PenTool,
  Send,
} from "lucide-react"
import { STUDIO_CONFIG } from "@/data/studio"
import {
  CATEGORY_SURVEY_CONFIGS,
  STEP_SHORT_LABELS,
  SURVEY_BUDGET_TIERS,
  SURVEY_ENTRY_CATEGORIES,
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
import { StepEntryCategory } from "@/components/survey/step-entry-category"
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

export interface ServiceSurveyShellProps {
  onClose?: () => void
  onOpenChatThread?: (threadId: string) => void
}

const TOTAL_QUESTION_STEPS = 10

const SIDEBAR_CATEGORY_ICONS: Record<
  SurveyCategoryId,
  { icon: typeof Globe; color: string }
> = {
  web: { icon: Globe, color: "text-blue-500" },
  design: { icon: Palette, color: "text-violet-500" },
  video: { icon: Film, color: "text-rose-500" },
  art: { icon: PenTool, color: "text-emerald-500" },
}

export function ServiceSurveyShell({
  onClose,
  onOpenChatThread,
}: ServiceSurveyShellProps) {
  const [step, setStep] = useState<SurveyStepNumber>(0)
  const [maxReachedStep, setMaxReachedStep] = useState<SurveyStepNumber>(0)
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [transitionDir, setTransitionDir] = useState<"forward" | "backward">("forward")
  const [surveyState, setSurveyState] = useState<UnifiedSurveyState>(INITIAL_SURVEY_STATE)
  const [honeypot, setHoneypot] = useState("")
  const [stepError, setStepError] = useState<string | null>(null)
  const [contactErrors, setContactErrors] = useState<FinalContactErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedReceipt, setSubmittedReceipt] = useState<SubmittedSurveyReceipt | null>(null)
  const mainScrollRef = useRef<HTMLElement>(null)

  const activeCategory: SurveyCategoryId = surveyState.category ?? "web"
  const activeConfig = CATEGORY_SURVEY_CONFIGS[activeCategory]
  const activeEntry = getSurveyCategoryEntry(activeCategory)
  const isTemplateGalleryStep =
    step === 2 &&
    activeCategory === "web" &&
    surveyState.buildMode === "template" &&
    Boolean(activeConfig.step2.hasTemplateGallery)

  const progressPercent = submittedReceipt
    ? 100
    : step === 0
      ? 0
      : Math.round((step / TOTAL_QUESTION_STEPS) * 100)

  useEffect(() => {
    mainScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" })
  }, [step, submittedReceipt])

  const goToStep = (nextStep: SurveyStepNumber) => {
    setTransitionDir(nextStep >= step ? "forward" : "backward")
    setStepError(null)
    setStep(nextStep)
    setMaxReachedStep((prev) => (nextStep > prev ? nextStep : prev))
  }

  // 분야 선택 상태 반영 공통 로직
  const applyCategorySelection = (categoryId: SurveyCategoryId) => {
    setStepError(null)
    const nextConfig = CATEGORY_SURVEY_CONFIGS[categoryId]
    setSurveyState((prev) => {
      if (prev.category === categoryId) return prev
      return {
        ...prev,
        category: categoryId,
        buildMode: null,
        purpose: "",
        purposeOther: "",
        selectedTemplateId: "",
        targetAudience: "",
        selectedItems: [...nextConfig.step5.defaultSelectedIds],
        selectedFeatures: [],
        selectedStyles: [],
        contentReadiness: "",
      }
    })
  }

  // 0단계: 폴더 단일 클릭 (선택만 하고 자동 이동하지 않음)
  const handleSelectEntryCategory = (categoryId: SurveyCategoryId) => {
    applyCategorySelection(categoryId)
  }

  // 0단계: 폴더 더블클릭 또는 사이드바에서 분야 클릭 시 해당 폴더 열기
  const handleOpenCategoryFolder = (categoryId: SurveyCategoryId) => {
    const isChangingCategory = surveyState.category !== categoryId
    applyCategorySelection(categoryId)
    setSubmittedReceipt(null)
    if (isChangingCategory) {
      setMaxReachedStep(1)
    }
    goToStep(1)
  }

  // 좌측 사이드바에서 "제작 문의 폴더(전체)" 클릭 시 0단계로 이동
  const handleGoToRootFolder = () => {
    if (isSubmitting) return
    setSubmittedReceipt(null)
    goToStep(0)
  }

  // 1단계: 제작 방식 선택 (A/B 분기)
  const handleSelectBuildMode = (mode: BuildModeId) => {
    setStepError(null)
    setSurveyState((prev) => ({
      ...prev,
      buildMode: mode,
      ...(mode === "custom" ? { selectedTemplateId: "" } : {}),
    }))
  }

  // 2단계-B: 템플릿 선택 → 추천 페이지·스타일 자동 반영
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

  // 2단계-A: 목적 선택
  const handleSelectPurpose = (purposeId: string, isOther?: boolean) => {
    setStepError(null)
    setSurveyState((prev) => ({
      ...prev,
      purpose: purposeId,
      ...(isOther ? {} : { purposeOther: "" }),
    }))
  }

  // 4단계: 핵심 타겟 선택
  const handleSelectTarget = (targetId: string) => {
    setStepError(null)
    setSurveyState((prev) => ({ ...prev, targetAudience: targetId }))
  }

  // 5단계: 필요한 구성 / 품목 (복수 선택)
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

  // 6단계: 필수 기능 / 옵션 (복수 선택 + 배타적 토글 지원)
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

  // 7단계: 분위기 / 화풍 (복수) 및 참고 URL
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

  // 8단계: 보유 자료 현황
  const handleSelectReadiness = (readinessId: string) => {
    setStepError(null)
    setSurveyState((prev) => ({ ...prev, contentReadiness: readinessId }))
  }

  // 9단계: 일정 & 예산
  const handleSelectTimeline = (timeline: InquiryTimeline) => {
    setStepError(null)
    setSurveyState((prev) => ({ ...prev, timeline }))
  }

  const handleSelectBudget = (budgetRange: InquiryBudgetRange) => {
    setStepError(null)
    setSurveyState((prev) => ({ ...prev, budgetRange }))
  }

  // 10단계: 연락처 필드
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

  // 단계별 유효성 검증
  const validateStep = (targetStep: SurveyStepNumber): string | null => {
    if (targetStep === 0 && !surveyState.category) {
      return "의뢰하실 작업 폴더를 먼저 선택해 주세요."
    }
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
    if (isSubmitting || step <= 0) return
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

  // 라벨 해석 헬퍼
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

  // 10단계 요약 카드용 행 데이터
  const summaryRows: SurveySummaryRow[] = useMemo(() => {
    return [
      { label: "의뢰 분야", value: activeEntry.title, editStep: 0 },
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
  }, [activeEntry.title, resolvedLabels, surveyState.brandName, surveyState.businessIntro])

  // 최종 제출 → 구조화된 AI 기획 브리프 생성 후 /api/inquiries 접수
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
    setSurveyState(INITIAL_SURVEY_STATE)
    setHoneypot("")
    setContactErrors({})
    setStepError(null)
    setSubmittedReceipt(null)
    setTransitionDir("backward")
    setStep(0)
    setMaxReachedStep(0)
  }

  // 현재 단계 제목 & 설명
  const currentTitleAndDesc = (() => {
    if (step === 0) {
      return {
        title: "어떤 작업을 의뢰하시겠어요?",
        description:
          "원하시는 작업 폴더를 선택한 뒤 '다음'을 눌러 주세요. (더블클릭으로도 바로 열 수 있어요)",
      }
    }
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

  // 하단 힌트 문구
  const footerHint = (() => {
    if (step === 0) {
      return surveyState.category
        ? `${activeEntry.title} 폴더 선택됨 · 다음 버튼을 눌러 주세요`
        : `${SURVEY_ENTRY_CATEGORIES.length}개 폴더 · 의뢰할 분야를 선택해 주세요`
    }
    if (step === 1 || step === 4 || step === 8) {
      return "항목을 선택한 뒤 하단의 '다음' 버튼을 눌러 주세요"
    }
    if (step === 2) {
      return isTemplateGalleryStep
        ? resolvedLabels.selectedTemplate
          ? `${resolvedLabels.selectedTemplate.name} 선택됨`
          : "템플릿을 선택한 뒤 다음을 눌러 주세요"
        : "목적을 선택한 뒤 다음을 눌러 주세요"
    }
    if (step === 5) {
      return surveyState.selectedItems.length > 0
        ? `${surveyState.selectedItems.length}개 항목 선택됨`
        : "1개 이상 선택해 주세요"
    }
    if (step === 6) {
      return surveyState.selectedFeatures.length > 0
        ? `${surveyState.selectedFeatures.length}개 선택됨`
        : "1개 이상 선택해 주세요"
    }
    if (step === 7) {
      return surveyState.selectedStyles.length > 0
        ? `분위기 ${surveyState.selectedStyles.length}개 선택됨`
        : "선호 분위기를 선택해 주세요"
    }
    if (step === 9) {
      const parts = [resolvedLabels.scheduleLabel, resolvedLabels.budgetLabel].filter(Boolean)
      return parts.length > 0 ? parts.join(" · ") : "일정과 예산을 선택해 주세요"
    }
    if (step === 10) return "연락처 입력 후 맞춤 견적서를 받아보세요"
    return `${step} / ${TOTAL_QUESTION_STEPS}`
  })()

  const stepHeaderLabel = isTemplateGalleryStep
    ? "템플릿 갤러리"
    : STEP_SHORT_LABELS[step] || ""

  return (
    <div className="w-full h-full flex flex-col landscape:flex-row md:flex-row bg-slate-50 dark:bg-zinc-950 font-sans select-none overflow-hidden text-slate-800 dark:text-zinc-100">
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

      {/* ───────────────── LEFT SIDEBAR (예전 Finder 좌측 사이드바 복원) ───────────────── */}
      <aside className="hidden landscape:flex md:flex w-52 lg:w-56 bg-slate-100/90 dark:bg-zinc-900/90 backdrop-blur-md border-r border-slate-200 dark:border-zinc-800 flex-col justify-between p-3 shrink-0 z-10 overflow-y-auto">
        <div className="space-y-5">
          {/* 1. 즐겨찾기 / 제작 문의 폴더 */}
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1.5 px-2.5">
              제작 문의
            </div>
            <nav className="flex flex-col space-y-0.5" aria-label="제작 문의 폴더 메뉴">
              <button
                type="button"
                onClick={handleGoToRootFolder}
                className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer w-full ${
                  step === 0 && !submittedReceipt
                    ? "bg-blue-600 text-white shadow-xs font-semibold"
                    : "text-slate-700 dark:text-zinc-200 hover:bg-slate-200/60 dark:hover:bg-zinc-800"
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <Folder
                    className={`w-4 h-4 shrink-0 ${
                      step === 0 && !submittedReceipt ? "text-white" : "text-blue-500"
                    }`}
                  />
                  <span className="truncate">전체 의뢰 폴더</span>
                </div>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
                    step === 0 && !submittedReceipt
                      ? "bg-white/20 text-white"
                      : "bg-slate-200/80 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400"
                  }`}
                >
                  {SURVEY_ENTRY_CATEGORIES.length}
                </span>
              </button>

              {SURVEY_ENTRY_CATEGORIES.map((cat) => {
                const meta = SIDEBAR_CATEGORY_ICONS[cat.id]
                const Icon = meta.icon
                const isActive = step > 0 && !submittedReceipt && surveyState.category === cat.id
                const isSelectedInRoot =
                  step === 0 && !submittedReceipt && surveyState.category === cat.id

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleOpenCategoryFolder(cat.id)}
                    className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer w-full ${
                      isActive
                        ? "bg-blue-600 text-white shadow-xs font-semibold"
                        : isSelectedInRoot
                          ? "bg-blue-100/80 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold"
                          : "text-slate-700 dark:text-zinc-200 hover:bg-slate-200/60 dark:hover:bg-zinc-800"
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? "text-white" : meta.color
                        }`}
                      />
                      <span className="truncate">{cat.title}</span>
                    </div>
                  </button>
                )
              })}
            </nav>
          </div>

          {/* 2. 진행 단계 목록 (폴더 진입 후 표시) */}
          {step > 0 && !submittedReceipt && (
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1.5 px-2.5">
                설문 단계 ({step}/{TOTAL_QUESTION_STEPS})
              </div>
              <div className="flex flex-col space-y-0.5">
                {Array.from({ length: TOTAL_QUESTION_STEPS }, (_, idx) => {
                  const s = (idx + 1) as SurveyStepNumber
                  const isCurrent = step === s
                  const isCompleted = s < step
                  const isAccessible = s <= maxReachedStep
                  const label =
                    s === 2 && activeCategory === "web" && surveyState.buildMode === "template"
                      ? "템플릿 갤러리"
                      : STEP_SHORT_LABELS[s]

                  return (
                    <button
                      key={s}
                      type="button"
                      disabled={!isAccessible || isSubmitting}
                      onClick={() => isAccessible && goToStep(s)}
                      className={`flex items-center gap-2 px-2.5 py-1 rounded-md text-xs transition-colors w-full text-left ${
                        isCurrent
                          ? "bg-blue-100 text-blue-700 dark:bg-blue-950/80 dark:text-blue-300 font-semibold cursor-pointer"
                          : isAccessible
                            ? "text-slate-600 dark:text-zinc-300 hover:bg-slate-200/60 dark:hover:bg-zinc-800 cursor-pointer"
                            : "text-slate-400/75 dark:text-zinc-600 cursor-not-allowed"
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                          isCurrent
                            ? "bg-blue-600 text-white"
                            : isCompleted
                              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                              : "bg-slate-200/80 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500"
                        }`}
                      >
                        {isCompleted ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : s}
                      </span>
                      <span className="truncate">{label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* 사이드바 하단 상태 표시 */}
        <div className="border-t border-slate-200 dark:border-zinc-800 pt-2.5 px-2 mt-4">
          <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-zinc-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="truncate">{STUDIO_CONFIG.responseSla}</span>
          </div>
        </div>
      </aside>

      {/* ───────────────── MOBILE TOP NAVIGATION BAR (모바일 세로 전용) ───────────────── */}
      <div className="flex landscape:hidden md:hidden items-center gap-1.5 overflow-x-auto scrollbar-none px-2.5 py-2 border-b border-slate-200 dark:border-zinc-800 bg-slate-100/90 dark:bg-zinc-900/90 shrink-0">
        <button
          type="button"
          onClick={handleGoToRootFolder}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            step === 0 && !submittedReceipt
              ? "bg-blue-600 text-white shadow-xs"
              : "bg-white/80 dark:bg-zinc-800/80 text-slate-700 dark:text-zinc-200"
          }`}
        >
          <Folder className="w-3.5 h-3.5" />
          <span>전체 폴더</span>
        </button>

        {SURVEY_ENTRY_CATEGORIES.map((cat) => {
          const meta = SIDEBAR_CATEGORY_ICONS[cat.id]
          const Icon = meta.icon
          const isActive = step > 0 && !submittedReceipt && surveyState.category === cat.id
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleOpenCategoryFolder(cat.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-white/80 dark:bg-zinc-800/80 text-slate-700 dark:text-zinc-200"
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? "text-white" : meta.color}`} />
              <span>{cat.shortTitle}</span>
            </button>
          )
        })}
      </div>

      {/* ───────────────── RIGHT MAIN VIEW (예전 Finder 우측 화면 복원) ───────────────── */}
      <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden bg-white dark:bg-zinc-900">
        {/* macOS Finder 정밀 툴바 */}
        <header className="shrink-0 bg-slate-50/75 dark:bg-zinc-900/70 backdrop-blur-md">
          <div className="h-11 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between px-3 md:px-4 gap-2">
            {/* 좌측: 뒤로/앞으로 + Finder 경로 브레드크럼 */}
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex items-center gap-0.5 shrink-0">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={step === 0 || isSubmitting || Boolean(submittedReceipt)}
                  className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-zinc-800 disabled:opacity-30 transition-colors cursor-pointer"
                  title="이전 단계"
                >
                  <ChevronLeft className="w-4 h-4 text-slate-600 dark:text-zinc-300" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={step >= 10 || isSubmitting || Boolean(submittedReceipt)}
                  className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-zinc-800 disabled:opacity-30 transition-colors cursor-pointer"
                  title="다음 단계"
                >
                  <ChevronRight className="w-4 h-4 text-slate-600 dark:text-zinc-300" />
                </button>
              </div>

              <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-zinc-400 min-w-0 truncate">
                <button
                  type="button"
                  onClick={handleGoToRootFolder}
                  className="hover:text-blue-600 font-medium transition-colors shrink-0 cursor-pointer"
                >
                  제작 문의
                </button>
                {submittedReceipt ? (
                  <>
                    <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                      접수 완료 ({submittedReceipt.inquiryId})
                    </span>
                  </>
                ) : step === 0 ? (
                  <>
                    <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
                    <span className="font-semibold text-slate-800 dark:text-zinc-100 truncate">
                      의뢰 분야 선택
                    </span>
                  </>
                ) : (
                  <>
                    <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
                    <button
                      type="button"
                      onClick={() => goToStep(1)}
                      className="hover:text-blue-600 font-medium transition-colors shrink-0 cursor-pointer hidden sm:inline"
                    >
                      {activeEntry.title}
                    </button>
                    <ChevronRight className="w-3 h-3 text-slate-400 shrink-0 hidden sm:inline" />
                    <span className="font-semibold text-slate-800 dark:text-zinc-100 truncate">
                      {step}단계 · {stepHeaderLabel}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* 우측: 0단계에서는 그리드/리스트 전환, 진행 중에는 진행률 표시 */}
            <div className="flex items-center gap-2 shrink-0">
              {step === 0 && !submittedReceipt ? (
                <div className="flex items-center bg-slate-200/60 dark:bg-zinc-800 rounded-lg p-0.5">
                  <button
                    type="button"
                    className={`p-1 rounded-md transition-colors cursor-pointer ${
                      viewMode === "grid"
                        ? "bg-white dark:bg-zinc-700 shadow-xs text-slate-800 dark:text-zinc-100"
                        : "text-slate-500"
                    }`}
                    onClick={() => setViewMode("grid")}
                    title="아이콘 보기"
                  >
                    <Grid3x3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    className={`p-1 rounded-md transition-colors cursor-pointer ${
                      viewMode === "list"
                        ? "bg-white dark:bg-zinc-700 shadow-xs text-slate-800 dark:text-zinc-100"
                        : "text-slate-500"
                    }`}
                    onClick={() => setViewMode("list")}
                    title="목록 보기"
                  >
                    <List className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 tabular-nums px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60">
                  {submittedReceipt ? "100%" : `${step} / ${TOTAL_QUESTION_STEPS}`}
                </span>
              )}
            </div>
          </div>

          {/* 1~10단계 진행률 바 */}
          {(step > 0 || submittedReceipt) && (
            <div
              role="progressbar"
              aria-valuenow={progressPercent}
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
          )}
        </header>

        {/* 우측 메인 스크롤 영역 */}
        <main
          ref={mainScrollRef}
          className="flex-1 overflow-y-auto px-4 sm:px-6 md:px-7 py-5 select-text"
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
                key={`${activeCategory}-${step}-${isTemplateGalleryStep ? "tpl" : "std"}`}
                className={`space-y-4 ${
                  transitionDir === "forward"
                    ? "animate-survey-forward"
                    : "animate-survey-backward"
                }`}
              >
                {/* 질문 헤더 */}
                <div className="space-y-1">
                  {step > 0 && (
                    <div className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                      Q{step}. {stepHeaderLabel}
                    </div>
                  )}
                  <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-zinc-50 leading-snug">
                    {currentTitleAndDesc.title}
                  </h1>
                  <p className="text-xs md:text-[13px] text-slate-500 dark:text-zinc-400 leading-relaxed">
                    {currentTitleAndDesc.description}
                  </p>
                </div>

                {/* Step 0: Finder 파란색 폴더 선택 화면 */}
                {step === 0 && (
                  <StepEntryCategory
                    selectedCategory={surveyState.category}
                    viewMode={viewMode}
                    onSelectCategory={handleSelectEntryCategory}
                    onOpenCategory={handleOpenCategoryFolder}
                  />
                )}

                {/* Step 1: 제작 방식 분기 (A / B) */}
                {step === 1 && (
                  <StepBuildMode
                    options={activeConfig.step1.options}
                    selectedMode={surveyState.buildMode}
                    onSelectMode={handleSelectBuildMode}
                    hasTemplateGallery={activeConfig.step2.hasTemplateGallery}
                  />
                )}

                {/* Step 2: 목적 및 유형 OR 홈페이지 템플릿 갤러리 (B 분기) */}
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

                {/* Step 3: 업종 및 비즈니스 소개 */}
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

                {/* Step 4: 핵심 타겟 고객 */}
                {step === 4 && (
                  <StepChoiceList
                    mode="single"
                    options={activeConfig.step4.options}
                    selectedIds={surveyState.targetAudience ? [surveyState.targetAudience] : []}
                    onSelectSingle={handleSelectTarget}
                  />
                )}

                {/* Step 5: 필요한 페이지 구성 / 제작 품목 (복수) */}
                {step === 5 && (
                  <StepChoiceList
                    mode="multi"
                    columns={2}
                    options={activeConfig.step5.options}
                    selectedIds={surveyState.selectedItems}
                    onToggleMulti={handleToggleItem}
                  />
                )}

                {/* Step 6: 필수 기능 / 옵션 (복수 + 배타적 옵션) */}
                {step === 6 && (
                  <StepChoiceList
                    mode="multi"
                    columns={2}
                    options={activeConfig.step6.options}
                    selectedIds={surveyState.selectedFeatures}
                    onToggleMulti={handleToggleFeature}
                  />
                )}

                {/* Step 7: 선호 분위기 / 화풍 + 참고 URL */}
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

                {/* Step 8: 보유 자료 현황 */}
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

                {/* Step 9: 희망 일정 및 예상 예산 */}
                {step === 9 && (
                  <StepScheduleBudget
                    timeline={surveyState.timeline}
                    budgetRange={surveyState.budgetRange}
                    onSelectTimeline={handleSelectTimeline}
                    onSelectBudget={handleSelectBudget}
                  />
                )}

                {/* Step 10: 연락처 및 마무리 전환 */}
                {step === 10 && (
                  <StepFinalContact
                    state={surveyState}
                    fieldErrors={contactErrors}
                    summaryRows={summaryRows}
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

        {/* ─── 하단 네비게이션 / 상태 바 ─── */}
        {!submittedReceipt && (
          <footer className="px-4 md:px-5 py-2.5 md:py-3 border-t border-slate-200/80 dark:border-zinc-800 bg-slate-50/85 dark:bg-zinc-900/75 backdrop-blur-md flex items-center justify-between gap-3 shrink-0 select-none">
            <button
              type="button"
              onClick={handlePrev}
              disabled={step === 0 || isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 disabled:opacity-35 disabled:cursor-not-allowed px-3.5 py-2 text-xs md:text-sm font-medium text-slate-700 dark:text-zinc-200 transition-colors cursor-pointer min-h-[40px] shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>이전</span>
            </button>

            <span className="hidden sm:inline text-[11px] font-medium text-slate-500 dark:text-zinc-400 truncate text-center">
              {footerHint}
            </span>

            {step < 10 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-xs md:text-sm font-semibold shadow-xs transition-colors cursor-pointer min-h-[40px] shrink-0"
              >
                <span>다음</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white px-4 py-2 text-xs md:text-sm font-semibold shadow-xs transition-colors cursor-pointer min-h-[40px] shrink-0"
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
    </div>
  )
}
