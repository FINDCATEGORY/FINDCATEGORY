"use client"

import type React from "react"
import { useCallback, useEffect, useRef, useState } from "react"
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Link2,
  Loader2,
  Plus,
  RefreshCw,
  ShieldCheck,
  Terminal as TerminalIcon,
  Trash2,
  X,
} from "lucide-react"
import { ADMIN_AUTH_CHANGED_EVENT } from "@/components/admin-login-modal"
import { showNotification } from "@/components/NotificationBanner"
import {
  formatBytes,
  type DownloadItemPublic,
  type DownloadItemStored,
} from "@/lib/validations/downloads"

type TerminalLogItem =
  | {
      id: string
      kind: "command"
      promptUser: string
      input: string
    }
  | {
      id: string
      kind: "info"
      lines: string[]
    }
  | {
      id: string
      kind: "error"
      lines: string[]
    }
  | {
      id: string
      kind: "download"
      item: DownloadItemPublic
      downloadPath: string
    }

function generateRandomAccessCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000))
}

export interface TerminalProps {
  fullscreen?: boolean
  onClose?: () => void
}

export function Terminal({ fullscreen = false, onClose }: TerminalProps = {}) {
  const [isClosing, setIsClosing] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [adminPanelOpen, setAdminPanelOpen] = useState(false)
  const [loginTime, setLoginTime] = useState("")
  const [logs, setLogs] = useState<TerminalLogItem[]>([])
  const [currentInput, setCurrentInput] = useState("")
  const [verifying, setVerifying] = useState(false)
  const [commandHistory, setCommandHistory] = useState<string[]>([])
  const [historyCursor, setHistoryCursor] = useState<number>(-1)

  // 관리자 다운로드 목록 및 등록 폼 상태 (구글 드라이브 링크 전용)
  const [adminItems, setAdminItems] = useState<DownloadItemStored[]>([])
  const [loadingAdminItems, setLoadingAdminItems] = useState(false)
  const [accessCode, setAccessCode] = useState("")
  const [title, setTitle] = useState("")
  const [externalUrl, setExternalUrl] = useState("")
  const [formSubmitting, setFormSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const inputRef = useRef<HTMLInputElement>(null)
  const terminalRef = useRef<HTMLDivElement>(null)

  const promptUser = isAdmin ? "admin" : "guest"

  // 관리자 세션 상태 확인 및 상단 로고 메뉴 / Messages 로그인 상태 실시간 동기화
  useEffect(() => {
    setLoginTime(new Date().toLocaleString("ko-KR"))

    let active = true
    fetch("/api/admin/auth", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (active) setIsAdmin(Boolean(data?.isAdmin))
      })
      .catch(() => {})

    const handleAdminChanged = (e: Event) => {
      const detail = (e as CustomEvent<{ isAdmin?: boolean }>).detail
      if (typeof detail?.isAdmin === "boolean") {
        setIsAdmin(detail.isAdmin)
        if (!detail.isAdmin) {
          setAdminPanelOpen(false)
          setAdminItems([])
        }
      }
    }
    window.addEventListener(ADMIN_AUTH_CHANGED_EVENT, handleAdminChanged)
    return () => {
      active = false
      window.removeEventListener(ADMIN_AUTH_CHANGED_EVENT, handleAdminChanged)
    }
  }, [])

  const fetchAdminDownloads = useCallback(async () => {
    if (!isAdmin) return
    setLoadingAdminItems(true)
    try {
      const res = await fetch("/api/downloads", { cache: "no-store" })
      if (res.status === 401) {
        setIsAdmin(false)
        setAdminPanelOpen(false)
        return
      }
      const data = await res.json().catch(() => ({}))
      if (res.ok && data?.ok && Array.isArray(data.items)) {
        setAdminItems(data.items as DownloadItemStored[])
      }
    } finally {
      setLoadingAdminItems(false)
    }
  }, [isAdmin])

  useEffect(() => {
    if (isAdmin) {
      void fetchAdminDownloads()
    }
  }, [isAdmin, fetchAdminDownloads])

  useEffect(() => {
    if (!adminPanelOpen && terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight
    }
  }, [logs, adminPanelOpen, verifying])

  const appendLog = (entry: TerminalLogItem) => {
    setLogs((prev) => [...prev, entry])
  }

  const handleTerminalSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = currentInput.trim()
    if (!trimmed || verifying) return

    setCommandHistory((prev) => [trimmed, ...prev.slice(0, 29)])
    setHistoryCursor(-1)
    setCurrentInput("")

    const lower = trimmed.toLowerCase()
    if (lower === "clear" || lower === "cls") {
      setLogs([])
      return
    }

    appendLog({
      id: `cmd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind: "command",
      promptUser,
      input: trimmed,
    })

    if (lower === "help") {
      appendLog({
        id: `help-${Date.now()}`,
        kind: "info",
        lines: [
          "사용 가능한 명령어:",
          "  <액세스 코드>   전달받은 코드를 입력하면 클릭 가능한 다운로드 코드가 발급됩니다.",
          "  clear           터미널 출력 내역을 초기화합니다.",
          ...(isAdmin
            ? [
                "  ls              (관리자) 등록된 액세스 코드 목록을 출력합니다.",
                "  admin           (관리자) 코드 · 파일 관리 패널을 엽니다.",
              ]
            : []),
        ],
      })
      return
    }

    if (lower === "admin" && isAdmin) {
      setAdminPanelOpen(true)
      return
    }

    if (lower === "ls" && isAdmin) {
      if (adminItems.length === 0) {
        appendLog({
          id: `ls-${Date.now()}`,
          kind: "info",
          lines: ["등록된 다운로드 코드가 없습니다. 하단 [코드 · 파일 관리]에서 추가하세요."],
        })
      } else {
        appendLog({
          id: `ls-${Date.now()}`,
          kind: "info",
          lines: [
            `총 ${adminItems.length}개 항목:`,
            ...adminItems.map(
              (item) =>
                `  ${item.accessCode.padEnd(14, " ")} -> ${item.downloadCode}  (${item.title})`,
            ),
          ],
        })
      }
      return
    }

    // 액세스 코드 검증 요청
    setVerifying(true)
    try {
      const res = await fetch("/api/downloads/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: trimmed }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.ok || !data?.item) {
        appendLog({
          id: `err-${Date.now()}`,
          kind: "error",
          lines: [`[ERROR] ${data?.error || "일치하는 액세스 코드를 찾을 수 없습니다."}`],
        })
        return
      }

      appendLog({
        id: `dl-${Date.now()}`,
        kind: "download",
        item: data.item as DownloadItemPublic,
        downloadPath: String(
          data.downloadPath || `/api/downloads/file/${encodeURIComponent(data.item.downloadCode)}`,
        ),
      })
    } catch {
      appendLog({
        id: `net-${Date.now()}`,
        kind: "error",
        lines: ["[ERROR] 서버 연결을 확인한 뒤 다시 시도해 주세요."],
      })
    } finally {
      setVerifying(false)
      setTimeout(() => inputRef.current?.focus(), 0)
    }
  }

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      if (commandHistory.length === 0) return
      e.preventDefault()
      const nextIdx = Math.min(historyCursor + 1, commandHistory.length - 1)
      setHistoryCursor(nextIdx)
      setCurrentInput(commandHistory[nextIdx])
    } else if (e.key === "ArrowDown") {
      if (historyCursor <= -1) return
      e.preventDefault()
      const nextIdx = historyCursor - 1
      setHistoryCursor(nextIdx)
      setCurrentInput(nextIdx === -1 ? "" : commandHistory[nextIdx])
    }
  }

  // 관리자: 신규 코드 등록 (구글 드라이브 링크 전용)
  const handleCreateDownload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (formSubmitting) return
    setFormError(null)

    if (!accessCode.trim()) {
      setFormError("고객에게 전달할 숫자 액세스 코드를 입력해 주세요.")
      return
    }
    if (!title.trim()) {
      setFormError("파일 제목을 입력해 주세요.")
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
        setFormError(data?.error || "다운로드 코드 등록에 실패했습니다.")
        return
      }

      const created = data.item as DownloadItemStored
      setAdminItems((prev) => [created, ...prev])
      setAccessCode("")
      setTitle("")
      setExternalUrl("")

      showNotification({
        app: "Terminal",
        title: "다운로드 코드 등록 완료",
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
    try {
      const res = await fetch(`/api/downloads/${encodeURIComponent(item.id)}`, {
        method: "DELETE",
      })
      if (res.ok) {
        setAdminItems((prev) => prev.filter((it) => it.id !== item.id))
      }
    } catch {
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
        if (adminPanelOpen) {
          setAdminPanelOpen(false)
          return
        }
        handleRequestClose()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [fullscreen, adminPanelOpen, handleRequestClose])

  return (
    <div
      className={
        fullscreen
          ? `fixed inset-0 z-[90] w-full h-[100dvh] bg-[#090a0d] text-emerald-400 font-mono text-xs md:text-[13px] flex flex-col overflow-hidden transition-all duration-200 ${
              isClosing
                ? "opacity-0 scale-[0.985] pointer-events-none"
                : "animate-survey-app-curtain"
            }`
          : "h-full bg-[#090a0d] text-emerald-400 font-mono text-xs md:text-[13px] flex flex-col overflow-hidden"
      }
    >
      {fullscreen && (
        <div className="h-12 border-b border-zinc-800/80 bg-[#0d0f14] px-3.5 md:px-5 flex items-center justify-between gap-2 shrink-0 select-none z-20">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <TerminalIcon className="w-4 h-4" />
            </div>
            <span className="font-sans font-bold text-sm text-zinc-100 truncate">
              다운로드
            </span>
          </div>

          <button
            type="button"
            onClick={handleRequestClose}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 px-3 py-1.5 font-sans text-xs font-medium text-zinc-300 transition-colors cursor-pointer shrink-0"
            title="데스크톱으로 돌아가기 (ESC)"
          >
            <span className="hidden sm:inline text-[10px] font-mono text-zinc-500">
              ESC
            </span>
            <span>닫기</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
      {adminPanelOpen && isAdmin ? (
        /* ───────────────── ADMIN CODE & FILE MANAGER (DARK TERMINAL THEME) ───────────────── */
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <div className="px-4 py-2.5 border-b border-zinc-800 bg-zinc-950/90 flex items-center justify-between gap-2 shrink-0 select-none">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setAdminPanelOpen(false)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-[11px] cursor-pointer"
              >
                <ArrowLeft className="w-3 h-3" />
                <span>터미널로</span>
              </button>
              <span className="text-zinc-200 font-bold truncate">
                다운로드 코드 · 파일 관리
              </span>
            </div>

            <button
              type="button"
              onClick={() => void fetchAdminDownloads()}
              className="p-1.5 rounded border border-zinc-800 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 cursor-pointer"
              title="목록 새로고침"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingAdminItems ? "animate-spin" : ""}`} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            {/* 신규 등록 폼 */}
            <form
              onSubmit={handleCreateDownload}
              className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-emerald-400">
                  + 새 구글 드라이브 다운로드 코드 등록
                </span>
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] text-emerald-300">
                  <Link2 className="w-3 h-3" />
                  <span>Google Drive</span>
                </span>
              </div>

              {formError && (
                <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-300">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400 block">
                    고객 입력 코드 (숫자 액세스 코드) *
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      required
                      value={accessCode}
                      onChange={(e) => setAccessCode(e.target.value.replace(/\D/g, ""))}
                      placeholder="예: 482913"
                      className="flex-1 rounded-lg border border-zinc-700 bg-black px-2.5 py-1.5 text-xs text-emerald-300 placeholder:text-zinc-600 outline-none focus:border-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => setAccessCode(generateRandomAccessCode())}
                      className="px-2 py-1.5 rounded-lg border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-[11px] text-zinc-300 shrink-0 cursor-pointer"
                    >
                      랜덤
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400 block">파일 / 패키지 제목 *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="예: 브랜드 가이드라인 최종 납품본"
                    className="w-full rounded-lg border border-zinc-700 bg-black px-2.5 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-600 outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] text-zinc-400 block">
                  구글 드라이브 공유 링크 *
                </label>
                <input
                  type="url"
                  required
                  value={externalUrl}
                  onChange={(e) => setExternalUrl(e.target.value)}
                  placeholder="https://drive.google.com/file/d/..."
                  className="w-full rounded-lg border border-zinc-700 bg-black px-2.5 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-600 outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={formSubmitting}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-bold px-4 py-2 text-xs transition-colors cursor-pointer"
              >
                {formSubmitting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Plus className="w-3.5 h-3.5" />
                )}
                <span>{formSubmitting ? "등록 중..." : "다운로드 코드 등록"}</span>
              </button>
            </form>

            {/* 등록된 코드 목록 */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-zinc-300">
                등록된 다운로드 코드 ({adminItems.length})
              </div>

              {adminItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-zinc-800 p-6 text-center text-xs text-zinc-500">
                  아직 등록된 다운로드 코드가 없습니다. 위 폼에서 첫 코드를 등록해 보세요.
                </div>
              ) : (
                <div className="space-y-2">
                  {adminItems.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold text-[11px]">
                            {item.accessCode}
                          </span>
                          <button
                            type="button"
                            onClick={() => void handleCopyCode(item.id, item.accessCode)}
                            className="inline-flex items-center gap-1 text-[10px] text-zinc-400 hover:text-zinc-100 cursor-pointer"
                            title="고객 전달용 액세스 코드 복사"
                          >
                            {copiedId === item.id ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-400" />
                                <span className="text-emerald-400">복사됨</span>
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
                            className="inline-flex items-center gap-1 text-[11px] text-sky-400 hover:text-sky-300 hover:underline"
                          >
                            <span>바로 이동</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>

                        <div className="text-xs font-semibold text-zinc-100 truncate">
                          {item.title}
                        </div>

                        <div className="text-[11px] text-zinc-500 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                          <span>
                            {item.sourceType === "upload"
                              ? `${item.originalFileName || "파일"} (${formatBytes(item.fileSize)})`
                              : "외부 링크"}
                          </span>
                          <span>다운로드 {item.downloadCount}회</span>
                          {item.expiresAt && <span>만료: {item.expiresAt}</span>}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => void handleDeleteItem(item)}
                        className="inline-flex items-center gap-1 self-end sm:self-center px-2.5 py-1.5 rounded-lg border border-zinc-800 hover:border-rose-500/50 hover:bg-rose-500/10 text-[11px] text-zinc-400 hover:text-rose-300 transition-colors cursor-pointer shrink-0"
                        title="코드 삭제"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>삭제</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* ───────────────── AUTHENTIC MACOS TERMINAL INTERFACE ───────────────── */
        <div
          ref={terminalRef}
          className="flex-1 p-4 overflow-y-auto cursor-text space-y-1.5 select-text"
          onClick={() => inputRef.current?.focus()}
        >
          <div className="text-zinc-500 leading-relaxed">
            Last login: {loginTime || "..."} on ttys001
          </div>
          <div className="text-emerald-400 font-semibold leading-relaxed">
            Findcategory File Transfer Terminal
          </div>
          <div className="text-zinc-400 leading-relaxed pb-2">
            전달받은 액세스 코드를 입력하고 Enter를 누르세요. (도움말:{" "}
            <span className="text-zinc-200">help</span> · 초기화:{" "}
            <span className="text-zinc-200">clear</span>)
          </div>

          {logs.map((entry) => {
            if (entry.kind === "command") {
              return (
                <div key={entry.id} className="leading-relaxed break-all">
                  <span className="text-sky-400">{entry.promptUser}@findcategory</span>{" "}
                  <span className="text-zinc-100">~</span>{" "}
                  <span className="text-purple-400">%</span>{" "}
                  <span className="text-emerald-300">{entry.input}</span>
                </div>
              )
            }

            if (entry.kind === "info") {
              return (
                <div
                  key={entry.id}
                  className="pl-2 text-zinc-300 leading-relaxed whitespace-pre-wrap space-y-0.5 pb-1"
                >
                  {entry.lines.map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                </div>
              )
            }

            if (entry.kind === "error") {
              return (
                <div
                  key={entry.id}
                  className="pl-2 text-rose-400 leading-relaxed whitespace-pre-wrap pb-1"
                >
                  {entry.lines.map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                </div>
              )
            }

            // Verified Download Code Block (Clickable -> opens /download/[code] in new tab)
            return (
              <div
                key={entry.id}
                className="my-2 rounded-xl border border-emerald-500/35 bg-emerald-950/20 p-3.5 space-y-2 max-w-lg"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-emerald-400 font-bold">[OK] ACCESS GRANTED</span>
                  <span className="text-zinc-500">
                    {entry.item.sourceType === "upload" && entry.item.fileSize
                      ? formatBytes(entry.item.fileSize)
                      : "LINK"}
                  </span>
                </div>

                <div className="text-zinc-100 font-semibold text-xs md:text-sm">
                  {entry.item.title}
                </div>

                {entry.item.description && (
                  <div className="text-zinc-400 text-[11px] leading-relaxed">
                    {entry.item.description}
                  </div>
                )}

                <div className="pt-1.5">
                  <a
                    href={entry.downloadPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-500/15 hover:bg-emerald-500 hover:text-zinc-950 px-6 py-2.5 text-xs sm:text-sm font-bold text-emerald-300 transition-colors"
                  >
                    <span>다운로드 하러 가기</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>

                <div className="text-[10px] text-zinc-500">
                  ↑ 위 버튼을 클릭하면 새 탭에서 다운로드 링크로 바로 이동합니다.
                </div>
              </div>
            )
          })}

          {verifying && (
            <div className="inline-flex items-center gap-2 text-zinc-400 pl-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
              <span>코드 확인 중...</span>
            </div>
          )}

          {/* Active Command Prompt */}
          <form
            onSubmit={handleTerminalSubmit}
            className="flex items-center gap-2 flex-wrap pt-1"
          >
            <span className="text-sky-400">{promptUser}@findcategory</span>
            <span className="text-zinc-100">~</span>
            <span className="text-purple-400">%</span>
            <input
              ref={inputRef}
              type="text"
              value={currentInput}
              onChange={(e) => setCurrentInput(e.target.value)}
              onKeyDown={handleInputKeyDown}
              disabled={verifying}
              placeholder="액세스 코드 입력..."
              className="flex-1 min-w-[180px] bg-transparent outline-none text-emerald-300 placeholder:text-zinc-700"
              autoFocus
            />
          </form>
        </div>
      )}
    </div>
  )
}
