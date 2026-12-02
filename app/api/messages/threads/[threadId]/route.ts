import { NextResponse } from "next/server"
import {
  isAdminSessionActive,
  verifyClientAccessToken,
} from "@/lib/admin-session"
import {
  deleteChatThread,
  getStoredThreadById,
  getThreadMessages,
  markThreadAsRead,
  toPublicThread,
  updateChatThreadStatus,
} from "@/lib/chat-storage"
import { updateThreadStatusSchema } from "@/lib/validations/messages"

export const dynamic = "force-dynamic"

/**
 * GET /api/messages/threads/[threadId]
 * 관리자 쿠키 OR 해당 방의 클라이언트 accessToken 검증 후 대화방 및 메시지 반환
 */
export async function GET(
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
      { ok: false, error: "해당 상담방에 접근할 권한이 없습니다." },
      { status: 403 },
    )
  }

  const role: "admin" | "client" = isAdmin ? "admin" : "client"
  await markThreadAsRead(threadId, role)
  const messages = await getThreadMessages(threadId)

  const publicThread = toPublicThread({
    ...stored,
    unreadByAdmin: role === "admin" ? 0 : stored.unreadByAdmin,
    unreadByClient: role === "client" ? 0 : stored.unreadByClient,
  })

  return NextResponse.json({
    ok: true,
    viewerRole: role,
    thread: publicThread,
    messages,
  })
}

/**
 * PATCH /api/messages/threads/[threadId]
 * - 관리자: 모든 상담 진행 상태 변경 가능
 * - 해당 방 클라이언트 본인: 'completed'(상담 종료)만 요청 가능
 */
export async function PATCH(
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
      { ok: false, error: "상담 상태를 변경할 권한이 없습니다." },
      { status: 401 },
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

  const parsed = updateThreadStatusSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "유효하지 않은 상태 값입니다." },
      { status: 400 },
    )
  }

  if (!isAdmin && parsed.data.status !== "completed") {
    return NextResponse.json(
      { ok: false, error: "클라이언트는 상담 종료만 요청할 수 있습니다." },
      { status: 403 },
    )
  }

  const updated = await updateChatThreadStatus(threadId, parsed.data.status)
  if (!updated) {
    return NextResponse.json(
      { ok: false, error: "존재하지 않는 상담방입니다." },
      { status: 404 },
    )
  }

  return NextResponse.json({ ok: true, thread: updated })
}

/**
 * DELETE /api/messages/threads/[threadId]
 * 관리자 OR 해당 방 클라이언트 본인이 상담 종료 시 대화방 및 메시지 삭제
 */
export async function DELETE(
  request: Request,
  context: { params: Promise<{ threadId: string }> },
) {
  const { threadId } = await context.params
  const stored = await getStoredThreadById(threadId)
  if (!stored) {
    return NextResponse.json({ ok: true, deletedThreadId: threadId })
  }

  const isAdmin = await isAdminSessionActive()
  const clientToken = request.headers.get("x-chat-token")
  const isOwnerClient = verifyClientAccessToken(clientToken, stored.accessTokenHash)

  if (!isAdmin && !isOwnerClient) {
    return NextResponse.json(
      { ok: false, error: "상담을 종료할 권한이 없습니다." },
      { status: 401 },
    )
  }

  await deleteChatThread(threadId)
  return NextResponse.json({ ok: true, deletedThreadId: threadId })
}
