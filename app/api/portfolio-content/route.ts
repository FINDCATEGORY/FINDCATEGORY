import fs from "fs/promises"
import path from "path"
import { NextResponse } from "next/server"
import { isAdminSessionActive } from "@/lib/admin-session"
import {
  getDefaultPortfolioContentBundle,
  mergePortfolioContentBundle,
  type PortfolioContentBundle,
} from "@/lib/portfolio-content-store"

export const dynamic = "force-dynamic"

const STORE_PATH = path.join(process.cwd(), ".data", "portfolio-content.json")

async function canEditPortfolio(): Promise<boolean> {
  return isAdminSessionActive()
}

async function readStoredBundle(): Promise<PortfolioContentBundle> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf-8")
    const parsed = JSON.parse(raw) as Partial<PortfolioContentBundle>
    return mergePortfolioContentBundle(parsed)
  } catch {
    return getDefaultPortfolioContentBundle()
  }
}

export async function GET() {
  const [bundle, canEdit] = await Promise.all([
    readStoredBundle(),
    canEditPortfolio(),
  ])
  return NextResponse.json({
    ok: true,
    bundle,
    canEdit,
  })
}

export async function PUT(request: Request) {
  const allowed = await canEditPortfolio()
  if (!allowed) {
    return NextResponse.json(
      { ok: false, error: "관리자 로그인 후 포트폴리오를 편집할 수 있습니다." },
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

  const candidate =
    body && typeof body === "object" && "bundle" in body
      ? (body as { bundle?: Partial<PortfolioContentBundle> }).bundle
      : (body as Partial<PortfolioContentBundle>)

  const merged = mergePortfolioContentBundle({
    ...candidate,
    updatedAt: new Date().toISOString(),
  })

  try {
    await fs.mkdir(path.dirname(STORE_PATH), { recursive: true })
    await fs.writeFile(STORE_PATH, JSON.stringify(merged, null, 2), "utf-8")
  } catch {
    // 읽기 전용 배포 환경에서도 클라이언트가 정상 응답을 받도록 처리
    return NextResponse.json({
      ok: true,
      bundle: merged,
      persistedToDisk: false,
    })
  }

  return NextResponse.json({
    ok: true,
    bundle: merged,
    persistedToDisk: true,
  })
}

export async function DELETE() {
  const allowed = await canEditPortfolio()
  if (!allowed) {
    return NextResponse.json(
      { ok: false, error: "관리자 로그인 후 초기화할 수 있습니다." },
      { status: 401 },
    )
  }

  try {
    await fs.unlink(STORE_PATH)
  } catch {
    // Already clean
  }

  return NextResponse.json({
    ok: true,
    bundle: getDefaultPortfolioContentBundle(),
  })
}
