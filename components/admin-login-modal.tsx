"use client"

import { useEffect, useState } from "react"
import { Loader2, ShieldCheck, X } from "lucide-react"
import { showNotification } from "@/components/NotificationBanner"

export const ADMIN_AUTH_CHANGED_EVENT = "findcategory_admin_auth_changed"

export function dispatchAdminAuthChanged(isAdmin: boolean) {
  if (typeof window === "undefined") return
  window.dispatchEvent(new CustomEvent(ADMIN_AUTH_CHANGED_EVENT, { detail: { isAdmin } }))
}

interface AdminLoginModalProps {
  onClose: () => void
  onSuccess: () => void
}

export function AdminLoginModal({ onClose, onSuccess }: AdminLoginModalProps) {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [onClose])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting || !username.trim() || !password.trim()) return
    setError(null)
    setSubmitting(true)
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.ok) {
        setError(data?.error || "관리자 아이디 또는 비밀번호가 일치하지 않습니다.")
        return
      }
      dispatchAdminAuthChanged(true)
      showNotification({
        app: "Findcategory",
        title: "관리자 로그인 완료",
        message: "설정(파일 관리) 및 Messages 1:1 상담 인박스를 사용할 수 있습니다.",
        iconType: "findcategory",
      })
      onSuccess()
    } catch {
      setError("서버 연결을 확인해 주세요.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/40 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xs rounded-2xl border border-black/10 dark:border-white/10 bg-white/95 dark:bg-zinc-900/95 macos-blur p-5 shadow-2xl space-y-3.5 animate-scale-in text-slate-900 dark:text-zinc-100"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h3 className="text-sm font-bold">관리자 로그인</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
            title="닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-relaxed">
          관리자 아이디와 비밀번호를 입력하면 설정(다운로드 파일 관리) 및 Messages 1:1 상담 인박스가 활성화됩니다.
        </p>

        {error && (
          <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">{error}</p>
        )}

        <div className="space-y-2">
          <input
            type="text"
            required
            autoFocus
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="관리자 아이디"
            className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3.5 py-2.5 text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
          />

          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="관리자 비밀번호"
            className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3.5 py-2.5 text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || !username.trim() || !password.trim()}
          className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          <span>{submitting ? "인증 중..." : "관리자 로그인"}</span>
        </button>
      </form>
    </div>
  )
}
