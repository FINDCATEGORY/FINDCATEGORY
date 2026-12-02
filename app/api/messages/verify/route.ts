import { NextResponse } from "next/server"
import { verifyAndRecoverClientThread } from "@/lib/chat-storage"
import { verifyThreadSchema } from "@/lib/validations/messages"

export const dynamic = "force-dynamic"

/**
 * POST /api/messages/verify
 * 타 기기/재방문 클라이언트가 접수번호 + 이메일로 본인 1:1 상담방 복구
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

  const parsed = verifyThreadSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "접수번호와 이메일을 확인해 주세요." },
      { status: 400 },
    )
  }

  const recovered = await verifyAndRecoverClientThread(
    parsed.data.inquiryId,
    parsed.data.email,
  )

  if (!recovered) {
    return NextResponse.json(
      {
        ok: false,
        error: "일치하는 상담 내역을 찾을 수 없습니다. 접수번호와 이메일을 다시 확인해 주세요.",
      },
      { status: 404 },
    )
  }

  return NextResponse.json({
    ok: true,
    thread: recovered.thread,
    accessToken: recovered.accessToken,
  })
}
