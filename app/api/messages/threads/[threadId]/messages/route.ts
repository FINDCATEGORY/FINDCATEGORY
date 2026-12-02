import { NextResponse } from "next/server"
import { STUDIO_CONFIG } from "@/data/studio"
import {
  isAdminSessionActive,
  verifyClientAccessToken,
} from "@/lib/admin-session"
import { appendChatMessage, getStoredThreadById } from "@/lib/chat-storage"
import { notifyNewChatMessage } from "@/lib/inquiry-notifier"
import { sendChatMessageSchema } from "@/lib/validations/messages"

export const dynamic = "force-dynamic"

/**
 * POST /api/messages/threads/[threadId]/messages
 * 관리자 OR 해당 방의 클라이언트 accessToken 검증 후 1:1 메시지 전송
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ threadId: string }> },
) {
  const { threadId } = await context.params
  const stored = await getStoredThreadById(threadId)
  if (!stored) {
    return NextResponse.json(
      { ok: false, error: "존재하지 않는 상담방입니다." },
      { status: 404 },
    )
  }

  const isAdmin = await isAdminSessionActive()
  const clientToken = request.headers.get("x-chat-token")
  const isOwnerClient = verifyClientAccessToken(clientToken, stored.accessTokenHash)

  if (!isAdmin && !isOwnerClient) {
    return NextResponse.json(
      { ok: false, error: "메시지를 전송할 권한이 없습니다." },
      { status: 403 },
    )
  }

  if (stored.status === "completed") {
    return NextResponse.json(
      { ok: false, error: "이미 종료된 상담방입니다." },
      { status: 409 },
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

  const parsed = sendChatMessageSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "메시지를 입력해 주세요." },
      { status: 400 },
    )
  }

  const senderRole: "admin" | "client" = isAdmin ? "admin" : "client"
  const senderName =
    senderRole === "admin" ? `${STUDIO_CONFIG.brandName} 매니저` : stored.clientName

  const appended = await appendChatMessage({
    threadId,
    senderRole,
    senderName,
    content: parsed.data.content,
  })

  if (!appended) {
    return NextResponse.json(
      { ok: false, error: "메시지 저장에 실패했습니다." },
      { status: 500 },
    )
  }

  // 외부 알림(이메일/Slack/Discord)은 비동기 처리해 메시지 전송 응답 지연을 방지합니다.
  void notifyNewChatMessage({
    inquiryId: stored.inquiryId,
    clientName: stored.clientName,
    clientEmail: stored.clientEmail,
    senderRole,
    senderName,
    content: parsed.data.content,
  }).catch(() => {})

  return NextResponse.json(
    {
      ok: true,
      message: appended.message,
      thread: appended.thread,
    },
    { status: 201 },
  )
}
