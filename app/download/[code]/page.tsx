import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import {
  AlertTriangle,
  ArrowLeft,
  Terminal as TerminalIcon,
} from "lucide-react"
import { STUDIO_CONFIG } from "@/data/studio"
import { findDownloadByDownloadCode } from "@/lib/download-storage"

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

  // 유효한 다운로드 코드인 경우 중간 안내 페이지를 거치지 않고 즉시 다운로드 링크로 리다이렉트
  if (found.item && !found.expired) {
    redirect(`/api/downloads/file/${encodeURIComponent(found.item.accessCode)}`)
  }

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

        {/* Body (유효하지 않거나 만료된 코드 안내) */}
        <div className="p-6 sm:p-8 space-y-6">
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
        </div>
      </div>
    </div>
  )
}
