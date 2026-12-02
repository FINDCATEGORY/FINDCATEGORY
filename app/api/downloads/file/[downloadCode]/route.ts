import { NextResponse } from "next/server"
import {
  findDownloadByDownloadCode,
  incrementDownloadCount,
  readUploadedFileBuffer,
} from "@/lib/download-storage"

export const dynamic = "force-dynamic"

/**
 * GET /api/downloads/file/[downloadCode]
 * 전용 다운로드 페이지에서 '파일 다운로드' 클릭 시 실제 파일 스트리밍 또는 외부 링크 리다이렉트
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ downloadCode: string }> },
) {
  const { downloadCode } = await context.params
  const found = await findDownloadByDownloadCode(downloadCode)

  if (!found.item) {
    return NextResponse.json(
      { ok: false, error: "유효하지 않은 다운로드 코드입니다." },
      { status: 404 },
    )
  }

  if (found.expired) {
    return NextResponse.json(
      { ok: false, error: "다운로드 기한이 만료된 파일입니다." },
      { status: 410 },
    )
  }

  await incrementDownloadCount(found.item.id)

  if (found.item.sourceType === "url" && found.item.externalUrl) {
    return NextResponse.redirect(found.item.externalUrl, 302)
  }

  if (found.item.sourceType === "upload" && found.item.storedFileName) {
    const buffer = await readUploadedFileBuffer(found.item.storedFileName)
    if (!buffer) {
      return NextResponse.json(
        { ok: false, error: "저장된 파일이 존재하지 않습니다." },
        { status: 404 },
      )
    }

    const filename = found.item.originalFileName || found.item.storedFileName
    const encodedFilename = encodeURIComponent(filename)

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": found.item.mimeType || "application/octet-stream",
        "Content-Length": String(buffer.byteLength),
        "Content-Disposition": `attachment; filename="download"; filename*=UTF-8''${encodedFilename}`,
        "Cache-Control": "no-store",
      },
    })
  }

  return NextResponse.json(
    { ok: false, error: "다운로드 가능한 파일 정보가 없습니다." },
    { status: 404 },
  )
}
