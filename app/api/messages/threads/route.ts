import { NextResponse } from "next/server"
import { isAdminSessionActive } from "@/lib/admin-session"
import { createChatThread, listChatThreads } from "@/lib/chat-storage"
import { notifyNewChatMessage } from "@/lib/inquiry-notifier"
import {
  createQuickThreadSchema,
  THREAD_STATUSES,
  type ChatThreadStatus,
} from "@/lib/validations/messages"

export const dynamic = "force-dynamic"

function generateQuickInquiryId(): string {
  const now = new Date()
  const yyyy = now.getFullYear()
  const mm = String(now.getMonth() + 1).padStart(2, "0")
  const dd = String(now.getDate()).padStart(2, "0")
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `INQ-${yyyy}${mm}${dd}-${rand}`
}

/**
 * GET /api/messages/threads (관리자 전용)
 * 전체 클라이언트별 1:1 대화방 목록 조회
 */
export async function GET(request: Request) {
  const isAdmin = await isAdminSessionActive()
  if (!isAdmin) {
    return NextResponse.json(
      { ok: false, error: "관리자 인증이 필요합니다." },
      { status: 401 },
    )
  }

  const { searchParams } = new URL(request.url)
  const rawStatus = searchParams.get("status") || "all"
  const status =
    rawStatus === "all" || (THREAD_STATUSES as readonly string[]).includes(rawStatus)
      ? (rawStatus as ChatThreadStatus | "all")
      : "all"
  const query = searchParams.get("q") || ""

  const threads = await listChatThreads({ status, query })
  return NextResponse.json({ ok: true, threads })
}

/**
 * POST /api/messages/threads (클라이언트 간편 1:1 상담 시작)
 */
export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { ok: false, error: "요청 형식이 올바르지 않습니다." },
      { status: 400 },
    )
  }

  const parsed = createQuickThreadSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "입력값을 확인해 주세요." },
      { status: 400 },
    )
  }

  const data = parsed.data
  const inquiryId = generateQuickInquiryId()

  const created = await createChatThread({
    inquiryId,
    clientName: data.name,
    clientCompany: data.company || undefined,
    clientEmail: data.email,
    projectType: data.projectType,
    budgetRange: data.budgetRange,
    message: data.message,
  })

  await notifyNewChatMessage({
    inquiryId: created.thread.inquiryId,
    clientName: created.thread.clientName,
    clientEmail: created.thread.clientEmail,
    senderRole: "client",
    senderName: created.thread.clientName,
    content: data.message,
  })

  return NextResponse.json(
    {
      ok: true,
      thread: created.thread,
      accessToken: created.accessToken,
      messages: created.messages,
    },
    { status: 201 },
  )
}
