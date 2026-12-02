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
  Trash2,
  Upload,
} from "lucide-react"
import { ADMIN_AUTH_CHANGED_EVENT } from "@/components/admin-login-modal"
import { showNotification } from "@/components/NotificationBanner"
import {
  formatBytes,
  type DownloadItemPublic,
  type DownloadItemStored,
  type DownloadSourceType,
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
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  let suffix = ""
  for (let i = 0; i < 6; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)]
  }
  return `FC-${suffix}`
}

export function Terminal() {
  const [isAdmin, setIsAdmin] = useState(false)
  const [adminPanelOpen, setAdminPanelOpen] = useState(false)
  const [loginTime, setLoginTime] = useState("")
  const [logs, setLogs] = useState<TerminalLogItem[]>([])
  const [currentInput, setCurrentInput] = useState("")
  const [verifying, setVerifying] = useState(false)
  const [commandHistory, setCommandHistory] = useState<string[]>([])
  const [historyCursor, setHistoryCursor] = useState<number>(-1)

  // 관리자 다운로드 목록 및 등록 폼 상태
  const [adminItems, setAdminItems] = useState<DownloadItemStored[]>([])
  const [loadingAdminItems, setLoadingAdminItems] = useState(false)
  const [sourceType, setSourceType] = useState<DownloadSourceType>("upload")
  const [accessCode, setAccessCode] = useState("")
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [externalUrl, setExternalUrl] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [expiresAt, setExpiresAt] = useState("")
  const [formSubmitting, setFormSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const inputRef = useRef<HTMLInputElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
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
        downloadPath: String(data.downloadPath || `/download/${data.item.downloadCode}`),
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

  // 관리자: 신규 코드 등록
  const handleCreateDownload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (formSubmitting) return
    setFormError(null)

    if (!accessCode.trim()) {
      setFormError("고객에게 전달할 액세스 코드를 입력해 주세요.")
      return
    }
    if (!title.trim()) {
      setFormError("파일 제목을 입력해 주세요.")
      return
    }
    if (sourceType === "upload" && !selectedFile) {
      setFormError("업로드할 파일을 선택해 주세요.")
      return
    }
    if (sourceType === "url" && !externalUrl.trim()) {
      setFormError("외부 다운로드 URL을 입력해 주세요.")
      return
    }

    setFormSubmitting(true)
    try {
      let res: Response
      if (sourceType === "upload" && selectedFile) {
        const formData = new FormData()
        formData.append("accessCode", accessCode.trim())
        formData.append("title", title.trim())
        formData.append("description", description.trim())
        formData.append("expiresAt", expiresAt.trim())
        formData.append("file", selectedFile)
        res = await fetch("/api/downloads", {
          method: "POST",
          body: formData,
        })
      } else {
        res = await fetch("/api/downloads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            accessCode: accessCode.trim(),
            title: title.trim(),
            description: description.trim(),
            externalUrl: externalUrl.trim(),
            expiresAt: expiresAt.trim(),
          }),
        })
      }

      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.ok || !data?.item) {
        setFormError(data?.error || "다운로드 코드 등록에 실패했습니다.")
        return
      }

      const created = data.item as DownloadItemStored
      setAdminItems((prev) => [created, ...prev])
      setAccessCode("")
      setTitle("")
      setDescription("")
      setExternalUrl("")
      setSelectedFile(null)
      setExpiresAt("")
      if (fileInputRef.current) fileInputRef.current.value = ""

      showNotification({
        app: "Terminal",
        title: "다운로드 코드 등록 완료",
        message: `액세스 코드 ${created.accessCode} → ${created.downloadCode}`,
        iconType: "system",
      })
    } catch {
      setFormError("네트워크 오류로 등록하지 못했습니다.")
    } finally {
      setFormSubmitting(false)
    }
  }

  const handleDeleteItem = async (item: DownloadItemStored) => {
    try {
      const res = await fetch(`/api/downloads/${encodeURIComponent(item.id)}`, {
        method: "DELETE",
      })
      if (res.ok) {
        setAdminItems((prev) => prev.filter((it) => it.id !== item.id))
      }
    } catch {}
  }

  const handleCopyCode = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 1600)
    } catch {}
  }

  return (
    <div className="h-full bg-[#090a0d] text-emerald-400 font-mono text-xs md:text-[13px] flex flex-col overflow-hidden">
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
                  + 새 다운로드 코드 등록
                </span>
                <div className="inline-flex rounded-lg border border-zinc-800 bg-black p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      setSourceType("upload")
                      setFormError(null)
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                      sourceType === "upload"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    <Upload className="w-3 h-3" />
                    <span>파일 업로드</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSourceType("url")
                      setFormError(null)
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                      sourceType === "url"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    <Link2 className="w-3 h-3" />
                    <span>외부 링크</span>
                  </button>
                </div>
              </div>

              {formError && (
                <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-300">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400 block">
                    고객 입력 코드 (액세스 코드) *
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      required
                      value={accessCode}
                      onChange={(e) => setAccessCode(e.target.value)}
                      placeholder="예: FC-BRAND01"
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

              {sourceType === "upload" ? (
                <div key="source-upload" className="space-y-1">
                  <label className="text-[11px] text-zinc-400 block">
                    업로드 파일 * (최대 50MB)
                  </label>
                  <input
                    key="input-file"
                    ref={fileInputRef}
                    type="file"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    className="w-full rounded-lg border border-zinc-700 bg-black px-2.5 py-1.5 text-xs text-zinc-300 file:mr-3 file:rounded file:border-0 file:bg-emerald-500/20 file:px-2.5 file:py-1 file:text-[11px] file:font-semibold file:text-emerald-300 hover:file:bg-emerald-500/30 cursor-pointer"
                  />
                  {selectedFile && (
                    <div className="text-[11px] text-emerald-400">
                      선택됨: {selectedFile.name} ({formatBytes(selectedFile.size)})
                    </div>
                  )}
                </div>
              ) : (
                <div key="source-url" className="space-y-1">
                  <label className="text-[11px] text-zinc-400 block">
                    외부 다운로드 URL * (Google Drive, Dropbox, Notion 등)
                  </label>
                  <input
                    key="input-url"
                    type="url"
                    required
                    value={externalUrl}
                    onChange={(e) => setExternalUrl(e.target.value)}
                    placeholder="https://drive.google.com/..."
                    className="w-full rounded-lg border border-zinc-700 bg-black px-2.5 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-600 outline-none focus:border-emerald-500"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[11px] text-zinc-400 block">안내 문구 (선택)</label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="예: 압축 해제 후 README를 확인해 주세요."
                    className="w-full rounded-lg border border-zinc-700 bg-black px-2.5 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-600 outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400 block">만료일 (선택)</label>
                  <input
                    type="date"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    className="w-full rounded-lg border border-zinc-700 bg-black px-2.5 py-1.5 text-xs text-zinc-100 outline-none focus:border-emerald-500"
                  />
                </div>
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
                            href={`/download/${encodeURIComponent(item.downloadCode)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] text-sky-400 hover:text-sky-300 hover:underline"
                          >
                            <span>{item.downloadCode}</span>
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
            FINDCATEGORY File Transfer Terminal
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

                <div className="pt-1 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] text-zinc-500">DOWNLOAD CODE:</span>
                  <a
                    href={entry.downloadPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/50 bg-emerald-500/15 hover:bg-emerald-500 hover:text-zinc-950 px-3 py-1.5 text-xs font-bold text-emerald-300 transition-colors"
                  >
                    <span>{entry.item.downloadCode}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="text-[10px] text-zinc-500">
                  ↑ 위 다운로드 코드를 클릭하면 새 탭에서 다운로드 페이지로 이동합니다.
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

      {/* ───────────────── ADMIN FOOTER BAR (관리자 로그인 시에만 표시) ───────────────── */}
      {isAdmin && !adminPanelOpen && (
        <div
          className="border-t border-zinc-800 bg-zinc-950 px-4 py-2 flex items-center justify-between gap-2 text-xs select-none shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="inline-flex items-center gap-1.5 text-zinc-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>관리자 · 등록된 코드 {adminItems.length}개</span>
          </div>
          <button
            type="button"
            onClick={() => setAdminPanelOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 text-[11px] font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>코드 · 파일 관리</span>
          </button>
        </div>
      )}
    </div>
  )
}
