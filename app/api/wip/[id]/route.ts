import { NextResponse } from "next/server"
import { toPublicWipProject } from "@/data/wip-projects"
import { isAdminSessionActive } from "@/lib/admin-session"
import {
  deleteWipProject,
  getWipProjectById,
  sanitizeWipInput,
  updateWipProject,
} from "@/lib/wip-storage"

export const dynamic = "force-dynamic"

interface RouteContext {
  params: Promise<{ id: string }>
}

export async function GET(_request: Request, context: RouteContext) {
  const isAdmin = await isAdminSessionActive()
  if (!isAdmin) {
    return NextResponse.json(
      { ok: false, error: "관리자 로그인이 필요합니다." },
      { status: 401 },
    )
  }

  const { id } = await context.params
  const project = await getWipProjectById(id)
  if (!project) {
    return NextResponse.json(
      { ok: false, error: "작업물을 찾을 수 없습니다." },
      { status: 404 },
    )
  }

  return NextResponse.json(
    { ok: true, project },
    { headers: { "Cache-Control": "no-store" } },
  )
}

export async function PATCH(request: Request, context: RouteContext) {
  const isAdmin = await isAdminSessionActive()
  if (!isAdmin) {
    return NextResponse.json(
      { ok: false, error: "관리자 로그인이 필요합니다." },
      { status: 401 },
    )
  }

  const { id } = await context.params
  const existing = await getWipProjectById(id)
  if (!existing) {
    return NextResponse.json(
      { ok: false, error: "작업물을 찾을 수 없습니다." },
      { status: 404 },
    )
  }

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json(
      { ok: false, error: "잘못된 요청 형식입니다." },
      { status: 400 },
    )
  }

  const parsed = sanitizeWipInput(body, existing)
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, error: parsed.error }, { status: 400 })
  }

  const updated = await updateWipProject(existing.id, parsed.data)
  if (!updated) {
    return NextResponse.json(
      { ok: false, error: "작업물 수정에 실패했습니다." },
      { status: 500 },
    )
  }

  return NextResponse.json({
    ok: true,
    project: updated,
    publicItem: toPublicWipProject(updated),
  })
}

export async function DELETE(_request: Request, context: RouteContext) {
  const isAdmin = await isAdminSessionActive()
  if (!isAdmin) {
    return NextResponse.json(
      { ok: false, error: "관리자 로그인이 필요합니다." },
      { status: 401 },
    )
  }

  const { id } = await context.params
  const deleted = await deleteWipProject(id)
  if (!deleted) {
    return NextResponse.json(
      { ok: false, error: "삭제할 작업물을 찾을 수 없습니다." },
      { status: 404 },
    )
  }

  return NextResponse.json({ ok: true })
}
