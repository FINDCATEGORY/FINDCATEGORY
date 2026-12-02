import type { InquiryFormValues } from "@/lib/validations/inquiry"

export type ContactWizardStepId =
  | "projectType"
  | "budgetRange"
  | "timeline"
  | "message"
  | "referenceUrl"
  | "name"
  | "company"
  | "email"
  | "phone"
  | "review"

export interface ContactWizardStepMeta {
  id: ContactWizardStepId
  stepNumber: number
  label: string
  question: string
  description: string
  fieldName?: keyof InquiryFormValues
  optional?: boolean
}

export const CONTACT_WIZARD_STEPS: ContactWizardStepMeta[] = [
  {
    id: "projectType",
    stepNumber: 1,
    label: "서비스 선택",
    question: "어떤 서비스를 의뢰하고 싶으신가요?",
    description: "원하시는 항목을 선택한 뒤 아래 다음 버튼을 눌러 주세요.",
    fieldName: "projectType",
  },
  {
    id: "budgetRange",
    stepNumber: 2,
    label: "예상 예산",
    question: "예상하고 계신 예산 범위는 어느 정도인가요?",
    description: "정확하지 않아도 괜찮습니다. 대략적인 범위를 선택해 주세요.",
    fieldName: "budgetRange",
  },
  {
    id: "timeline",
    stepNumber: 3,
    label: "희망 일정",
    question: "희망하시는 완료(오픈) 일정이 있으신가요?",
    description: "일정에 맞춰 제작 범위와 마일스톤을 제안해 드립니다.",
    fieldName: "timeline",
  },
  {
    id: "message",
    stepNumber: 4,
    label: "프로젝트 설명",
    question: "프로젝트에 대해 자유롭게 들려주세요",
    description: "제작 목적, 원하시는 분위기, 꼭 필요한 기능 등을 편하게 적어주세요.",
    fieldName: "message",
  },
  {
    id: "referenceUrl",
    stepNumber: 5,
    label: "참고 URL",
    question: "참고할 사이트나 현재 운영 중인 주소가 있나요?",
    description: "없으시면 아래 건너뛰기 버튼을 눌러 바로 넘어가셔도 됩니다.",
    fieldName: "referenceUrl",
    optional: true,
  },
  {
    id: "name",
    stepNumber: 6,
    label: "담당자명",
    question: "담당자님 성함을 알려주세요",
    description: "상담 안내 및 1:1 대화방에서 사용할 성함입니다.",
    fieldName: "name",
  },
  {
    id: "company",
    stepNumber: 7,
    label: "회사 · 브랜드명",
    question: "소속된 회사나 브랜드명이 있으신가요?",
    description: "개인 프로젝트라면 건너뛰셔도 괜찮습니다.",
    fieldName: "company",
    optional: true,
  },
  {
    id: "email",
    stepNumber: 8,
    label: "이메일",
    question: "회신받으실 이메일 주소를 입력해 주세요",
    description: "맞춤 제안서 회신 및 1:1 상담방 재접속 인증에 사용됩니다.",
    fieldName: "email",
  },
  {
    id: "phone",
    stepNumber: 9,
    label: "연락처",
    question: "빠르게 연락 가능한 전화번호를 남겨주시겠어요?",
    description: "이메일 상담만 원하시면 건너뛰셔도 됩니다.",
    fieldName: "phone",
    optional: true,
  },
  {
    id: "review",
    stepNumber: 10,
    label: "최종 확인",
    question: "입력하신 내용을 확인하고 문의를 접수해 주세요",
    description: "수정이 필요한 항목은 옆의 수정 버튼을 눌러 바로 고칠 수 있습니다.",
  },
]

export const BUDGET_DESCRIPTIONS: Record<string, string> = {
  "under-300": "간단한 랜딩 · 소규모 디자인/드로잉/영상 작업",
  "300-700": "브랜드 웹사이트 · 다중 페이지 · 맞춤 패키지",
  "700-1500": "고급 인터랙션 · 기능 연동 · 통합 브랜딩/영상",
  "over-1500": "대규모 플랫폼 · 커스텀 웹앱 · 풀 프로덕션",
  undecided: "상담을 통해 적정 범위와 견적을 함께 정합니다",
}

export const TIMELINE_DESCRIPTIONS: Record<string, string> = {
  "within-1m": "핵심 범위 중심으로 빠르게 제작을 진행합니다",
  "1-2m": "가장 표준적인 기획 · 디자인 · 개발 일정입니다",
  "3m-plus": "충분한 리서치와 완성도를 확보하며 진행합니다",
  flexible: "스튜디오와 협의해 최적의 일정을 조율합니다",
}
