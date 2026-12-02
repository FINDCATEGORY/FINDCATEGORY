"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import {
  Send,
  CheckCheck,
  Copy,
  FileText,
  ChevronDown,
  ChevronUp,
  Loader2,
  ExternalLink,
  Sparkles,
  RefreshCw,
  CheckCircle2,
} from "lucide-react"
import { STUDIO_CONFIG } from "@/data/studio"
import { showNotification } from "@/components/NotificationBanner"
import {
  BUDGET_RANGE_LABELS,
  getProjectTypeLabel,
} from "@/lib/validations/inquiry"
import {
  THREAD_STATUSES,
  THREAD_STATUS_LABELS,
  THREAD_STATUS_STYLES,
  type ChatMessageRecord,
  type ChatThreadPublic,
  type ChatThreadStatus,
} from "@/lib/validations/messages"

interface ChatThreadPaneProps {
  threadId: string
  viewerRole: "client" | "admin"
  accessToken?: string
  onThreadUpdated?: (thread: ChatThreadPublic) => void
  onThreadEnded?: (threadId: string) => void
  onAccessDenied?: () => void
}

function formatChatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString("ko-KR", {
      hour: "2-digit",
      minute: "2-digit",
    })
  } catch {
    return ""
  }
}

function dedupeMessages(list: ChatMessageRecord[]): ChatMessageRecord[] {
  const seen = new Set<string>()
  return list.filter((item) => {
    if (!item?.id || seen.has(item.id)) return false
    seen.add(item.id)
    return true
  })
}

