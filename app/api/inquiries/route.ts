import { NextResponse } from "next/server"
import { inquirySchema, type InquiryRecord } from "@/lib/validations/inquiry"
import { saveInquiryRecord } from "@/lib/inquiry-storage"
import { notifyNewInquiry } from "@/lib/inquiry-notifier"
import { createChatThread } from "@/lib/chat-storage"

export const dynamic = "force-dynamic"

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000 // 10 minutes
const RATE_LIMIT_MAX_REQUESTS = 5
const ipRequestMap = new Map<string, number[]>()

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")
  if (forwarded) {
    return forwarded.split(",")[0].trim()
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown"
}

function isRateLimited(ip: string, now: number): boolean {
  const history = (ipRequestMap.get(ip) || []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS)
  if (history.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipRequestMap.set(ip, history)
    return true
  }
  history.push(now)
  ipRequestMap.set(ip, history)
  return false
}

function generateInquiryId(now: Date): string {
  const yyyy = now.getFullYear()
  const mm = String(now.getMonth() + 1).padStart(2, "0")
  const dd = String(now.getDate()).padStart(2, "0")
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `INQ-${yyyy}${mm}${dd}-${rand}`
}

function normalizeUrl(raw?: string): string | undefined {
  const trimmed = (raw || "").trim()
  if (!trimmed) return undefined
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed
  }
  return `https://${trimmed}`
}

export async function POST(request: Request) {
  const nowMs = Date.now()
  const ip = getClientIp(request)

  if (isRateLimited(ip, nowMs)) {
    return NextResponse.json(
      {
        ok: false,
        error: "짧은 시간에 너무 많은 문의가 접수되었습니다. 잠시 후 다시 시도해 주세요.",
      },
      { status: 429 },
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { ok: false, error: "요청 형식이 올바르지 않습니다." },
      { status: 400 },
    )
  }

  const parsed = inquirySchema.safeParse(body)
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] || "form")
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message
      }
    }
    return NextResponse.json(
      {
        ok: false,
        error: "입력하신 항목을 다시 확인해 주세요.",
        fieldErrors,
      },
      { status: 400 },
    )
  }

  const data = parsed.data

  // Honeypot anti-spam check: silently return success without storing or notifying
  if (data.website && data.website.trim().length > 0) {
    return NextResponse.json(
      {
        ok: true,
        inquiryId: generateInquiryId(new Date(nowMs)),
        createdAt: new Date(nowMs).toISOString(),
      },
      { status: 201 },
    )
  }

  const now = new Date(nowMs)
  const record: InquiryRecord = {
    id: generateInquiryId(now),
    createdAt: now.toISOString(),
    name: data.name,
    company: data.company || undefined,
    email: data.email,
    phone: data.phone || undefined,
    projectType: data.projectType,
    serviceCategories:
      data.serviceCategories && data.serviceCategories.length > 0
        ? data.serviceCategories
        : undefined,
    serviceSubcategories:
      data.serviceSubcategories && data.serviceSubcategories.length > 0
        ? data.serviceSubcategories
        : undefined,
    budgetRange: data.budgetRange,
    timeline: data.timeline,
    targetDate: data.targetDate || undefined,
    selectedPlan: data.selectedPlan || undefined,
    referenceUrl: normalizeUrl(data.referenceUrl),
    message: data.message,
  }

  const [storageResult, notifyResult, chatCreated] = await Promise.all([
    saveInquiryRecord(record),
    notifyNewInquiry(record),
    createChatThread({
      inquiryId: record.id,
      clientName: record.name,
      clientCompany: record.company,
      clientEmail: record.email,
      clientPhone: record.phone,
      projectType: record.projectType,
      serviceCategories: record.serviceCategories,
      serviceSubcategories: record.serviceSubcategories,
      budgetRange: record.budgetRange,
      targetDate: record.targetDate,
      selectedPlan: record.selectedPlan,
      referenceUrl: record.referenceUrl,
      message: record.message,
    }),
  ])

  return NextResponse.json(
    {
      ok: true,
      inquiryId: record.id,
      createdAt: record.createdAt,
      record,
      threadId: chatCreated.thread.id,
      accessToken: chatCreated.accessToken,
      storage: storageResult.provider,
      notifiedChannels: notifyResult.channels,
    },
    { status: 201 },
  )
}
