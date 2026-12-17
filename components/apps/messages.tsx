"use client"

import { useCallback, useEffect, useState } from "react"
import {
  MessageSquare,
  Search,
  ShieldCheck,
  LogOut,
  Lock,
  Clock,
  Inbox,
  X,
  Loader2,
  RefreshCw,
  ArrowRight,
} from "lucide-react"
import { STUDIO_CONFIG } from "@/data/studio"
import { showNotification } from "@/components/NotificationBanner"
import {
  ADMIN_AUTH_CHANGED_EVENT,
  dispatchAdminAuthChanged,
} from "@/components/admin-login-modal"
import {
  CLIENT_CHAT_SESSIONS_UPDATED_EVENT,
  getClientChatSessions,
  removeClientChatSession,
  type ClientChatSession,
} from "@/lib/client-chat-sessions"
import {
  THREAD_STATUS_LABELS,
  THREAD_STATUS_STYLES,
  type ChatThreadPublic,
  type ChatThreadStatus,
} from "@/lib/validations/messages"
import { ChatThreadPane } from "@/components/messages/chat-thread-pane"

export interface MessagesProps {
  fullscreen?: boolean
  initialThreadId?: string
  navigationRequestId?: number
  onClose?: () => void
  onOpenFinderInquiry?: () => void
}

const ADMIN_STATUS_FILTERS: Array<{ id: ChatThreadStatus | "all"; label: string }> = [
  { id: "all", label: "전체" },
  { id: "new", label: "신규" },
  { id: "in_progress", label: "진행중" },
  { id: "completed", label: "완료" },
]

function formatShortDate(iso: string): string {
  try {
    const d = new Date(iso)
    const now = new Date()
    if (d.toDateString() === now.toDateString()) {
      return d.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })
    }
    return d.toLocaleDateString("ko-KR", { month: "numeric", day: "numeric" })
  } catch {
    return ""
  }
}

