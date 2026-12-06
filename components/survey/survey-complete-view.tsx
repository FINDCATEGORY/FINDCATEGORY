"use client"

import { useState } from "react"
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Layers,
  Mail,
  MessageSquare,
  RotateCcw,
  Wallet,
  X,
} from "lucide-react"
import { STUDIO_CONFIG } from "@/data/studio"

export interface SubmittedSurveyReceipt {
  inquiryId: string
  createdAt: string
  threadId?: string
  serviceCategories: string[]
  serviceSubcategories: string[]
  buildModeLabel?: string
  selectedTemplateName?: string
  budgetLabel: string
  timelineLabel: string
  clientName: string
  clientCompany?: string
  clientEmail: string
}

interface SurveyCompleteViewProps {
  receipt: SubmittedSurveyReceipt
  onOpenChatThread?: (threadId: string) => void
  onResetSurvey: () => void
  onClose?: () => void
}

function formatKoreanTimestamp(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ""
  return date.toLocaleString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
}

export function SurveyCompleteView({
  receipt,
  onOpenChatThread,
  onResetSurvey,
  onClose,
}: SurveyCompleteViewProps) {
  const [copied, setCopied] = useState(false)

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(receipt.inquiryId)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard API unavailable fallback
    }
  }

  return (
    <div className="animate-survey-complete space-y-5">
      {/* 상단 완료 배너 */}
      <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-900/60 bg-gradient-to-br from-emerald-50/90 via-white to-blue-50/40 dark:from-emerald-950/35 dark:via-zinc-900/90 dark:to-blue-950/20 p-5 md:p-6 space-y-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-sm">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="space-y-1.5 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300">
                접수 완료
              </span>
              <span className="text-[11px] text-slate-400 dark:text-zinc-500 font-mono">
                {formatKoreanTimestamp(receipt.createdAt)}
              </span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50 leading-snug">
              서비스 의뢰가 정상적으로 접수되었습니다
            </h1>
            <p className="text-xs md:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
              <strong className="text-slate-900 dark:text-zinc-100">
                {receipt.clientName}
                {receipt.clientCompany ? ` (${receipt.clientCompany})` : ""}
              </strong>
              님, 감사합니다. 담당자가 요청 내용을 검토한 뒤{" "}
              <strong className="text-blue-600 dark:text-blue-400">
                {STUDIO_CONFIG.responseSla}
              </strong>{" "}
              안내드리겠습니다.
            </p>
          </div>
        </div>

        {/* 접수번호 복사 카드 */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/90 dark:border-zinc-800 bg-white/90 dark:bg-zinc-950/80 px-4 py-3">
          <div className="space-y-0.5">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
              접수번호 (1:1 상담 조회용)
            </div>
            <div className="text-sm md:text-base font-mono font-bold text-slate-900 dark:text-zinc-50 tracking-wide">
              {receipt.inquiryId}
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyId}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer min-h-[36px] ${
              copied
                ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                : "border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800"
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>복사됨</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>번호 복사</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 접수 내역 영수증 요약 */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 divide-y divide-slate-200/80 dark:divide-zinc-800 text-xs">
        <div className="p-4 space-y-2.5">
          <div className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-zinc-200">
            <Layers className="w-3.5 h-3.5 text-blue-500" />
            <span>선택한 서비스 및 세부 분야</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {receipt.serviceCategories.map((cat) => (
              <span
                key={cat}
                className="px-2.5 py-0.5 rounded-md bg-blue-600 text-white font-semibold"
              >
                {cat}
              </span>
            ))}
            {receipt.buildModeLabel && (
              <span className="px-2.5 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/60 font-medium">
                {receipt.buildModeLabel}
              </span>
            )}
            {receipt.selectedTemplateName && (
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60 font-medium">
                템플릿: {receipt.selectedTemplateName}
              </span>
            )}
            {receipt.serviceSubcategories.map((sub) => (
              <span
                key={sub}
                className="px-2 py-0.5 rounded-md bg-white dark:bg-zinc-950 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-800"
              >
                {sub}
              </span>
            ))}
          </div>
        </div>

        <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-0.5">
            <div className="inline-flex items-center gap-1 text-[11px] text-slate-400 dark:text-zinc-500">
              <Wallet className="w-3 h-3" />
              <span>희망 예산</span>
            </div>
            <div className="font-semibold text-slate-800 dark:text-zinc-100">
              {receipt.budgetLabel}
            </div>
          </div>
          <div className="space-y-0.5">
            <div className="inline-flex items-center gap-1 text-[11px] text-slate-400 dark:text-zinc-500">
              <Calendar className="w-3 h-3" />
              <span>희망 일정</span>
            </div>
            <div className="font-semibold text-slate-800 dark:text-zinc-100">
              {receipt.timelineLabel}
            </div>
          </div>
          <div className="space-y-0.5">
            <div className="inline-flex items-center gap-1 text-[11px] text-slate-400 dark:text-zinc-500">
              <Mail className="w-3 h-3" />
              <span>회신 이메일</span>
            </div>
            <div className="font-semibold text-slate-800 dark:text-zinc-100 truncate">
              {receipt.clientEmail}
            </div>
          </div>
        </div>

        <div className="px-4 py-3 flex items-center gap-2 text-[11px] text-slate-500 dark:text-zinc-400 bg-white/60 dark:bg-zinc-950/40 rounded-b-2xl">
          <Clock className="w-3.5 h-3.5 text-blue-500 shrink-0" />
          <span>
            전용 1:1 상담방이 자동 생성되었습니다. 하단 Dock의 Messages(1:1 상담)에서도 언제든
            접수번호와 이메일로 대화를 이어가실 수 있습니다.
          </span>
        </div>
      </div>

      {/* 하단 액션 버튼 그룹 */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
        <div className="flex flex-wrap items-center gap-2.5">
          {receipt.threadId && onOpenChatThread && (
            <button
              type="button"
              onClick={() => onOpenChatThread(receipt.threadId!)}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 text-xs md:text-sm font-semibold shadow-xs transition-colors cursor-pointer min-h-[44px]"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Messages에서 1:1 상담 이어가기</span>
            </button>
          )}

          <button
            type="button"
            onClick={onResetSurvey}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 px-4 py-2.5 text-xs md:text-sm font-medium transition-colors cursor-pointer min-h-[44px]"
          >
            <RotateCcw className="w-4 h-4" />
            <span>새 의뢰 작성하기</span>
          </button>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-xl px-3.5 py-2.5 text-xs md:text-sm font-medium text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer min-h-[44px]"
          >
            <X className="w-4 h-4" />
            <span>창 닫기</span>
          </button>
        )}
      </div>
    </div>
  )
}
