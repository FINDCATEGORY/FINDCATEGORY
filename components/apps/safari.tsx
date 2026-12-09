"use client"

import { useState, useEffect } from "react"
import {
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Share,
  Lock,
  Download,
  ExternalLink,
  Home,
  Globe,
} from "lucide-react"
import {
  getStoredPermissions,
  PERMISSIONS_UPDATED_EVENT,
  type AppPermissions,
} from "@/lib/permissions"
import { showNotification } from "@/components/NotificationBanner"
import type { InquiryPrefillDraft } from "@/components/studio/types"

export interface SafariProps {
  initialUrl?: string
  initialTab?: string
  navigationRequestId?: number
  onClose?: () => void
  onOpenSettings?: (category: "로그인" | "회원가입") => void
  onOpenFinderBrand?: (folderId: string, brandName?: string) => void
  onOpenFinderInquiry?: (draft?: InquiryPrefillDraft) => void
  onOpenVideo?: (video: { name: string; url: string }) => void
}

const DEFAULT_SAFARI_URL = "https://v0-modern-agentic.vercel.app/"
const EVASION_PORTFOLIO_URL = "https://v0-evasion-website.vercel.app/"

function resolveSafariUrl(raw?: string): string {
  const trimmed = (raw || "").trim()
  if (!trimmed) return DEFAULT_SAFARI_URL
  const lower = trimmed.toLowerCase()
  if (
    lower.startsWith("https://findcategory.com/portfolio") ||
    lower.startsWith("https://findcategory.co.kr/portfolio") ||
    lower.startsWith("http://findcategory.com/portfolio") ||
    lower.startsWith("http://findcategory.co.kr/portfolio")
  ) {
    return DEFAULT_SAFARI_URL
  }
  return trimmed
}

