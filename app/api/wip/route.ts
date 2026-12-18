import { NextResponse } from "next/server"
import { toPublicWipProject } from "@/data/wip-projects"
import { isAdminSessionActive } from "@/lib/admin-session"
import {
  createWipProject,
  listWipProjects,
  sanitizeWipInput,
} from "@/lib/wip-storage"

export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const scope = searchParams.get("scope")
  const projects = await listWipProjects()

  if (scope === "admin") {
    const isAdmin = await isAdminSessionActive()
    if (!isAdmin) {
      return NextResponse.json(
        { ok: false, error: "관리자 로그인이 필요합니다." },
        { status: 401 },
      )
    }
    return NextResponse.json(
      { ok: true, items: projects },
      { headers: { "Cache-Control": "no-store" } },
    )
  }

  return NextResponse.json(
    { ok: true, items: projects.map(toPublicWipProject) },
    { headers: { "Cache-Control": "no-store" } },
  )
}

export async function POST(request: Request) {
  const isAdmin = await isAdminSessionActive()
  if (!isAdmin) {
    return NextResponse.json(
      { ok: false, error: "관리자 로그인이 필요합니다." },
      { status: 401 },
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

  const parsed = sanitizeWipInput(body)
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, error: parsed.error }, { status: 400 })
  }

  const created = await createWipProject(parsed.data)
  return NextResponse.json(
    {
      ok: true,
      project: created,
      publicItem: toPublicWipProject(created),
    },
    { status: 201 },
  )
}
