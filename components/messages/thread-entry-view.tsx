"use client"

import { useState } from "react"
import {
  KeyRound,
  Loader2,
  AlertCircle,
  Lock,
  ArrowRight,
} from "lucide-react"
import { STUDIO_CONFIG } from "@/data/studio"
import { showNotification } from "@/components/NotificationBanner"
import { saveClientChatSession, type ClientChatSession } from "@/lib/client-chat-sessions"

interface ThreadEntryViewProps {
  onSessionReady: (session: ClientChatSession) => void
  onOpenFinderInquiry?: () => void
  onCancel?: () => void
}

export function ThreadEntryView({
  onSessionReady,
  onOpenFinderInquiry,
  onCancel,
}: ThreadEntryViewProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 기존 상담 이어하기 폼
  const [inquiryId, setInquiryId] = useState("")
  const [recoverEmail, setRecoverEmail] = useState("")

  const handleRecoverChat = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const res = await fetch("/api/messages/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiryId,
          email: recoverEmail,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.ok || !data.thread || !data.accessToken) {
        setError(data?.error || "일치하는 상담 내역을 찾을 수 없습니다.")
        return
      }

      const session: ClientChatSession = {
        threadId: data.thread.id,
        inquiryId: data.thread.inquiryId,
        accessToken: data.accessToken,
        clientName: data.thread.clientName,
        clientEmail: data.thread.clientEmail,
        clientCompany: data.thread.clientCompany,
        createdAt: data.thread.createdAt,
      }
      saveClientChatSession(session)
      showNotification({
        app: "Messages",
        title: "기존 1:1 상담 연결 완료",
        message: `${session.inquiryId} 상담방으로 입장했습니다.`,
        iconType: "messages",
      })
      onSessionReady(session)
    } catch {
      setError("네트워크 오류로 상담 내역을 조회하지 못했습니다.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex-1 overflow-y-auto p-5 md:p-8 flex items-center justify-center bg-slate-50/50 dark:bg-zinc-950/60 select-text">
      <div className="w-full max-w-md space-y-4">
        <div className="text-center space-y-1.5">
          <div className="w-11 h-11 rounded-2xl bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <h2 className="text-base md:text-lg font-bold text-slate-900 dark:text-zinc-100">
            기존 1:1 상담 이어하기
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            모든 상담 내용은 담당 매니저와 본인만 확인할 수 있는 비공개 대화방으로 보호됩니다.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-xs space-y-4">
          {error && (
            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 px-3 py-2 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleRecoverChat} className="space-y-3">
            <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-relaxed">
              Finder 제작 문의로 발급받은 <strong>접수번호</strong>와{" "}
              <strong>이메일</strong>을 입력하면 기존 1:1 대화를 이어갈 수 있습니다.
            </p>

            <label className="space-y-1 block">
              <span className="text-[11px] font-medium text-slate-600 dark:text-zinc-300">
                접수번호 *
              </span>
              <input
                type="text"
                required
                value={inquiryId}
                onChange={(e) => setInquiryId(e.target.value)}
                placeholder="INQ-20261202-ABCD"
                className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50/70 dark:bg-zinc-950 px-3 py-2 text-xs font-mono text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500"
              />
            </label>

            <label className="space-y-1 block">
              <span className="text-[11px] font-medium text-slate-600 dark:text-zinc-300">
                문의 시 입력한 이메일 *
              </span>
              <input
                type="email"
                required
                value={recoverEmail}
                onChange={(e) => setRecoverEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50/70 dark:bg-zinc-950 px-3 py-2 text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500"
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white py-2.5 text-xs font-semibold transition-colors cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <KeyRound className="w-3.5 h-3.5" />
              )}
              <span>내 1:1 상담방 입장</span>
            </button>

            {onOpenFinderInquiry && (
              <button
                type="button"
                onClick={onOpenFinderInquiry}
                className="w-full inline-flex items-center justify-center gap-1 text-[11px] text-slate-500 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 pt-1 cursor-pointer"
              >
                <span>아직 문의 전이라면 · 제작 문의 작성하기</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </form>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-zinc-500 px-1">
          <span>{STUDIO_CONFIG.responseSla}</span>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="hover:text-slate-700 dark:hover:text-zinc-200 underline cursor-pointer"
            >
              내 상담방으로 돌아가기
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