export function Safari({
  initialUrl,
  initialTab,
  navigationRequestId,
}: SafariProps) {
  const defaultUrl = resolveSafariUrl(initialUrl)
  const defaultTitle =
    initialTab || (defaultUrl === DEFAULT_SAFARI_URL ? "Agentic" : defaultUrl)
  const [currentUrl, setCurrentUrl] = useState<string>(defaultUrl)
  const [currentTitle, setCurrentTitle] = useState<string>(() => defaultTitle)
  const [urlInput, setUrlInput] = useState<string>(defaultUrl)
  const [iframeReloadKey, setIframeReloadKey] = useState(0)
  const [historyStack, setHistoryStack] = useState<Array<{ url: string; title: string }>>([
    { url: defaultUrl, title: defaultTitle },
  ])
  const [historyIndex, setHistoryIndex] = useState(0)

  // Privacy & Security 권한 실시간 감지
  const [permissions, setPermissions] = useState<AppPermissions>(() => getStoredPermissions())

  useEffect(() => {
    const updatePerms = () => {
      setPermissions(getStoredPermissions())
    }
    window.addEventListener(PERMISSIONS_UPDATED_EVENT, updatePerms)
    window.addEventListener("storage", updatePerms)
    return () => {
      window.removeEventListener(PERMISSIONS_UPDATED_EVENT, updatePerms)
      window.removeEventListener("storage", updatePerms)
    }
  }, [])

  // 외부에서 initialUrl이 새로 주입되었을 때 URL 전환
  useEffect(() => {
    if (!initialUrl) return
    const nextUrl = resolveSafariUrl(initialUrl)
    const resolvedTitle = initialTab || (nextUrl === DEFAULT_SAFARI_URL ? "Agentic" : "Web Page")
    setCurrentUrl(nextUrl)
    setCurrentTitle(resolvedTitle)
    setUrlInput(nextUrl)
    setHistoryStack((prev) => {
      const last = prev[prev.length - 1]
      if (last && last.url === nextUrl) {
        setHistoryIndex(prev.length - 1)
        return prev
      }
      const next = [...prev, { url: nextUrl, title: resolvedTitle }]
      setHistoryIndex(next.length - 1)
      return next
    })
  }, [initialUrl, initialTab, navigationRequestId])

  // URL 탐색 처리 (주소창 Enter 또는 즐겨찾기 클릭)
  const navigateTo = (destinationUrl: string, destinationTitle?: string) => {
    let finalUrl = destinationUrl.trim()
    if (!finalUrl.startsWith("http://") && !finalUrl.startsWith("https://")) {
      finalUrl = `https://${finalUrl}`
    }
    finalUrl = resolveSafariUrl(finalUrl)

    const resolvedTitle = destinationTitle || finalUrl.replace(/^https?:\/\//, "")

    const nextHistory = historyStack.slice(0, historyIndex + 1)
    nextHistory.push({ url: finalUrl, title: resolvedTitle })
    setHistoryStack(nextHistory)
    setHistoryIndex(nextHistory.length - 1)

    setCurrentUrl(finalUrl)
    setCurrentTitle(resolvedTitle)
    setUrlInput(finalUrl)
  }

  const goBack = () => {
    if (historyIndex <= 0) return
    const prevIdx = historyIndex - 1
    const entry = historyStack[prevIdx]
    setHistoryIndex(prevIdx)
    setCurrentUrl(entry.url)
    setCurrentTitle(entry.title)
    setUrlInput(entry.url)
  }

  const goForward = () => {
    if (historyIndex >= historyStack.length - 1) return
    const nextIdx = historyIndex + 1
    const entry = historyStack[nextIdx]
    setHistoryIndex(nextIdx)
    setCurrentUrl(entry.url)
    setCurrentTitle(entry.title)
    setUrlInput(entry.url)
  }

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (urlInput.trim()) {
      const normalizedInput =
        urlInput.trim().startsWith("http://") || urlInput.trim().startsWith("https://")
          ? urlInput.trim()
          : `https://${urlInput.trim()}`
      if (normalizedInput === currentUrl) {
        setIframeReloadKey((prev) => prev + 1)
      } else {
        navigateTo(urlInput)
      }
    }
  }

  const handleShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl)
      showNotification({
        app: "Safari",
        title: "링크 복사 완료",
        message: `${currentUrl} 주소가 클립보드에 복사되었습니다.`,
        iconType: "safari",
      })
    } catch {}
  }

  return (
    <div className="flex flex-col h-full w-full bg-white dark:bg-zinc-950 font-sans select-none overflow-hidden text-slate-800 dark:text-zinc-100">
      {/* ───────────────── 1. TOP TOOLBAR (macOS Safari) ───────────────── */}
      <div className="h-12 bg-white/85 dark:bg-zinc-900/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-zinc-800 flex items-center justify-between px-3 gap-2 shrink-0 z-20">
        {/* 뒤로 / 앞으로 / 홈 버튼 */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              navigateTo(DEFAULT_SAFARI_URL, "Agentic")
            }}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-lg text-slate-600 dark:text-zinc-400 transition-colors cursor-pointer"
            title="홈 (Agentic)"
          >
            <Home className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goBack}
            disabled={historyIndex <= 0}
            className={`p-1.5 rounded-lg transition-colors ${
              historyIndex > 0
                ? "hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-300 cursor-pointer"
                : "text-slate-300 dark:text-zinc-600 cursor-default"
            }`}
            title="뒤로 가기"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goForward}
            disabled={historyIndex >= historyStack.length - 1}
            className={`p-1.5 rounded-lg transition-colors ${
              historyIndex < historyStack.length - 1
                ? "hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-300 cursor-pointer"
                : "text-slate-300 dark:text-zinc-600 cursor-default"
            }`}
            title="앞으로 가기"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* 주소창 */}
        <form
          onSubmit={handleUrlSubmit}
          className="flex-1 max-w-2xl mx-auto flex items-center gap-2 bg-[#f5f5f7] dark:bg-zinc-800/90 hover:bg-[#e8e8ed] dark:hover:bg-zinc-800 rounded-xl px-3.5 py-1.5 transition-colors border border-black/5 dark:border-white/5"
        >
          <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            className="flex-1 bg-transparent outline-none text-xs text-slate-700 dark:text-zinc-200 font-medium tracking-tight text-center"
            placeholder="Search or enter website name"
          />
          <button
            type="submit"
            className="text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 cursor-pointer"
            title="새로고침 / 이동"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </form>

        {/* 공유 & 다운로드 버튼 */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleShareUrl}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-lg text-slate-500 transition-colors cursor-pointer"
            title="링크 복사"
          >
            <Share className="w-4 h-4" />
          </button>
          <button
            type="button"
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-lg text-slate-500 transition-colors"
            title="Download"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ───────────────── 2. FAVORITES BAR (즐겨찾기) ───────────────── */}
      <div className="h-9 bg-[#fafafa] dark:bg-zinc-900/60 border-b border-slate-200/80 dark:border-zinc-800 flex items-center px-4 gap-2 overflow-x-auto text-xs">
        <button
          type="button"
          onClick={() => navigateTo(DEFAULT_SAFARI_URL, "Agentic")}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors shrink-0 font-medium cursor-pointer ${
            currentUrl.replace(/\/+$/, "") === DEFAULT_SAFARI_URL.replace(/\/+$/, "")
              ? "bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-semibold"
              : "hover:bg-slate-200/60 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300"
          }`}
        >
          <Globe className="w-3 h-3 shrink-0" />
          <span>Agentic</span>
        </button>

        <button
          type="button"
          onClick={() => navigateTo(EVASION_PORTFOLIO_URL, "EVASION")}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors shrink-0 font-medium cursor-pointer ${
            currentUrl.replace(/\/+$/, "") === EVASION_PORTFOLIO_URL.replace(/\/+$/, "")
              ? "bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-semibold"
              : "hover:bg-slate-200/60 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300"
          }`}
        >
          <Globe className="w-3 h-3 shrink-0" />
          <span>EVASION</span>
        </button>
      </div>

      {/* ───────────────── 3. MAIN CONTENT AREA ───────────────── */}
      <div className="flex-1 overflow-auto bg-white dark:bg-zinc-950">
        <div className="h-full w-full flex flex-col animate-in fade-in duration-200">
          <div className="flex items-center justify-between bg-slate-50/90 dark:bg-zinc-900/90 px-3.5 py-2 text-xs border-b border-slate-200/80 dark:border-zinc-800 shrink-0 gap-2">
            <div className="flex items-center gap-2 truncate min-w-0">
              <Globe className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span className="font-mono text-[11px] text-slate-600 dark:text-zinc-300 truncate">
                {currentUrl}
              </span>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              {permissions.safari.allowExternalLinks && (
                <a
                  href={currentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-1 text-[11px] font-semibold transition-colors"
                >
                  <span>새 창으로 열기</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>

          <div className="flex-1 w-full bg-white dark:bg-zinc-950 overflow-hidden relative">
            <iframe
              key={`${currentUrl}-${iframeReloadKey}`}
              src={currentUrl}
              title={currentTitle}
              className="w-full h-full border-0"
              sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
            />
          </div>
        </div>
      </div>

      {/* ───────────────── 4. STATUS BAR ───────────────── */}
      <div className="h-6 bg-[#f6f6f8] dark:bg-zinc-900 border-t border-slate-200 dark:border-zinc-800 flex items-center justify-between px-4 text-[11px] text-slate-400 select-none">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>{currentUrl}</span>
        </div>
        <span>SSL 256-bit Encrypted</span>
      </div>
    </div>
  )
}
