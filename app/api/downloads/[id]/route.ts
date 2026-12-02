import { NextResponse } from "next/server"
import { isAdminSessionActive } from "@/lib/admin-session"
import { deleteDownloadItem } from "@/lib/download-storage"

export const dynamic = "force-dynamic"

/**
 * DELETE /api/downloads/[id] (관리자 전용)
 */
export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const isAdmin = await isAdminSessionActive()
  if (!isAdmin) {
    return NextResponse.json(
      { ok: false, error: "관리자 인증이 필요합니다." },
      { status: 401 },
    )
  }

  const { id } = await context.params
  const deleted = await deleteDownloadItem(id)
  if (!deleted) {
    return NextResponse.json(
      { ok: false, error: "존재하지 않는 다운로드 항목입니다." },
      { status: 404 },
    )
  }
  return NextResponse.json({ ok: true, deletedId: id })
}
