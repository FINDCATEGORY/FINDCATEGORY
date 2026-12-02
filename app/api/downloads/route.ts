import { NextResponse } from "next/server"
import { isAdminSessionActive } from "@/lib/admin-session"
import {
  MAX_UPLOAD_BYTES,
  createDownloadItem,
  listDownloadItems,
} from "@/lib/download-storage"
import { createUrlDownloadSchema } from "@/lib/validations/downloads"

export const dynamic = "force-dynamic"

/**
 * GET /api/downloads (관리자 전용)
 * 등록된 모든 다운로드 코드 및 파일 목록 조회
 */
export async function GET() {
  const isAdmin = await isAdminSessionActive()
  if (!isAdmin) {
    return NextResponse.json(
      { ok: false, error: "관리자 인증이 필요합니다." },
      { status: 401 },
    )
  }

  const items = await listDownloadItems()
  return NextResponse.json({ ok: true, items })
}

/**
 * POST /api/downloads (관리자 전용)
 * - multipart/form-data: 파일 직접 업로드 + 액세스 코드 등록
 * - application/json: 외부 URL 링크 + 액세스 코드 등록
 */
export async function POST(request: Request) {
  const isAdmin = await isAdminSessionActive()
  if (!isAdmin) {
    return NextResponse.json(
      { ok: false, error: "관리자 인증이 필요합니다." },
      { status: 401 },
    )
  }

  const contentType = request.headers.get("content-type") || ""

  if (contentType.includes("multipart/form-data")) {
    let formData: FormData
    try {
      formData = await request.formData()
    } catch {
      return NextResponse.json(
        { ok: false, error: "업로드 데이터를 읽을 수 없습니다." },
        { status: 400 },
      )
    }

    const accessCode = String(formData.get("accessCode") || "").trim()
    const title = String(formData.get("title") || "").trim()
    const description = String(formData.get("description") || "").trim()
    const expiresAt = String(formData.get("expiresAt") || "").trim()
    const file = formData.get("file")

    if (accessCode.length < 2 || accessCode.length > 40) {
      return NextResponse.json(
        { ok: false, error: "액세스 코드는 2~40자로 입력해 주세요." },
        { status: 400 },
      )
    }
    if (!/^[A-Za-z0-9가-힣_-]+$/.test(accessCode)) {
      return NextResponse.json(
        { ok: false, error: "액세스 코드는 영문, 숫자, 한글, -, _ 만 사용할 수 있습니다." },
        { status: 400 },
      )
    }
    if (!title) {
      return NextResponse.json(
        { ok: false, error: "파일 제목을 입력해 주세요." },
        { status: 400 },
      )
    }
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { ok: false, error: "업로드할 파일을 선택해 주세요." },
        { status: 400 },
      )
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { ok: false, error: "파일 용량은 최대 50MB까지 업로드할 수 있습니다." },
        { status: 413 },
      )
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const created = await createDownloadItem({
      accessCode,
      title,
      description,
      sourceType: "upload",
      uploadedFile: {
        buffer,
        originalFileName: file.name || "download-file",
        mimeType: file.type || "application/octet-stream",
      },
      expiresAt,
    })

    if (!created.ok) {
      return NextResponse.json({ ok: false, error: created.error }, { status: 409 })
    }
    return NextResponse.json({ ok: true, item: created.item }, { status: 201 })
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

  const parsed = createUrlDownloadSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "입력 내용을 확인해 주세요." },
      { status: 400 },
    )
  }

  const created = await createDownloadItem({
    accessCode: parsed.data.accessCode,
    title: parsed.data.title,
    description: parsed.data.description,
    sourceType: "url",
    externalUrl: parsed.data.externalUrl,
    expiresAt: parsed.data.expiresAt,
  })

  if (!created.ok) {
    return NextResponse.json({ ok: false, error: created.error }, { status: 409 })
  }
  return NextResponse.json({ ok: true, item: created.item }, { status: 201 })
}
