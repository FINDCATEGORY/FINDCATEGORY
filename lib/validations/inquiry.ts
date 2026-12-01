import { z } from "zod"

export const PROJECT_TYPES = [
  "brand",
  "landing",
  "saas",
  "commerce",
  "renewal",
  "other",
] as const

export const BUDGET_RANGES = [
  "under-300",
  "300-700",
  "700-1500",
  "over-1500",
  "undecided",
] as const

export const TIMELINE_OPTIONS = [
  "within-1m",
  "1-2m",
  "3m-plus",
  "flexible",
] as const

export type InquiryProjectType = (typeof PROJECT_TYPES)[number]
export type InquiryBudgetRange = (typeof BUDGET_RANGES)[number]
export type InquiryTimeline = (typeof TIMELINE_OPTIONS)[number]

export const PROJECT_TYPE_LABELS: Record<InquiryProjectType, string> = {
  brand: "기업 · 브랜드 웹사이트",
  landing: "고전환 랜딩페이지",
  saas: "SaaS · 웹앱 인터페이스",
  commerce: "이커머스 스토어",
  renewal: "기존 사이트 리뉴얼",
  other: "기타 문의",
}

export const BUDGET_RANGE_LABELS: Record<InquiryBudgetRange, string> = {
  "under-300": "300만원 미만",
  "300-700": "300만 – 700만원",
  "700-1500": "700만 – 1,500만원",
  "over-1500": "1,500만원 이상",
  undecided: "상담 후 결정",
}

export const TIMELINE_LABELS: Record<InquiryTimeline, string> = {
  "within-1m": "1개월 이내 (빠른 런칭)",
  "1-2m": "1 – 2개월 이내",
  "3m-plus": "3개월 이상 여유 있음",
  flexible: "일정 협의 가능",
}

export const inquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "담당자명을 2자 이상 입력해 주세요.")
    .max(60, "담당자명은 60자 이내로 입력해 주세요."),
  company: z
    .string()
    .trim()
    .max(80, "회사/브랜드명은 80자 이내로 입력해 주세요.")
    .optional()
    .or(z.literal("")),
  email: z
    .string()
    .trim()
    .email("올바른 이메일 주소를 입력해 주세요."),
  phone: z
    .string()
    .trim()
    .max(30, "연락처는 30자 이내로 입력해 주세요.")
    .optional()
    .or(z.literal("")),
  projectType: z.enum(PROJECT_TYPES),
  budgetRange: z.enum(BUDGET_RANGES),
  timeline: z.enum(TIMELINE_OPTIONS).default("flexible"),
  selectedPlan: z.string().trim().max(200).optional().or(z.literal("")),
  referenceUrl: z
    .string()
    .trim()
    .max(300, "참고 URL은 300자 이내로 입력해 주세요.")
    .refine(
      (val) => {
        if (!val) return true
        try {
          const normalized = val.startsWith("http://") || val.startsWith("https://")
            ? val
            : `https://${val}`
          const parsed = new URL(normalized)
          return parsed.hostname.includes(".")
        } catch {
          return false
        }
      },
      { message: "유효한 웹사이트 주소(예: example.com)를 입력해 주세요." },
    )
    .optional()
    .or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(10, "프로젝트 내용을 최소 10자 이상 작성해 주세요.")
    .max(3000, "프로젝트 내용은 3,000자 이내로 작성해 주세요."),
  privacyAgreed: z.boolean().refine((val) => val === true, {
    message: "개인정보 수집 및 이용에 동의해 주세요.",
  }),
  // Honeypot anti-spam field (must remain empty)
  website: z.string().max(100).optional().or(z.literal("")),
})

export type InquiryFormValues = z.infer<typeof inquirySchema>

export interface InquiryRecord {
  id: string
  createdAt: string
  name: string
  company?: string
  email: string
  phone?: string
  projectType: InquiryProjectType
  budgetRange: InquiryBudgetRange
  timeline: InquiryTimeline
  selectedPlan?: string
  referenceUrl?: string
  message: string
}
