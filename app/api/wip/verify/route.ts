import crypto from "crypto"
import { NextResponse } from "next/server"
import { toDetailWipProject } from "@/data/wip-projects"
import { getWipProjectById } from "@/lib/wip-storage"

export const dynamic = "force-dynamic"

function safePasswordEqual(input: string, expected: string): boolean {
  const a = Buffer.from(input, "utf8")
  const b = Buffer.from(expected, "utf8")
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

export async function POST(request: Request) {
  let body: { projectId?: unknown; password?: unknown }
  try {
    body = (await request.json()) as { projectId?: unknown; password?: unknown }
  } catch {
    return NextResponse.json(
      { ok: false, error: "잘못된 요청 형식입니다." },
      { status: 400 },
    )
  }

  const projectId = typeof body.projectId === "string" ? body.projectId.trim() : ""
  const password = typeof body.password === "string" ? body.password.trim() : ""

  if (!projectId || !password) {
    return NextResponse.json(
      { ok: false, error: "패스워드를 입력해 주세요." },
      { status: 400 },
    )
  }

  const project = await getWipProjectById(projectId)
  if (!project) {
    return NextResponse.json(
      { ok: false, error: "작업물을 찾을 수 없습니다." },
      { status: 404 },
    )
  }

  if (!safePasswordEqual(password, project.password.trim())) {
    return NextResponse.json(
      { ok: false, error: "패스워드가 올바르지 않습니다." },
      { status: 401 },
    )
  }

  return NextResponse.json(
    { ok: true, project: toDetailWipProject(project) },
    { headers: { "Cache-Control": "no-store" } },
  )
}