export function Messages({
  fullscreen = false,
  initialThreadId,
  navigationRequestId,
  onClose,
  onOpenFinderInquiry,
}: MessagesProps = {}) {
  const [isClosing, setIsClosing] = useState(false)

  // 관리자 서버 세션 상태
  const [isAdmin, setIsAdmin] = useState(false)
  const [isDevFallback, setIsDevFallback] = useState(false)
  const [showAdminModal, setShowAdminModal] = useState(false)
  const [adminUsername, setAdminUsername] = useState("")
  const [adminPassword, setAdminPassword] = useState("")
  const [adminError, setAdminError] = useState<string | null>(null)
  const [adminSubmitting, setAdminSubmitting] = useState(false)

  // 클라이언트 본인 세션 목록 (오직 본인 브라우저에 저장된 본인 1:1 방만 표시)
  const [clientSessions, setClientSessions] = useState<ClientChatSession[]>([])
  const [selectedClientThreadId, setSelectedClientThreadId] = useState<string | null>(null)

  // 관리자 전용 전체 클라이언트 대화방 목록
  const [adminThreads, setAdminThreads] = useState<ChatThreadPublic[]>([])
  const [selectedAdminThreadId, setSelectedAdminThreadId] = useState<string | null>(null)
  const [adminStatusFilter, setAdminStatusFilter] = useState<ChatThreadStatus | "all">("all")
  const [adminSearch, setAdminSearch] = useState("")
  const [loadingAdminThreads, setLoadingAdminThreads] = useState(false)

  // 1. 관리자 서버 세션 확인 및 상단 메뉴바 로그인/로그아웃 전역 동기화
  useEffect(() => {
    let active = true
    fetch("/api/admin/auth", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return
        setIsAdmin(Boolean(data?.isAdmin))
        setIsDevFallback(Boolean(data?.isDevFallback))
      })
      .catch(() => {})

    const handleAdminChanged = (e: Event) => {
      const detail = (e as CustomEvent<{ isAdmin?: boolean }>).detail
      if (typeof detail?.isAdmin === "boolean") {
        setIsAdmin(detail.isAdmin)
        if (!detail.isAdmin) {
          setAdminThreads([])
          setSelectedAdminThreadId(null)
        }
      }
    }
    window.addEventListener(ADMIN_AUTH_CHANGED_EVENT, handleAdminChanged)
    return () => {
      active = false
      window.removeEventListener(ADMIN_AUTH_CHANGED_EVENT, handleAdminChanged)
    }
  }, [])

  // 2. 클라이언트 본인 세션 동기화
  useEffect(() => {
    const syncClientSessions = () => {
      const list = getClientChatSessions()
      setClientSessions(list)
      setSelectedClientThreadId((prev) => {
        if (initialThreadId && list.some((s) => s.threadId === initialThreadId)) {
          return initialThreadId
        }
        if (prev && list.some((s) => s.threadId === prev)) return prev
        return list[0]?.threadId ?? null
      })
    }

    syncClientSessions()
    window.addEventListener(CLIENT_CHAT_SESSIONS_UPDATED_EVENT, syncClientSessions)
    window.addEventListener("storage", syncClientSessions)
    return () => {
      window.removeEventListener(CLIENT_CHAT_SESSIONS_UPDATED_EVENT, syncClientSessions)
      window.removeEventListener("storage", syncClientSessions)
    }
  }, [initialThreadId, navigationRequestId])

  // 외부에서 특정 threadId 지정해 열었을 때 반영
  useEffect(() => {
    if (!initialThreadId) return
    if (isAdmin) {
      setSelectedAdminThreadId(initialThreadId)
    } else {
      const sessions = getClientChatSessions()
      if (sessions.some((s) => s.threadId === initialThreadId)) {
        setSelectedClientThreadId(initialThreadId)
      }
    }
  }, [initialThreadId, navigationRequestId, isAdmin])

  // 3. 관리자 인박스 목록 조회 (초기 진입 · 필터/검색 변경 · 수동 새로고침 시에만 조회)
  const fetchAdminThreads = useCallback(
    async (silent = false) => {
      if (!isAdmin) return
      if (!silent) setLoadingAdminThreads(true)
      try {
        const params = new URLSearchParams()
        if (adminStatusFilter !== "all") params.set("status", adminStatusFilter)
        if (adminSearch.trim()) params.set("q", adminSearch.trim())
        const res = await fetch(`/api/messages/threads?${params.toString()}`, {
          cache: "no-store",
        })
        if (res.status === 401) {
          setIsAdmin(false)
          return
        }
        const data = await res.json().catch(() => ({}))
        if (res.ok && data?.ok && Array.isArray(data.threads)) {
          const list = data.threads as ChatThreadPublic[]
          setAdminThreads(list)
          setSelectedAdminThreadId((prev) => {
            if (prev && list.some((t) => t.id === prev)) return prev
            return list[0]?.id ?? null
          })
        }
      } finally {
        if (!silent) setLoadingAdminThreads(false)
      }
    },
    [isAdmin, adminStatusFilter, adminSearch],
  )

  useEffect(() => {
    if (!isAdmin) return
    void fetchAdminThreads(false)
  }, [isAdmin, fetchAdminThreads])

  // 관리자 로그인
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setAdminError(null)
    setAdminSubmitting(true)
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: adminUsername.trim(), password: adminPassword }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.ok) {
        setAdminError(data?.error || "인증에 실패했습니다.")
        return
      }
      setIsAdmin(true)
      dispatchAdminAuthChanged(true)
      setAdminUsername("")
      setAdminPassword("")
      setShowAdminModal(false)
      showNotification({
        app: "Messages",
        title: "관리자 상담 인박스 활성화",
        message: "클라이언트별 1:1 문의 대화방을 관리할 수 있습니다.",
        iconType: "messages",
      })
    } catch {
      setAdminError("서버 연결을 확인해 주세요.")
    } finally {
      setAdminSubmitting(false)
    }
  }

  // 관리자 로그아웃
  const handleAdminLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" }).catch(() => {})
    setIsAdmin(false)
    dispatchAdminAuthChanged(false)
    setAdminThreads([])
    setSelectedAdminThreadId(null)
    showNotification({
      app: "Messages",
      title: "관리자 모드 종료",
      message: "일반 클라이언트 뷰로 전환되었습니다.",
      iconType: "messages",
    })
  }

  const handleRequestClose = useCallback(() => {
    if (!onClose) return
    if (!fullscreen) {
      onClose()
      return
    }
    if (isClosing) return
    setIsClosing(true)
    window.setTimeout(() => {
      onClose()
    }, 180)
  }, [fullscreen, isClosing, onClose])

  useEffect(() => {
    if (!fullscreen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        if (showAdminModal) {
          setShowAdminModal(false)
          return
        }
        handleRequestClose()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [fullscreen, showAdminModal, handleRequestClose])

  const activeClientSession =
    clientSessions.find((s) => s.threadId === selectedClientThreadId) || null

  const totalAdminUnread = adminThreads.reduce((sum, t) => sum + (t.unreadByAdmin || 0), 0)

  return (
    <div
      className={
        fullscreen
          ? `fixed inset-0 z-[90] w-full h-[100dvh] flex flex-col bg-white dark:bg-zinc-900 font-sans select-none overflow-hidden transition-all duration-200 ${
              isClosing
                ? "opacity-0 scale-[0.985] pointer-events-none"
                : "animate-survey-app-curtain"
            }`
          : "flex flex-col h-full w-full bg-white dark:bg-zinc-900 font-sans select-none overflow-hidden relative"
      }
    >
      {/* ───────────────── TOP HEADER ───────────────── */}
      <div className="h-12 md:h-13 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between px-3.5 md:px-5 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md shrink-0 z-20">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <MessageSquare className="w-4 h-4" />
          </div>
          <span className="font-bold text-sm text-slate-900 dark:text-zinc-100 truncate">
            {isAdmin ? "클라이언트 1:1 상담 인박스" : "1:1 제작 상담"}
          </span>
          {isAdmin && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 shrink-0">
              관리자
            </span>
          )}
          {isAdmin && totalAdminUnread > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold bg-blue-600 text-white shrink-0">
              {totalAdminUnread}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isAdmin ? (
            <button
              type="button"
              onClick={() => void handleAdminLogout()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-zinc-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-medium text-slate-600 hover:text-rose-600 dark:text-zinc-300 dark:hover:text-rose-400 transition-colors cursor-pointer"
              title="관리자 로그아웃"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">관리자 종료</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setAdminError(null)
                setShowAdminModal(true)
              }}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-[11px] font-medium text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
              title="스튜디오 관리자 로그인"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">관리자</span>
            </button>
          )}
          {fullscreen && (
            <button
              type="button"
              onClick={handleRequestClose}
              className="ml-1 inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-zinc-300 transition-colors cursor-pointer shrink-0"
              title="데스크톱으로 돌아가기 (ESC)"
            >
              <span className="hidden sm:inline text-[10px] font-mono text-slate-400 dark:text-zinc-500">
                ESC
              </span>
              <span>닫기</span>
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* ───────────────── MAIN BODY ───────────────── */}
      {isAdmin ? (
        /* ─────────── ADMIN INBOX MODE ─────────── */
        <div className="flex-1 flex flex-col landscape:flex-row md:flex-row overflow-hidden min-h-0">
          {/* Left Sidebar: All Client Threads */}
          <aside className="w-full landscape:w-68 md:w-72 border-b landscape:border-b-0 landscape:border-r md:border-b-0 md:border-r border-slate-200/80 dark:border-zinc-800 flex flex-col bg-slate-50/70 dark:bg-zinc-950/70 shrink-0 min-h-0 max-h-48 landscape:max-h-none md:max-h-none">
            <div className="p-2.5 border-b border-slate-200/70 dark:border-zinc-800 space-y-2 shrink-0">
              <div className="flex items-center gap-1.5">
                <div className="flex-1 flex items-center gap-1.5 bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs">
                  <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={adminSearch}
                    onChange={(e) => setAdminSearch(e.target.value)}
                    placeholder="클라이언트 · 접수번호 검색"
                    className="bg-transparent outline-none w-full text-xs text-slate-800 dark:text-zinc-100 placeholder:text-slate-400"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => void fetchAdminThreads(true)}
                  className="p-1.5 rounded-lg border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors cursor-pointer shrink-0"
                  title="상담 목록 새로고침"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
                {ADMIN_STATUS_FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setAdminStatusFilter(f.id)}
                    className={`px-2 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      adminStatusFilter === f.id
                        ? "bg-blue-600 text-white"
                        : "bg-slate-200/60 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-200"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-zinc-800/60">
              {loadingAdminThreads && adminThreads.length === 0 ? (
                <div className="py-10 flex items-center justify-center text-xs text-slate-400 gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>불러오는 중...</span>
                </div>
              ) : adminThreads.length === 0 ? (
                <div className="py-10 px-4 text-center text-xs text-slate-400 dark:text-zinc-500 space-y-1">
                  <Inbox className="w-6 h-6 mx-auto opacity-50" />
                  <p>접수된 클라이언트 상담이 없습니다.</p>
                </div>
              ) : (
                adminThreads.map((t) => {
                  const active = selectedAdminThreadId === t.id
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedAdminThreadId(t.id)}
                      className={`w-full text-left p-3 transition-colors cursor-pointer space-y-1 ${
                        active
                          ? "bg-blue-50/90 dark:bg-blue-950/40"
                          : "hover:bg-slate-100/80 dark:hover:bg-zinc-800/40"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate">
                            {t.clientName}
                          </span>
                          {t.clientCompany && (
                            <span className="text-[10px] text-slate-400 truncate">
                              {t.clientCompany}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono shrink-0">
                          {formatShortDate(t.lastMessageAt)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                          {t.lastMessagePreview}
                        </p>
                        {t.unreadByAdmin > 0 && (
                          <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold bg-blue-600 text-white shrink-0">
                            {t.unreadByAdmin}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-1 pt-0.5">
                        <span className="text-[10px] font-mono text-slate-400">
                          {t.inquiryId}
                        </span>
                        <span
                          className={`text-[9px] font-semibold px-1.5 py-0.2 rounded-full border ${THREAD_STATUS_STYLES[t.status]}`}
                        >
                          {THREAD_STATUS_LABELS[t.status]}
                        </span>
                      </div>
                    </button>
                  )
                })
              )}
            </div>
          </aside>

          {/* Right Pane: Selected Client 1:1 Thread */}
          {selectedAdminThreadId ? (
            <ChatThreadPane
              key={selectedAdminThreadId}
              threadId={selectedAdminThreadId}
              viewerRole="admin"
              onThreadUpdated={(updated) => {
                setAdminThreads((prev) =>
                  prev.map((item) => (item.id === updated.id ? updated : item)),
                )
              }}
              onThreadEnded={(endedId) => {
                setAdminThreads((prev) => {
                  const next = prev.filter((item) => item.id !== endedId)
                  setSelectedAdminThreadId(next[0]?.id ?? null)
                  return next
                })
              }}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-400 dark:text-zinc-500 space-y-1.5">
              <Inbox className="w-8 h-8 stroke-[1.5] opacity-60" />
              <p className="text-xs font-medium">좌측에서 상담할 클라이언트를 선택해 주세요.</p>
            </div>
          )}
        </div>
      ) : clientSessions.length === 0 ? (
        /* ─────────── EMPTY CLIENT STATE (메시지 안내만 표시) ─────────── */
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center bg-slate-50/40 dark:bg-zinc-950/50 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div className="space-y-1 max-w-sm">
            <p className="text-sm font-bold text-slate-900 dark:text-zinc-100">
              진행 중인 1:1 상담 메시지가 없습니다
            </p>
            <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
              Finder(제작 문의)에서 의뢰를 접수하시면 담당 매니저와 1:1로 대화할 수 있는 전용
              메시지방이 자동으로 열립니다.
            </p>
          </div>
          {onOpenFinderInquiry && (
            <button
              type="button"
              onClick={onOpenFinderInquiry}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <span>제작 문의 작성하기</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ) : (
        /* ─────────── CLIENT PRIVATE 1:1 MODE ─────────── */
        <div className="flex-1 flex flex-col landscape:flex-row md:flex-row overflow-hidden min-h-0">
          {/* Left Sidebar: ONLY this client's own room(s) */}
          <aside className="w-full landscape:w-60 md:w-64 border-b landscape:border-b-0 landscape:border-r md:border-b-0 md:border-r border-slate-200/80 dark:border-zinc-800 flex flex-col justify-between bg-slate-50/70 dark:bg-zinc-950/70 shrink-0">
            <div className="flex flex-col min-h-0">
              <div className="px-3 py-2.5 border-b border-slate-200/70 dark:border-zinc-800 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                  내 상담방 ({clientSessions.length})
                </span>
              </div>

              <div className="flex flex-row landscape:flex-col md:flex-col overflow-x-auto landscape:overflow-y-auto md:overflow-y-auto p-1.5 gap-1.5 landscape:gap-1 md:gap-1 scrollbar-none">
                {clientSessions.map((session) => {
                  const active = selectedClientThreadId === session.threadId
                  return (
                    <button
                      key={session.threadId}
                      type="button"
                      onClick={() => setSelectedClientThreadId(session.threadId)}
                      className={`text-left px-3 py-2 rounded-xl transition-colors cursor-pointer shrink-0 ${
                        active
                          ? "bg-blue-600 text-white shadow-xs"
                          : "bg-white/80 dark:bg-zinc-900/70 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-800 dark:text-zinc-100 border border-slate-200/70 dark:border-zinc-800"
                      }`}
                    >
                      <div className="text-xs font-bold truncate">
                        {session.clientName}
                        {session.clientCompany ? ` · ${session.clientCompany}` : ""}
                      </div>
                      <div
                        className={`text-[10px] font-mono mt-0.5 ${
                          active ? "text-blue-100" : "text-slate-400 dark:text-zinc-500"
                        }`}
                      >
                        {session.inquiryId}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="hidden landscape:block md:block p-3 border-t border-slate-200/70 dark:border-zinc-800 space-y-1 text-[11px] text-slate-500 dark:text-zinc-400">
              <div className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-zinc-300">
                <Lock className="w-3 h-3 text-emerald-500" />
                <span>비공개 1:1 보호 적용됨</span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px]">
                <Clock className="w-3 h-3 text-slate-400" />
                <span>{STUDIO_CONFIG.responseSla}</span>
              </div>
            </div>
          </aside>

          {/* Right Pane: Client's Own 1:1 Thread */}
          {activeClientSession ? (
            <ChatThreadPane
              key={activeClientSession.threadId}
              threadId={activeClientSession.threadId}
              viewerRole="client"
              accessToken={activeClientSession.accessToken}
              onThreadEnded={(endedId) => {
                const remaining = removeClientChatSession(endedId)
                setClientSessions(remaining)
                setSelectedClientThreadId(remaining[0]?.threadId ?? null)
              }}
              onAccessDenied={() => {
                const remaining = removeClientChatSession(activeClientSession.threadId)
                setClientSessions(remaining)
                setSelectedClientThreadId(remaining[0]?.threadId ?? null)
              }}
            />
          ) : null}
        </div>
      )}

      {/* ───────────────── ADMIN LOGIN MODAL ───────────────── */}
      {showAdminModal && (
        <div
          className="absolute inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowAdminModal(false)}
        >
          <form
            onSubmit={handleAdminLogin}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs rounded-2xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-5 shadow-2xl space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                  관리자 인박스 인증
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAdminModal(false)}
                className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-relaxed">
              전체 클라이언트별 1:1 상담 목록을 확인하고 답변하려면 관리자 아이디와 비밀번호를 입력해 주세요.
            </p>

            {isDevFallback && (
              <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/50 px-2.5 py-1.5 text-[10px] text-amber-700 dark:text-amber-300">
                개발 환경 기본 계정: <code className="font-mono font-bold">admin / admin</code>{" "}
                (운영 시 <code className="font-mono">ADMIN_ID / ADMIN_PASSWORD</code> 설정)
              </div>
            )}

            {adminError && (
              <p className="text-[11px] text-rose-600 dark:text-rose-400">{adminError}</p>
            )}

            <div className="space-y-2">
              <input
                type="text"
                required
                autoFocus
                autoComplete="username"
                value={adminUsername}
                onChange={(e) => setAdminUsername(e.target.value)}
                placeholder="관리자 아이디"
                className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500"
              />

              <input
                type="password"
                required
                autoComplete="current-password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="관리자 비밀번호"
                className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={adminSubmitting}
              className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              {adminSubmitting ? "인증 중..." : "관리자 인박스 열기"}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
