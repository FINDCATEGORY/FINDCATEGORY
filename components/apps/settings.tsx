"use client"

import type React from "react"
import { useCallback, useEffect, useMemo, useState } from "react"
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  FileArchive,
  FolderCog,
  KeyRound,
  Link2,
  Loader2,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react"
import {
  ADMIN_AUTH_CHANGED_EVENT,
  dispatchAdminAuthChanged,
} from "@/components/admin-login-modal"
import { showNotification } from "@/components/NotificationBanner"
import {
  formatBytes,
  type DownloadItemStored,
} from "@/lib/validations/downloads"
import type { InquiryPrefillDraft } from "@/components/studio/types"

export interface SettingsProps {
  fullscreen?: boolean
  initialCategory?: string
  navigationRequestId?: number
  onClose?: () => void
  onStartInquiry?: (draft?: InquiryPrefillDraft) => void
}

function generateRandomAccessCode(existingCodes?: Set<string>): string {
  for (let i = 0; i < 30; i += 1) {
    const candidate = String(Math.floor(100000 + Math.random() * 900000))
    if (!existingCodes || !existingCodes.has(candidate)) {
      return candidate
    }
  }
  return String(Math.floor(100000 + Math.random() * 900000))
}

export function Settings({
  fullscreen = false,
  onClose,
}: SettingsProps = {}) {
  const [isClosing, setIsClosing] = useState(false)

  // 관리자 인증 상태
  const [authChecked, setAuthChecked] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [adminId, setAdminId] = useState<string>("")
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [loginError, setLoginError] = useState<string | null>(null)
  const [loginSubmitting, setLoginSubmitting] = useState(false)

  // 터미널 다운로드 코드 목록 상태
  const [items, setItems] = useState<DownloadItemStored[]>([])
  const [loadingItems, setLoadingItems] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [listError, setListError] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  // 신규 등록 폼 상태 (구글 드라이브 링크 전용)
  const [accessCode, setAccessCode] = useState("")
  const [title, setTitle] = useState("")
  const [externalUrl, setExternalUrl] = useState("")
  const [formSubmitting, setFormSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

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
        handleRequestClose()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [fullscreen, handleRequestClose])

  const fetchAuthStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/auth", { cache: "no-store" })
      const data = await res.json().catch(() => ({}))
      setIsAdmin(Boolean(data?.isAdmin))
      setAdminId(typeof data?.adminId === "string" ? data.adminId : "")
    } catch {
      setIsAdmin(false)
      setAdminId("")
    } finally {
      setAuthChecked(true)
    }
  }, [])

  // 초기 세션 확인 및 전역 관리자 로그인/로그아웃 동기화
  useEffect(() => {
    void fetchAuthStatus()

    const handleAdminChanged = (e: Event) => {
      const detail = (e as CustomEvent<{ isAdmin?: boolean }>).detail
      if (typeof detail?.isAdmin === "boolean") {
        setIsAdmin(detail.isAdmin)
        if (!detail.isAdmin) {
          setItems([])
          setAdminId("")
        } else {
          void fetchAuthStatus()
        }
      }
    }
    window.addEventListener(ADMIN_AUTH_CHANGED_EVENT, handleAdminChanged)
    return () => window.removeEventListener(ADMIN_AUTH_CHANGED_EVENT, handleAdminChanged)
  }, [fetchAuthStatus])

  const fetchDownloadItems = useCallback(async () => {
    if (!isAdmin) return
    setLoadingItems(true)
    setListError(null)
    try {
      const res = await fetch("/api/downloads", { cache: "no-store" })
      const data = await res.json().catch(() => ({}))
      if (res.ok && data?.ok && Array.isArray(data.items)) {
        setItems(data.items as DownloadItemStored[])
      } else {
        setListError(data?.error || "목록을 불러오지 못했습니다.")
      }
    } catch {
      setListError("네트워크 오류로 목록을 불러오지 못했습니다.")
    } finally {
      setLoadingItems(false)
    }
  }, [isAdmin])

  useEffect(() => {
    if (isAdmin) {
      void fetchDownloadItems()
    }
  }, [isAdmin, fetchDownloadItems])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loginSubmitting || !username.trim() || !password.trim()) return
    setLoginError(null)
    setLoginSubmitting(true)
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.ok) {
        setLoginError(data?.error || "관리자 아이디 또는 비밀번호가 일치하지 않습니다.")
        return
      }
      setIsAdmin(true)
      setAdminId(username.trim())
      setUsername("")
      setPassword("")
      dispatchAdminAuthChanged(true)
      showNotification({
        app: "Settings",
        title: "관리자 로그인 완료",
        message: "구글 드라이브 다운로드 코드 관리를 시작할 수 있습니다.",
        iconType: "system",
      })
    } catch {
      setLoginError("서버 연결을 확인해 주세요.")
    } finally {
      setLoginSubmitting(false)
    }
  }

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" }).catch(() => {})
    setIsAdmin(false)
    setAdminId("")
    setItems([])
    dispatchAdminAuthChanged(false)
    showNotification({
      app: "Settings",
      title: "관리자 로그아웃",
      message: "관리자 세션이 종료되었습니다.",
      iconType: "system",
    })
  }

  const duplicateItem = useMemo(() => {
    const normalized = accessCode.trim().toUpperCase()
    if (!normalized) return null
    return (
      items.find((item) => item.accessCode.trim().toUpperCase() === normalized) || null
    )
  }, [accessCode, items])

  const handleCreateDownload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (formSubmitting) return
    setFormError(null)

    if (!accessCode.trim() || !title.trim()) {
      setFormError("숫자 액세스 코드와 파일 제목을 입력해 주세요.")
      return
    }
    if (duplicateItem) {
      const msg = `이미 사용 중인 액세스 코드입니다 (${duplicateItem.accessCode} · ${duplicateItem.title}). 다른 숫자를 입력해 주세요.`
      setFormError(msg)
      showNotification({
        app: "Settings",
        title: "액세스 코드 중복",
        message: msg,
        iconType: "system",
      })
      return
    }
    if (!externalUrl.trim()) {
      setFormError("구글 드라이브 공유 링크를 입력해 주세요.")
      return
    }

    setFormSubmitting(true)
    try {
      const res = await fetch("/api/downloads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accessCode: accessCode.trim(),
          title: title.trim(),
          externalUrl: externalUrl.trim(),
        }),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.ok || !data?.item) {
        const errMsg = data?.error || "다운로드 코드 등록에 실패했습니다."
        setFormError(errMsg)
        if (errMsg.includes("이미 등록된") || res.status === 409) {
          showNotification({
            app: "Settings",
            title: "액세스 코드 중복",
            message: errMsg,
            iconType: "system",
          })
        }
        return
      }

      const created = data.item as DownloadItemStored
      setItems((prev) => [created, ...prev])
      setAccessCode("")
      setTitle("")
      setExternalUrl("")

      showNotification({
        app: "Settings",
        title: "다운로드 코드 발급 완료",
        message: `다운로드 코드 ${created.accessCode} (${created.title})가 등록되었습니다.`,
        iconType: "system",
      })
    } catch {
      setFormError("네트워크 오류로 등록하지 못했습니다.")
    } finally {
      setFormSubmitting(false)
    }
  }

  const handleDeleteItem = async (item: DownloadItemStored) => {
    if (deletingId) return
    setDeletingId(item.id)
    setListError(null)
    try {
      const res = await fetch(`/api/downloads/${encodeURIComponent(item.id)}`, {
        method: "DELETE",
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.ok) {
        setListError(data?.error || "다운로드 코드 삭제에 실패했습니다.")
        return
      }
      setItems((prev) => prev.filter((it) => it.id !== item.id))
      setConfirmDeleteId(null)
      showNotification({
        app: "Settings",
        title: "다운로드 코드 삭제 완료",
        message: `${item.accessCode} (${item.title}) 항목이 삭제되었습니다.`,
        iconType: "system",
      })
    } catch {
      setListError("네트워크 오류로 삭제하지 못했습니다.")
    } finally {
      setDeletingId(null)
    }
  }

  const handleCopyCode = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 1600)
    } catch {}
  }

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return items
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.accessCode.toLowerCase().includes(q) ||
        item.downloadCode.toLowerCase().includes(q) ||
        (item.externalUrl || "").toLowerCase().includes(q),
    )
  }, [items, searchQuery])

  return (
    <div
      className={
        fullscreen
          ? `fixed inset-0 z-[90] w-full h-[100dvh] flex flex-col bg-[#f5f5f7] dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 font-sans select-none overflow-hidden transition-all duration-200 ${
              isClosing
                ? "opacity-0 scale-[0.985] pointer-events-none"
                : "animate-survey-app-curtain"
            }`
          : "flex flex-col h-full w-full bg-[#f5f5f7] dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 font-sans select-none overflow-hidden"
      }
    >
      {/* ───────────────── TOP HEADER ───────────────── */}
      <div className="h-12 md:h-13 border-b border-slate-200/80 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md px-3.5 md:px-5 flex items-center justify-between gap-2 shrink-0 z-20">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 flex items-center justify-center shrink-0">
            <FolderCog className="w-4 h-4" />
          </div>
          <span className="font-bold text-sm text-slate-900 dark:text-zinc-100 truncate">
            설정 · 관리자 콘솔
          </span>
          {isAdmin && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 shrink-0">
              <ShieldCheck className="w-3 h-3" />
              <span>{adminId || "admin"}</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isAdmin && (
            <>
              <button
                type="button"
                onClick={() => void fetchDownloadItems()}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-zinc-300 transition-colors cursor-pointer"
                title="목록 새로고침"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingItems ? "animate-spin" : ""}`} />
                <span className="hidden sm:inline">새로고침</span>
              </button>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-rose-50 dark:hover:bg-rose-950/30 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-rose-600 dark:text-zinc-300 dark:hover:text-rose-400 transition-colors cursor-pointer"
                title="관리자 로그아웃"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">로그아웃</span>
              </button>
            </>
          )}
          {fullscreen && (
            <button
              type="button"
              onClick={handleRequestClose}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-zinc-300 transition-colors cursor-pointer shrink-0"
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

      {/* ───────────────── BODY ───────────────── */}
      {!authChecked ? (
        <div className="flex-1 flex items-center justify-center gap-2 text-xs text-slate-400">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>관리자 세션 확인 중...</span>
        </div>
      ) : !isAdmin ? (
        /* ─────────── ADMIN LOGIN GATE ─────────── */
        <div className="flex-1 overflow-y-auto flex items-center justify-center p-5">
          <form
            onSubmit={handleLogin}
            className="w-full max-w-sm rounded-3xl border border-black/[0.06] dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-7 shadow-[0_8px_30px_rgba(0,0,0,0.06)] space-y-5"
          >
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 flex items-center justify-center mx-auto shadow-sm">
                <Lock className="w-5 h-5" />
              </div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-zinc-50">
                관리자 로그인
              </h1>
            </div>

            {loginError && (
              <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-300">
                {loginError}
              </div>
            )}

            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-zinc-300">
                  관리자 아이디
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="아이디를 입력하세요"
                  className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3.5 py-2.5 text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-zinc-300">
                  비밀번호
                </label>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="비밀번호를 입력하세요"
                  className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3.5 py-2.5 text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loginSubmitting || !username.trim() || !password.trim()}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-2.5 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              {loginSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>인증 중...</span>
                </>
              ) : (
                <>
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>관리자 로그인</span>
                </>
              )}
            </button>
          </form>
        </div>
      ) : (
        /* ─────────── GOOGLE DRIVE LINK MANAGER ─────────── */
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 select-text">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* 상단 요약 배너 */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  GOOGLE DRIVE DOWNLOAD MANAGER
                </p>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
                  터미널 다운로드 코드 관리
                </h1>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  구글 드라이브 공유 링크와 숫자 액세스 코드를 등록하면, 고객이 터미널(다운로드) 창에서 코드를 입력해 바로 내려받을 수 있습니다.
                </p>
              </div>
              <div className="inline-flex items-center gap-2 self-start sm:self-auto rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 py-2 text-xs">
                <FileArchive className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span className="text-slate-500 dark:text-zinc-400">등록된 코드</span>
                <span className="font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                  {items.length}건
                </span>
              </div>
            </div>

            {/* 2단 레이아웃: 좌측 링크 등록 / 우측 발급 코드 목록 */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* 좌측: 새 구글 드라이브 다운로드 코드 등록 */}
              <form
                onSubmit={handleCreateDownload}
                className="lg:col-span-5 rounded-3xl border border-black/[0.06] dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 shadow-[0_2px_16px_rgba(0,0,0,0.03)] space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                    새 다운로드 코드 등록
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 dark:bg-blue-950/50 border border-blue-200/70 dark:border-blue-800/60 px-2.5 py-0.5 text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                    <Link2 className="w-3 h-3" />
                    <span>Google Drive 링크</span>
                  </span>
                </div>

                {formError && (
                  <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-300">
                    {formError}
                  </div>
                )}

                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-zinc-300">
                      고객 입력 액세스 코드 (숫자) *
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        required
                        value={accessCode}
                        onChange={(e) => {
                          setAccessCode(e.target.value.replace(/\D/g, ""))
                          if (formError) setFormError(null)
                        }}
                        placeholder="예: 482913"
                        className={`flex-1 rounded-xl border bg-slate-50 dark:bg-zinc-950 px-3 py-2 font-mono text-xs text-slate-900 dark:text-zinc-100 outline-none transition-colors ${
                          duplicateItem
                            ? "border-rose-500 focus:border-rose-500 ring-2 ring-rose-500/15"
                            : "border-slate-200 dark:border-zinc-700 focus:border-blue-500"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const existing = new Set(
                            items.map((item) => item.accessCode.trim().toUpperCase()),
                          )
                          setAccessCode(generateRandomAccessCode(existing))
                          if (formError) setFormError(null)
                        }}
                        className="px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 text-[11px] font-medium text-slate-700 dark:text-zinc-200 cursor-pointer shrink-0 transition-colors"
                      >
                        자동 생성
                      </button>
                    </div>
                    {duplicateItem && (
                      <div className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200/80 dark:border-rose-900/60 px-2.5 py-1.5 text-[11px] font-medium text-rose-600 dark:text-rose-300 w-full">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">
                          이미 사용 중인 코드입니다 ({duplicateItem.title}). 다른 숫자를 입력해 주세요.
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-zinc-300">
                      파일 / 패키지 제목 *
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="예: 브랜드 로고 원본 및 가이드라인.zip"
                      className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-zinc-300">
                      구글 드라이브 공유 링크 *
                    </label>
                    <input
                      type="url"
                      required
                      value={externalUrl}
                      onChange={(e) => setExternalUrl(e.target.value)}
                      placeholder="https://drive.google.com/file/d/..."
                      className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500"
                    />
                    <p className="text-[11px] text-slate-400 dark:text-zinc-500">
                      구글 드라이브에서 &apos;링크가 있는 모든 사용자(뷰어)&apos;로 공유한 링크를 붙여넣어 주세요.
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-2.5 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                >
                  {formSubmitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>등록 중...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      <span>다운로드 코드 발급</span>
                    </>
                  )}
                </button>
              </form>

              {/* 우측: 발급된 다운로드 코드 목록 */}
              <div className="lg:col-span-7 rounded-3xl border border-black/[0.06] dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 shadow-[0_2px_16px_rgba(0,0,0,0.03)] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                    발급된 다운로드 코드 목록 ({filteredItems.length})
                  </h2>

                  <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-1.5 text-xs sm:w-56">
                    <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="코드 · 파일명 검색"
                      className="bg-transparent outline-none w-full text-xs text-slate-800 dark:text-zinc-100 placeholder:text-slate-400"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>

                {listError && (
                  <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-300">
                    {listError}
                  </div>
                )}

                {loadingItems && items.length === 0 ? (
                  <div className="py-14 flex items-center justify-center gap-2 text-xs text-slate-400">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>목록을 불러오는 중...</span>
                  </div>
                ) : filteredItems.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-200 dark:border-zinc-800 py-14 px-4 text-center space-y-1.5">
                    <FileArchive className="w-7 h-7 mx-auto text-slate-300 dark:text-zinc-600" />
                    <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                      {searchQuery
                        ? "검색 조건과 일치하는 코드가 없습니다."
                        : "아직 등록된 다운로드 코드가 없습니다."}
                    </p>
                    {!searchQuery && (
                      <p className="text-[11px] text-slate-400 dark:text-zinc-500">
                        좌측 폼에서 구글 드라이브 공유 링크와 숫자 코드를 등록해 보세요.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {filteredItems.map((item) => {
                      const isConfirming = confirmDeleteId === item.id
                      const isDeleting = deletingId === item.id
                      const isGdrive = (item.externalUrl || "").includes("drive.google.com")
                      return (
                        <div
                          key={item.id}
                          className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-1.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="px-2.5 py-0.5 rounded-lg bg-blue-600/10 dark:bg-blue-500/15 border border-blue-600/20 dark:border-blue-500/30 text-blue-700 dark:text-blue-300 font-mono font-bold text-[11px]">
                                {item.accessCode}
                              </span>
                              <button
                                type="button"
                                onClick={() => void handleCopyCode(item.id, item.accessCode)}
                                className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100 cursor-pointer transition-colors"
                                title="고객 전달용 숫자 액세스 코드 복사"
                              >
                                {copiedId === item.id ? (
                                  <>
                                    <Check className="w-3 h-3 text-emerald-500" />
                                    <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                                      복사됨
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3" />
                                    <span>코드 복사</span>
                                  </>
                                )}
                              </button>
                              <a
                                href={`/api/downloads/file/${encodeURIComponent(item.accessCode)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-blue-600 dark:text-zinc-400 dark:hover:text-blue-400 hover:underline"
                              >
                                <span>바로 이동</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>

                            <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-zinc-100 truncate">
                              {item.title}
                            </div>

                            <div className="text-[11px] text-slate-400 dark:text-zinc-500 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                              <span>
                                {item.sourceType === "upload"
                                  ? `${item.originalFileName || "파일"} (${formatBytes(item.fileSize)})`
                                  : isGdrive
                                    ? "Google Drive"
                                    : "외부 링크"}
                              </span>
                              <span>다운로드 {item.downloadCount}회</span>
                              {item.externalUrl && (
                                <a
                                  href={item.externalUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-600/80 dark:text-blue-400/80 hover:underline truncate max-w-[220px]"
                                >
                                  원본 링크 확인
                                </a>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                            {isConfirming ? (
                              <>
                                <button
                                  type="button"
                                  disabled={isDeleting}
                                  onClick={() => void handleDeleteItem(item)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-[11px] font-semibold text-white transition-colors cursor-pointer"
                                >
                                  {isDeleting ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  ) : (
                                    <Trash2 className="w-3.5 h-3.5" />
                                  )}
                                  <span>{isDeleting ? "삭제 중..." : "삭제 확인"}</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={isDeleting}
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 text-[11px] font-medium text-slate-500 dark:text-zinc-300 transition-colors cursor-pointer"
                                >
                                  취소
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-rose-300 dark:hover:border-rose-500/50 hover:bg-rose-50 dark:hover:bg-rose-500/10 text-[11px] font-medium text-slate-500 hover:text-rose-600 dark:text-zinc-400 dark:hover:text-rose-400 transition-colors cursor-pointer"
                                title="다운로드 코드 삭제"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>삭제</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
