import type { Metadata } from "next"
import Link from "next/link"
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Download,
  ExternalLink,
  FileArchive,
  HardDrive,
  Terminal as TerminalIcon,
} from "lucide-react"
import { STUDIO_CONFIG } from "@/data/studio"
import { findDownloadByDownloadCode } from "@/lib/download-storage"
import { formatBytes } from "@/lib/validations/downloads"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "파일 다운로드",
  robots: { index: false, follow: false },
}

export default async function DownloadCodePage(props: {
  params: Promise<{ code: string }>
}) {
  const { code } = await props.params
  const found = await findDownloadByDownloadCode(code)

  return (
    <div className="min-h-screen w-full bg-[#090a0d] text-zinc-100 flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-xl rounded-2xl border border-zinc-800 bg-[#111318] shadow-2xl overflow-hidden">
        {/* macOS Terminal Window Titlebar */}
        <div className="h-11 px-4 border-b border-zinc-800/90 bg-[#181b22] flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#FF5F57]" />
            <span className="w-3 h-3 rounded-full bg-[#FEBC2E]" />
            <span className="w-3 h-3 rounded-full bg-[#28C840]" />
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-400">
            <TerminalIcon className="w-3.5 h-3.5 text-emerald-400" />
            <span>{STUDIO_CONFIG.brandName} · File Transfer</span>
          </div>
          <span className="w-12" />
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {!found.item || found.expired ? (
            <div className="space-y-5 text-center py-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <div className="text-xs font-mono text-rose-400">
                  {found.expired ? "[EXPIRED]" : "[404 NOT FOUND]"} {code}
                </div>
                <h1 className="text-lg sm:text-xl font-bold text-zinc-50">
                  {found.expired
                    ? "다운로드 기한이 만료된 코드입니다"
                    : "유효하지 않은 다운로드 코드입니다"}
                </h1>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                  {found.expired
                    ? "담당자에게 새로운 다운로드 코드를 요청해 주세요."
                    : "터미널에서 전달받은 액세스 코드를 다시 확인해 주세요."}
                </p>
              </div>
              <div className="pt-2">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 px-4 py-2.5 text-xs font-semibold text-zinc-200 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{STUDIO_CONFIG.brandName} 메인으로 돌아가기</span>
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Verified Header */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    <CheckCircle2 className="w-3 h-3" />
                    VERIFIED
                  </span>
                  <span className="text-xs font-mono text-zinc-400">
                    {found.item.downloadCode}
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-50 leading-snug">
                  {found.item.title}
                </h1>
                {found.item.description && (
                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed whitespace-pre-wrap">
                    {found.item.description}
                  </p>
                )}
              </div>

              {/* File Info Terminal Box */}
              <div className="rounded-xl border border-zinc-800 bg-black/60 p-4 space-y-2.5 font-mono text-xs">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-zinc-500 shrink-0">
                    <FileArchive className="w-3.5 h-3.5 text-emerald-400" />
                    파일
                  </span>
                  <span className="text-zinc-200 truncate text-right">
                    {found.item.sourceType === "upload"
                      ? found.item.originalFileName || "첨부 파일"
                      : "외부 링크 다운로드"}
                  </span>
                </div>

                {found.item.sourceType === "upload" && found.item.fileSize ? (
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-zinc-500 shrink-0">
                      <HardDrive className="w-3.5 h-3.5 text-blue-400" />
                      용량
                    </span>
                    <span className="text-zinc-200">{formatBytes(found.item.fileSize)}</span>
                  </div>
                ) : null}

                {found.item.expiresAt && (
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-zinc-500 shrink-0">
                      <Calendar className="w-3.5 h-3.5 text-amber-400" />
                      다운로드 만료일
                    </span>
                    <span className="text-amber-300">{found.item.expiresAt} 까지</span>
                  </div>
                )}
              </div>

              {/* Download Action Button */}
              <div className="space-y-3">
                <a
                  href={`/api/downloads/file/${encodeURIComponent(found.item.downloadCode)}`}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold py-3.5 px-5 text-sm shadow-lg shadow-emerald-500/15 transition-colors"
                >
                  {found.item.sourceType === "url" ? (
                    <>
                      <ExternalLink className="w-4 h-4" />
                      <span>다운로드 링크로 이동하기</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>파일 다운로드</span>
                    </>
                  )}
                </a>

                <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-1">
                  <span>{STUDIO_CONFIG.brandName} Secure File Transfer</span>
                  <Link
                    href="/"
                    className="inline-flex items-center gap-1 hover:text-zinc-300 transition-colors"
                  >
                    <ArrowLeft className="w-3 h-3" />
                    <span>메인으로</span>
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
