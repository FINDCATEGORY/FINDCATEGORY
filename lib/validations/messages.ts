import { z } from "zod"
import {
  BUDGET_RANGES,
  PROJECT_TYPES,
  type InquiryBudgetRange,
  type InquiryProjectType,
} from "@/lib/validations/inquiry"

export const THREAD_STATUSES = [
  "new",
  "in_progress",
  "completed",
  "archived",
] as const

export type ChatThreadStatus = (typeof THREAD_STATUSES)[number]
export type ChatSenderRole = "client" | "admin" | "system"

export const THREAD_STATUS_LABELS: Record<ChatThreadStatus, string> = {
  new: "신규 문의",
  in_progress: "상담 진행중",
  completed: "상담 완료",
  archived: "보관됨",
}

export const THREAD_STATUS_STYLES: Record<ChatThreadStatus, string> = {
  new: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30",
  in_progress: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30",
  completed: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  archived: "bg-slate-500/10 text-slate-500 dark:text-zinc-400 border-slate-500/30",
}

export interface ChatThreadPublic {
  id: string
  inquiryId: string
  clientName: string
  clientCompany?: string
  clientEmail: string
  clientPhone?: string
  projectType: InquiryProjectType
  budgetRange: InquiryBudgetRange
  selectedPlan?: string
  referenceUrl?: string
  initialSummary: string
  status: ChatThreadStatus
  unreadByAdmin: number
  unreadByClient: number
  lastMessagePreview: string
  lastMessageAt: string
  createdAt: string
}

export interface ChatThreadStored extends ChatThreadPublic {
  accessTokenHash: string
}

export interface ChatMessageRecord {
  id: string
  threadId: string
  senderRole: ChatSenderRole
  senderName: string
  content: string
  isRead: boolean
  createdAt: string
}

export const createQuickThreadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "성함을 2자 이상 입력해 주세요.")
    .max(60, "성함은 60자 이내로 입력해 주세요."),
  company: z.string().trim().max(80).optional().or(z.literal("")),
  email: z.string().trim().email("올바른 이메일 주소를 입력해 주세요."),
  projectType: z.enum(PROJECT_TYPES).default("ai-web"),
  budgetRange: z.enum(BUDGET_RANGES).default("undecided"),
  message: z
    .string()
    .trim()
    .min(5, "상담 내용을 5자 이상 입력해 주세요.")
    .max(2000, "상담 내용은 2,000자 이내로 입력해 주세요."),
})

export const verifyThreadSchema = z.object({
  inquiryId: z
    .string()
    .trim()
    .min(4, "접수번호를 입력해 주세요.")
    .max(40),
  email: z.string().trim().email("문의 시 입력하신 이메일 주소를 입력해 주세요."),
})

export const sendChatMessageSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "메시지를 입력해 주세요.")
    .max(2000, "메시지는 2,000자 이내로 입력해 주세요."),
})

export const updateThreadStatusSchema = z.object({
  status: z.enum(THREAD_STATUSES),
})

export const adminLoginSchema = z.object({
  username: z.string().trim().min(1, "관리자 아이디를 입력해 주세요."),
  password: z.string().min(1, "관리자 비밀번호를 입력해 주세요."),
})
