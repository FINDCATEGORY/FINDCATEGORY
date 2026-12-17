import { NextResponse } from "next/server"
import { verifyAccessCodeSchema } from "@/lib/validations/downloads"
import {
  findDownloadByAccessCode,
  toPublicDownloadItem,
} from "@/lib/download-storage"

export const dynamic = "force-dynamic"

/**
 * POST /api/downloads/verify
 * 터미널에서 고객이 입력한 액세스 코드를 검증하고 클릭 가능한 다운로드 코드 반환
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

  const parsed = verifyAccessCodeSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "코드를 입력해 주세요." },
      { status: 400 },
    )
  }

  const found = await findDownloadByAccessCode(parsed.data.code)
  if (!found.item) {
    return NextResponse.json(
      { ok: false, error: "일치하는 액세스 코드를 찾을 수 없습니다." },
      { status: 404 },
    )
  }

  if (found.expired) {
    return NextResponse.json(
      { ok: false, error: "다운로드 기한이 만료된 코드입니다. 담당자에게 문의해 주세요." },
      { status: 410 },
    )
  }

  const publicItem = toPublicDownloadItem(found.item)
  return NextResponse.json({
    ok: true,
    item: publicItem,
    downloadPath: `/api/downloads/file/${encodeURIComponent(publicItem.downloadCode)}`,
  })
}
