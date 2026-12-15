import { z } from "zod"

export const PROJECT_TYPES = [
  "ai-web",
  "design",
  "art-drawing",
  "video",
] as const

export const BUDGET_RANGES = [
  "under-300",
  "300-700",
  "700-1500",
  "over-1500",
  "undecided",
] as const

export const ALL_BUDGET_RANGES = [
  "starter-250",
  "growth-550",
  "custom-1000",
  "branding-only",
  "under-50",
  "50-100",
  "100-300",
  "over-300",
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

export const ALL_TIMELINE_OPTIONS = [
  "within-1w",
  "2-3w",
  "over-1m",
  "within-1m",
  "1-2m",
  "3m-plus",
  "flexible",
] as const

export type InquiryProjectType = (typeof PROJECT_TYPES)[number]
export type InquiryBudgetRange = (typeof ALL_BUDGET_RANGES)[number]
export type InquiryTimeline = (typeof ALL_TIMELINE_OPTIONS)[number]

export const PROJECT_TYPE_LABELS: Record<InquiryProjectType, string> = {
  "ai-web": "AI 웹페이지 제작",
  design: "디자인",
  "art-drawing": "아트드로잉",
  video: "영상촬영 및 편집",
}

const LEGACY_PROJECT_TYPE_LABELS: Record<string, string> = {
  brand: "AI 웹페이지 제작",
  landing: "AI 웹페이지 제작",
  saas: "AI 웹페이지 제작",
  commerce: "AI 웹페이지 제작",
  renewal: "디자인",
  other: "기타 문의",
}

export function getProjectTypeLabel(type: string): string {
  return (
    PROJECT_TYPE_LABELS[type as InquiryProjectType] ||
    LEGACY_PROJECT_TYPE_LABELS[type] ||
    type
  )
}

export const BUDGET_RANGE_LABELS: Record<InquiryBudgetRange, string> = {
  "starter-250": "250만 원~",
  "growth-550": "550만 원~",
  "custom-1000": "1,000만 원~",
  "branding-only": "브랜딩 단독",
  "under-50": "50만 원 미만",
  "50-100": "50만~100만 원",
  "100-300": "100만~300만 원",
  "over-300": "300만 원 이상",
  "under-300": "300만원 미만",
  "300-700": "300만 – 700만원",
  "700-1500": "700만 – 1,500만원",
  "over-1500": "1,500만원 이상",
  undecided: "잘 모르겠어요 (상담 후 결정)",
}

export const TIMELINE_LABELS: Record<InquiryTimeline, string> = {
  "within-1w": "1주 이내 (빠른 제작)",
  "2-3w": "2~3주 이내",
  "over-1m": "1개월 이상",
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
  serviceCategories: z.array(z.string().trim().min(1).max(60)).max(10).optional(),
  serviceSubcategories: z.array(z.string().trim().min(1).max(80)).max(20).optional(),
  budgetRange: z.enum(ALL_BUDGET_RANGES),
  timeline: z.enum(ALL_TIMELINE_OPTIONS).default("flexible"),
  targetDate: z.string().trim().max(30).optional().or(z.literal("")),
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
  serviceCategories?: string[]
  serviceSubcategories?: string[]
  budgetRange: InquiryBudgetRange
  timeline: InquiryTimeline
  targetDate?: string
  selectedPlan?: string
  referenceUrl?: string
  message: string
}
