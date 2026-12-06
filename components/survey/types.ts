import type { BuildModeId, SurveyCategoryId } from "@/data/website-survey"
import type { InquiryBudgetRange, InquiryTimeline } from "@/lib/validations/inquiry"

/**
 * 0: 의뢰 분야 선택 ("어떤 작업을 의뢰하시겠어요?")
 * 1~10: 분야별 10단계 맞춤 질문
 */
export type SurveyStepNumber = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10

export interface UnifiedSurveyState {
  // 0단계: 의뢰 분야
  category: SurveyCategoryId | null

  // 1단계: 제작 방식 (A: 맞춤 신규 제작 / B: 기존 템플릿·리뉴얼)
  buildMode: BuildModeId | null

  // 2단계-A: 목적 및 유형 (+ 기타 직접 입력)
  purpose: string
  purposeOther: string

  // 2단계-B (홈페이지 제작 템플릿 커스텀 경로): 선택한 템플릿 ID
  selectedTemplateId: string

  // 3단계: 업종 및 비즈니스 소개
  brandName: string
  businessIntro: string

  // 4단계: 핵심 타겟 고객
  targetAudience: string

  // 5단계: 필요한 페이지 구성 / 제작 품목 (복수)
  selectedItems: string[]

  // 6단계: 필수 기능 / 옵션 (복수, 배타적 옵션 지원)
  selectedFeatures: string[]

  // 7단계: 선호하는 분위기 / 화풍 (복수) + 참고 URL (최대 2개, 선택)
  selectedStyles: string[]
  referenceUrls: string[]

  // 8단계: 보유 자료 현황
  contentReadiness: string

  // 9단계: 희망 일정 및 예상 예산
  timeline: InquiryTimeline | ""
  budgetRange: InquiryBudgetRange | ""

  // 10단계: 연락처 및 마무리
  name: string
  phone: string
  email: string
  additionalNote: string
  privacyAgreed: boolean
}

export const INITIAL_SURVEY_STATE: UnifiedSurveyState = {
  category: null,
  buildMode: null,
  purpose: "",
  purposeOther: "",
  selectedTemplateId: "",
  brandName: "",
  businessIntro: "",
  targetAudience: "",
  selectedItems: [],
  selectedFeatures: [],
  selectedStyles: [],
  referenceUrls: [""],
  contentReadiness: "",
  timeline: "",
  budgetRange: "",
  name: "",
  phone: "",
  email: "",
  additionalNote: "",
  privacyAgreed: false,
}
