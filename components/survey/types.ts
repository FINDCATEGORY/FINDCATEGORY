import type { SurveyTrackId } from "@/data/website-survey"
import type { InquiryBudgetRange, InquiryTimeline } from "@/lib/validations/inquiry"

/**
 * 1~6: 단일 6단계 제작 문의 설문
 * 1: 작업 범위 / 2: 브랜드 소개 / 3: 목적·분위기·참고 URL
 * 4: 같이 필요한 것·준비 상태 / 5: 희망 일정·예산 / 6: 연락처·요청
 */
export type SurveyStepNumber = 1 | 2 | 3 | 4 | 5 | 6

export interface UnifiedSurveyState {
  // 1단계: 작업 범위
  track: SurveyTrackId | null

  // 2단계: 브랜드명 & 하는 일
  brandName: string
  businessIntro: string

  // 3단계: 제작 목적 + 원하는 분위기 + 참고 URL (선택)
  purpose: string
  selectedStyles: string[]
  referenceUrls: string[]

  // 4단계: 같이 필요한 것 (복수) + 준비 상태 (단일)
  selectedAddons: string[]
  contentReadiness: string

  // 5단계: 희망 일정 + 예산
  timeline: InquiryTimeline | ""
  budgetRange: InquiryBudgetRange | ""

  // 6단계: 연락처 + 더 하고 싶은 말씀 + 동의
  name: string
  phone: string
  email: string
  additionalNote: string
  privacyAgreed: boolean
}

export const INITIAL_SURVEY_STATE: UnifiedSurveyState = {
  track: null,
  brandName: "",
  businessIntro: "",
  purpose: "",
  selectedStyles: [],
  referenceUrls: [""],
  selectedAddons: [],
  contentReadiness: "",
  timeline: "",
  budgetRange: "",
  name: "",
  phone: "",
  email: "",
  additionalNote: "",
  privacyAgreed: false,
}