export function ChatThreadPane({
  threadId,
  viewerRole,
  accessToken,
  onThreadUpdated,
  onThreadEnded,
  onAccessDenied,
}: ChatThreadPaneProps) {
  const [thread, setThread] = useState<ChatThreadPublic | null>(null)
  const [messages, setMessages] = useState<ChatMessageRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [inputValue, setInputValue] = useState("")
  const [showBrief, setShowBrief] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [confirmEndOpen, setConfirmEndOpen] = useState(false)

  const bottomRef = useRef<HTMLDivElement>(null)
  const prevCountRef = useRef(0)
  const onThreadUpdatedRef = useRef(onThreadUpdated)
  const onThreadEndedRef = useRef(onThreadEnded)
  const onAccessDeniedRef = useRef(onAccessDenied)
  onThreadUpdatedRef.current = onThreadUpdated
  onThreadEndedRef.current = onThreadEnded
  onAccessDeniedRef.current = onAccessDenied

  const fetchThreadData = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true)
      try {
        const headers: Record<string, string> = {}
        if (viewerRole === "client" && accessToken) {
          headers["x-chat-token"] = accessToken
        }
        const res = await fetch(`/api/messages/threads/${encodeURIComponent(threadId)}`, {
          headers,
          cache: "no-store",
        })
        if (res.status === 404) {
          onThreadEndedRef.current?.(threadId)
          return
        }
        if (res.status === 401 || res.status === 403) {
          setError("상담방 접근 인증이 만료되었거나 권한이 없습니다.")
          onAccessDeniedRef.current?.()
          return
        }
        const data = await res.json().catch(() => ({}))
        if (!res.ok || !data?.ok) {
          if (!silent) setError(data?.error || "대화 내역을 불러오지 못했습니다.")
          return
        }
        setError(null)
        setThread(data.thread)
        const serverMessages = Array.isArray(data.messages)
          ? dedupeMessages(data.messages as ChatMessageRecord[])
          : []
        // 폴링 중에도 낙관적 전송 중인 임시 메시지는 유실되지 않도록 유지
        setMessages((prev) => {
          const pendingOptimistic = prev.filter((m) => m.id.startsWith("temp-"))
          if (pendingOptimistic.length === 0) return serverMessages
          return dedupeMessages([...serverMessages, ...pendingOptimistic])
        })
        onThreadUpdatedRef.current?.(data.thread)
      } catch {
        if (!silent) setError("네트워크 연결을 확인해 주세요.")
      } finally {
        if (!silent) setLoading(false)
      }
    },
    [threadId, viewerRole, accessToken],
  )

  useEffect(() => {
    prevCountRef.current = 0
    setConfirmEndOpen(false)
    void fetchThreadData(false)
  }, [fetchThreadData])

  useEffect(() => {
    if (messages.length > prevCountRef.current) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" })
    }
    prevCountRef.current = messages.length
  }, [messages.length])

  // 낙관적 업데이트(Optimistic UI) 기반 즉시 전송 (로딩 스피너 대기 없음)
  const handleSend = async () => {
    const text = inputValue.trim()
    if (!text || !thread || thread.status === "completed") return

    const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    const optimisticMsg: ChatMessageRecord = {
      id: tempId,
      threadId,
      senderRole: viewerRole,
      senderName:
        viewerRole === "admin" ? `${STUDIO_CONFIG.brandName} 매니저` : thread.clientName,
      content: text,
      isRead: false,
      createdAt: new Date().toISOString(),
    }

    setError(null)
    setInputValue("")
    setMessages((prev) => [...prev, optimisticMsg])

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" }
      if (viewerRole === "client" && accessToken) {
        headers["x-chat-token"] = accessToken
      }
      const res = await fetch(
        `/api/messages/threads/${encodeURIComponent(threadId)}/messages`,
        {
          method: "POST",
          headers,
          body: JSON.stringify({ content: text }),
        },
      )
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.ok || !data?.message) {
        setMessages((prev) => prev.filter((m) => m.id !== tempId))
        setInputValue(text)
        setError(data?.error || "메시지 전송에 실패했습니다.")
        return
      }

      const savedMessage = data.message as ChatMessageRecord
      setMessages((prev) => {
        const withoutTemp = prev.filter((m) => m.id !== tempId)
        if (withoutTemp.some((m) => m.id === savedMessage.id)) {
          return withoutTemp
        }
        return [...withoutTemp, savedMessage]
      })

      if (data.thread) {
        setThread(data.thread)
        onThreadUpdatedRef.current?.(data.thread)
      }
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== tempId))
      setInputValue(text)
      setError("네트워크 오류로 메시지를 전송하지 못했습니다.")
    }
  }

  const handleStatusChange = async (nextStatus: ChatThreadStatus) => {
    if (updatingStatus) return
    setUpdatingStatus(true)
    setError(null)
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" }
      if (viewerRole === "client" && accessToken) {
        headers["x-chat-token"] = accessToken
      }
      const res = await fetch(`/api/messages/threads/${encodeURIComponent(threadId)}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ status: nextStatus }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.ok || !data?.thread) {
        setError(data?.error || "상담 상태를 변경하지 못했습니다.")
        return
      }
      setThread(data.thread)
      setConfirmEndOpen(false)
      onThreadUpdatedRef.current?.(data.thread)
      void fetchThreadData(true)

      if (nextStatus === "completed") {
        showNotification({
          app: "Messages",
          title: "상담이 종료되었습니다",
          message: `${data.thread.inquiryId} 1:1 상담이 완료 처리되었습니다.`,
          iconType: "messages",
        })
      }
    } catch {
      setError("네트워크 오류로 상태를 변경하지 못했습니다.")
    } finally {
      setUpdatingStatus(false)
    }
  }

  const handleEndThread = async () => {
    if (updatingStatus) return
    setUpdatingStatus(true)
    setError(null)
    try {
      const headers: Record<string, string> = {}
      if (viewerRole === "client" && accessToken) {
        headers["x-chat-token"] = accessToken
      }
      const res = await fetch(`/api/messages/threads/${encodeURIComponent(threadId)}`, {
        method: "DELETE",
        headers,
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.ok) {
        setError(data?.error || "상담을 종료하지 못했습니다.")
        return
      }
      const closedInquiryId = thread?.inquiryId || ""
      setConfirmEndOpen(false)
      onThreadEndedRef.current?.(threadId)
      showNotification({
        app: "Messages",
        title: "상담이 종료되었습니다",
        message: closedInquiryId
          ? `${closedInquiryId} 채팅방이 종료되어 목록에서 삭제되었습니다.`
          : "채팅방이 종료되어 목록에서 삭제되었습니다.",
        iconType: "messages",
      })
    } catch {
      setError("네트워크 오류로 상담을 종료하지 못했습니다.")
    } finally {
      setUpdatingStatus(false)
    }
  }

  const handleCopyInquiryId = async () => {
    if (!thread) return
    try {
      await navigator.clipboard.writeText(thread.inquiryId)
      showNotification({
        app: "Messages",
        title: "접수번호 복사 완료",
        message: `${thread.inquiryId}가 복사되었습니다.`,
        iconType: "messages",
      })
    } catch {}
  }

  if (loading && !thread) {
    return (
      <div className="flex-1 flex items-center justify-center text-slate-400 dark:text-zinc-500 gap-2 text-xs">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>상담 내역을 불러오는 중...</span>
      </div>
    )
  }

  if (error && !thread) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-2">
        <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
        <button
          type="button"
          onClick={() => void fetchThreadData(false)}
          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 text-xs text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer"
        >
          다시 시도
        </button>
      </div>
    )
  }

  if (!thread) return null

  const isCompleted = thread.status === "completed"

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden bg-white dark:bg-zinc-900">
      {/* ─── Thread Sub-Header ─── */}
      <div className="px-4 py-2.5 border-b border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/80 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="min-w-0 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
            {viewerRole === "admin"
              ? thread.clientName.slice(0, 1).toUpperCase()
              : STUDIO_CONFIG.brandName.slice(0, 1)}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs md:text-sm font-bold text-slate-900 dark:text-zinc-100 truncate">
                {viewerRole === "admin"
                  ? `${thread.clientName}${thread.clientCompany ? ` · ${thread.clientCompany}` : ""}`
                  : `${STUDIO_CONFIG.brandName} 전담 매니저`}
              </span>
              <button
                type="button"
                onClick={handleCopyInquiryId}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-slate-200/70 dark:bg-zinc-800 text-[10px] font-mono text-slate-600 dark:text-zinc-300 hover:text-blue-600 cursor-pointer"
                title="접수번호 복사"
              >
                <span>{thread.inquiryId}</span>
                <Copy className="w-2.5 h-2.5" />
              </button>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
              {getProjectTypeLabel(thread.projectType)} · {BUDGET_RANGE_LABELS[thread.budgetRange]}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
          {viewerRole === "admin" ? (
            <select
              value={thread.status}
              disabled={updatingStatus}
              onChange={(e) => void handleStatusChange(e.target.value as ChatThreadStatus)}
              className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-2 py-1 text-[11px] font-semibold text-slate-700 dark:text-zinc-200 outline-none cursor-pointer"
            >
              {THREAD_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {THREAD_STATUS_LABELS[st]}
                </option>
              ))}
            </select>
          ) : (
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${THREAD_STATUS_STYLES[thread.status]}`}
            >
              {THREAD_STATUS_LABELS[thread.status]}
            </span>
          )}

          <button
            type="button"
            onClick={() => setShowBrief((prev) => !prev)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 text-[11px] font-medium text-slate-600 dark:text-zinc-200 cursor-pointer"
          >
            <FileText className="w-3 h-3" />
            <span>문의 요약</span>
            {showBrief ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>

          {/* 상담 종료 버튼 (종료 시 채팅방 및 대화 내역 즉시 삭제) */}
          {confirmEndOpen ? (
            <div className="inline-flex items-center gap-1 rounded-lg border border-rose-200 dark:border-rose-900/70 bg-rose-50 dark:bg-rose-950/40 px-1.5 py-0.5">
              <button
                type="button"
                disabled={updatingStatus}
                onClick={() => void handleEndThread()}
                className="px-2 py-0.5 rounded-md bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-[11px] font-semibold cursor-pointer"
              >
                {updatingStatus ? "종료중..." : "종료 확인"}
              </button>
              <button
                type="button"
                disabled={updatingStatus}
                onClick={() => setConfirmEndOpen(false)}
                className="px-1.5 py-0.5 rounded-md text-[11px] text-slate-600 dark:text-zinc-300 hover:bg-white/70 dark:hover:bg-zinc-800 cursor-pointer"
              >
                취소
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmEndOpen(true)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-rose-200 dark:border-rose-900/70 bg-rose-50/80 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/60 text-[11px] font-semibold text-rose-600 dark:text-rose-400 transition-colors cursor-pointer"
              title="상담을 종료하고 채팅방을 삭제합니다"
            >
              <CheckCircle2 className="w-3 h-3" />
              <span>상담 종료</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => void fetchThreadData(true)}
            className="p-1.5 rounded-lg hover:bg-slate-200/70 dark:hover:bg-zinc-800 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 cursor-pointer"
            title="새로고침"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ─── Collapsible Inquiry Brief Card ─── */}
      {showBrief && (
        <div className="px-4 py-3 border-b border-slate-200/80 dark:border-zinc-800 bg-blue-50/40 dark:bg-blue-950/20 text-xs space-y-1.5 shrink-0 select-text">
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600 dark:text-zinc-300">
            <span>
              <strong>이메일:</strong> {thread.clientEmail}
            </span>
            {thread.clientPhone && (
              <span>
                <strong>연락처:</strong> {thread.clientPhone}
              </span>
            )}
            {thread.selectedPlan && (
              <span>
                <strong>선택 서비스:</strong> {thread.selectedPlan}
              </span>
            )}
            {thread.referenceUrl && (
              <a
                href={thread.referenceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-0.5 text-blue-600 dark:text-blue-400 hover:underline"
              >
                <span>참고 URL</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
          <p className="text-[11px] text-slate-600 dark:text-zinc-300 whitespace-pre-wrap line-clamp-4 bg-white/70 dark:bg-zinc-900/70 rounded-lg p-2.5 border border-slate-200/60 dark:border-zinc-800">
            {thread.initialSummary}
          </p>
        </div>
      )}

      {/* ─── Message Thread List ─── */}
      <div className="flex-1 overflow-y-auto p-4 md:p-5 space-y-3.5 select-text">
        <div className="flex justify-center">
          <div className="bg-slate-100 dark:bg-zinc-800/80 text-slate-500 dark:text-zinc-400 text-[11px] px-3 py-1 rounded-full inline-flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-blue-500" />
            <span>
              <strong>{thread.clientName}</strong>님과 {STUDIO_CONFIG.brandName}의 비공개 1:1
              상담방입니다.
            </span>
          </div>
        </div>

        {messages.map((msg) => {
          if (msg.senderRole === "system") {
            return (
              <div key={msg.id} className="flex justify-center">
                <span className="text-[11px] text-slate-400 dark:text-zinc-500 bg-slate-50 dark:bg-zinc-800/50 px-3 py-1 rounded-full border border-slate-200/60 dark:border-zinc-800">
                  {msg.content}
                </span>
              </div>
            )
          }

          const isMine =
            (viewerRole === "client" && msg.senderRole === "client") ||
            (viewerRole === "admin" && msg.senderRole === "admin")
          const isPending = msg.id.startsWith("temp-")

          if (isMine) {
            return (
              <div key={msg.id} className="flex flex-col items-end">
                <div
                  className={`max-w-xs sm:max-w-md md:max-w-lg bg-[#007AFF] text-white rounded-2xl rounded-br-xs px-4 py-2.5 shadow-xs text-xs leading-relaxed whitespace-pre-wrap break-words transition-opacity ${
                    isPending ? "opacity-80" : "opacity-100"
                  }`}
                >
                  {msg.content}
                </div>
                <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-400">
                  <span>{formatChatTime(msg.createdAt)}</span>
                  <CheckCheck
                    className={`w-3 h-3 ${isPending ? "text-slate-300" : "text-blue-500"}`}
                  />
                </div>
              </div>
            )
          }

          return (
            <div
              key={msg.id}
              className="flex items-start gap-2.5 max-w-xs sm:max-w-md md:max-w-lg"
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5 text-white ${
                  msg.senderRole === "admin"
                    ? "bg-gradient-to-tr from-blue-600 to-indigo-600"
                    : "bg-gradient-to-tr from-slate-600 to-zinc-700"
                }`}
              >
                {msg.senderName.slice(0, 1).toUpperCase()}
              </div>
              <div className="flex flex-col items-start min-w-0">
                <div className="flex items-center gap-1.5 mb-1 pl-1">
                  <span className="text-[11px] font-bold text-slate-700 dark:text-zinc-200">
                    {msg.senderName}
                  </span>
                  {msg.senderRole === "admin" && (
                    <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 font-semibold">
                      스튜디오
                    </span>
                  )}
                </div>
                <div className="bg-[#E9E9EB] dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 rounded-2xl rounded-tl-xs px-4 py-2.5 shadow-xs text-xs leading-relaxed whitespace-pre-wrap break-words">
                  {msg.content}
                </div>
                <span className="text-[10px] text-slate-400 mt-1 pl-1">
                  {formatChatTime(msg.createdAt)}
                </span>
              </div>
            </div>
          )
        })}

        <div ref={bottomRef} />
      </div>

      {/* ─── Bottom Input Bar or Closed Notice ─── */}
      <div className="p-3 border-t border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shrink-0">
        {error && (
          <div className="mb-2 text-[11px] text-rose-600 dark:text-rose-400 text-center">
            {error}
          </div>
        )}

        {isCompleted ? (
          <div className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-slate-100/90 dark:bg-zinc-800/70 text-xs text-slate-500 dark:text-zinc-400">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>종료된 상담입니다. 이전 대화 내역은 계속 열람하실 수 있습니다.</span>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void handleSend()
            }}
            className="flex items-center gap-2 max-w-4xl mx-auto"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={
                viewerRole === "admin"
                  ? `${thread.clientName}님에게 1:1 답변 보내기...`
                  : "추가 문의나 참고 링크를 자유롭게 남겨주세요..."
              }
              className="flex-1 bg-slate-100 dark:bg-zinc-800/90 border border-slate-200 dark:border-zinc-700/80 rounded-full px-4 py-2 text-xs text-slate-800 dark:text-zinc-100 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className="w-9 h-9 rounded-full bg-[#007AFF] hover:bg-blue-600 disabled:opacity-40 text-white flex items-center justify-center shadow-xs transition-all shrink-0 cursor-pointer"
              title="메시지 전송"
            >
              <Send className="w-4 h-4 ml-0.5" />
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
