"use client"

import type React from "react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  FolderLock,
  Image as ImageIcon,
  KeyRound,
  Loader2,
  Lock,
  Search,
  Settings,
  ShieldCheck,
  Unlock,
  X,
} from "lucide-react"
import {
  ADMIN_AUTH_CHANGED_EVENT,
  AdminLoginModal,
} from "@/components/admin-login-modal"
import { showNotification } from "@/components/NotificationBanner"
import { WipProjectEditorModal } from "@/components/apps/wip-project-editor-modal"
import { LilithMallApp } from "@/components/lilith/lilith-mall-app"
import type {
  WipProject,
  WipProjectDetail,
  WipProjectPublic,
  WipStatus,
} from "@/data/wip-projects"

export interface WipProjectsProps {
  fullscreen?: boolean
  onClose?: () => void
  onOpenMessages?: () => void
}

function getStatusBadgeClass(status: WipStatus): string {
  switch (status) {
    case "기획 중":
      return "bg-slate-500/10 text-slate-600 dark:text-zinc-300 border-slate-500/20"
    case "시안 제작 중":
      return "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/25"
    case "피드백 반영 중":
      return "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25"
    case "최종 검수 중":
      return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25"
    default:
      return "bg-slate-500/10 text-slate-600 dark:text-zinc-300 border-slate-500/20"
  }
}

export function WipProjects({
  fullscreen = false,
  onClose,
}: WipProjectsProps = {}) {
  const [isClosing, setIsClosing] = useState(false)
  const [projects, setProjects] = useState<WipProjectPublic[]>([])
  const [loadingList, setLoadingList] = useState(true)
  const [listError, setListError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")

  // 관리자 인증 상태 (전역 관리자 세션과 동기화)
  const [isAdmin, setIsAdmin] = useState(false)
  const [adminLoginOpen, setAdminLoginOpen] = useState(false)
  const [pendingEditProjectId, setPendingEditProjectId] = useState<string | null>(null)
  const [loadingEditorId, setLoadingEditorId] = useState<string | null>(null)

  // 관리자 프로젝트 설정(수정 / 신규 등록) 모달
  const [editorState, setEditorState] = useState<
    | { mode: "create" }
    | { mode: "edit"; project: WipProject }
    | null
  >(null)

  // 세션 내 잠금 해제된 프로젝트 캐시 (projectId -> WipProjectDetail)
  const [unlockedMap, setUnlockedMap] = useState<Record<string, WipProjectDetail>>({})
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null)
  const [loadingOpenId, setLoadingOpenId] = useState<string | null>(null)

  // 패스워드 입력 모달 상태
  const [promptTarget, setPromptTarget] = useState<WipProjectPublic | null>(null)
  const [passwordInput, setPasswordInput] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [verifyError, setVerifyError] = useState<string | null>(null)
  const passwordInputRef = useRef<HTMLInputElement>(null)

  // 시안 이미지 확대(Lightbox) 인덱스
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const activeProject = activeProjectId ? unlockedMap[activeProjectId] ?? null : null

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

  // 관리자 세션 상태 초기 조회 및 전역 이벤트 동기화
  const fetchAuthStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/auth", { cache: "no-store" })
      const data = await res.json().catch(() => ({}))
      setIsAdmin(Boolean(data?.isAdmin))
    } catch {
      setIsAdmin(false)
    }
  }, [])

  useEffect(() => {
    void fetchAuthStatus()
    const handleAdminChanged = (e: Event) => {
      const detail = (e as CustomEvent<{ isAdmin?: boolean }>).detail
      if (typeof detail?.isAdmin === "boolean") {
        setIsAdmin(detail.isAdmin)
        if (detail.isAdmin) {
          void fetchAuthStatus()
        } else {
          setEditorState(null)
        }
      }
    }
    window.addEventListener(ADMIN_AUTH_CHANGED_EVENT, handleAdminChanged)
    return () => window.removeEventListener(ADMIN_AUTH_CHANGED_EVENT, handleAdminChanged)
  }, [fetchAuthStatus])

  // 제작 중 작업물 공개 목록 로드
  const fetchProjects = useCallback(async () => {
    setLoadingList(true)
    setListError(null)
    try {
      const res = await fetch("/api/wip", { cache: "no-store" })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.ok || !Array.isArray(data.items)) {
        setListError("제작 중 작업물 목록을 불러오지 못했습니다.")
        return
      }
      setProjects(data.items as WipProjectPublic[])
    } catch {
      setListError("네트워크 오류로 목록을 불러오지 못했습니다.")
    } finally {
      setLoadingList(false)
    }
  }, [])

  useEffect(() => {
    void fetchProjects()
  }, [fetchProjects])

  // 패스워드 모달 오픈 시 자동 포커스
  useEffect(() => {
    if (promptTarget) {
      const timer = window.setTimeout(() => {
        passwordInputRef.current?.focus()
      }, 40)
      return () => window.clearTimeout(timer)
    }
  }, [promptTarget])

  // 키보드 단축키 (ESC, Lightbox 좌우 이동)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (editorState || adminLoginOpen) return

      if (lightboxIndex !== null && activeProject) {
        if (e.key === "Escape") {
          e.preventDefault()
          setLightboxIndex(null)
          return
        }
        if (e.key === "ArrowLeft") {
          e.preventDefault()
          setLightboxIndex((prev) =>
            prev === null
              ? null
              : (prev - 1 + activeProject.images.length) % activeProject.images.length,
          )
          return
        }
        if (e.key === "ArrowRight") {
          e.preventDefault()
          setLightboxIndex((prev) =>
            prev === null ? null : (prev + 1) % activeProject.images.length,
          )
          return
        }
        return
      }

      if (e.key === "Escape") {
        e.preventDefault()
        if (promptTarget) {
          setPromptTarget(null)
          setPasswordInput("")
          setVerifyError(null)
          return
        }
        if (activeProjectId) {
          setActiveProjectId(null)
          return
        }
        if (fullscreen) {
          handleRequestClose()
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [
    editorState,
    adminLoginOpen,
    lightboxIndex,
    activeProject,
    promptTarget,
    activeProjectId,
    fullscreen,
    handleRequestClose,
  ])

  // 관리자용 프로젝트 설정 모달 열기 (서버에서 최신 password 포함 전체 데이터 로드)
  const openProjectEditor = useCallback(async (projectId: string) => {
    setLoadingEditorId(projectId)
    try {
      const res = await fetch(`/api/wip/${encodeURIComponent(projectId)}`, {
        cache: "no-store",
      })
      const data = await res.json().catch(() => ({}))
      if (res.status === 401) {
        setIsAdmin(false)
        setPendingEditProjectId(projectId)
        setAdminLoginOpen(true)
        return
      }
      if (!res.ok || !data?.ok || !data?.project) {
        showNotification({
          app: "제작 중",
          title: "설정 불러오기 실패",
          message: data?.error || "작업물 정보를 불러오지 못했습니다.",
          iconType: "system",
        })
        return
      }
      setEditorState({ mode: "edit", project: data.project as WipProject })
    } catch {
      showNotification({
        app: "제작 중",
        title: "네트워크 오류",
        message: "작업물 설정을 불러오지 못했습니다.",
        iconType: "system",
      })
    } finally {
      setLoadingEditorId(null)
    }
  }, [])

  // 카드의 '설정' 버튼 클릭
  const handleCardSettingsClick = (e: React.MouseEvent, project: WipProjectPublic) => {
    e.stopPropagation()
    if (!isAdmin) {
      setPendingEditProjectId(project.id)
      setAdminLoginOpen(true)
      return
    }
    void openProjectEditor(project.id)
  }

  // 카드 본문 클릭 (관리자는 바로 열람, 일반 고객은 패스워드 입력)
  const handleSelectProject = async (project: WipProjectPublic) => {
    if (unlockedMap[project.id]) {
      setActiveProjectId(project.id)
      return
    }

    if (isAdmin) {
      setLoadingOpenId(project.id)
      try {
        const res = await fetch(`/api/wip/${encodeURIComponent(project.id)}`, {
          cache: "no-store",
        })
        const data = await res.json().catch(() => ({}))
        if (res.ok && data?.ok && data?.project) {
          const { password: _pw, ...detail } = data.project as WipProject
          setUnlockedMap((prev) => ({ ...prev, [detail.id]: detail }))
          setActiveProjectId(detail.id)
          return
        }
      } catch {
        // Fallback to password modal
      } finally {
        setLoadingOpenId(null)
      }
    }

    setPromptTarget(project)
    setPasswordInput("")
    setShowPassword(false)
    setVerifyError(null)
  }

  const handleVerifyPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!promptTarget || verifying) return
    const trimmed = passwordInput.trim()
    if (!trimmed) {
      setVerifyError("패스워드를 입력해 주세요.")
      return
    }

    setVerifying(true)
    setVerifyError(null)
    try {
      const res = await fetch("/api/wip/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: promptTarget.id,
          password: trimmed,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.ok || !data?.project) {
        setVerifyError(data?.error || "패스워드가 올바르지 않습니다.")
        passwordInputRef.current?.select()
        return
      }

      const unlocked = data.project as WipProjectDetail
      setUnlockedMap((prev) => ({ ...prev, [unlocked.id]: unlocked }))
      setActiveProjectId(unlocked.id)
      setPromptTarget(null)
      setPasswordInput("")
      setVerifyError(null)
    } catch {
      setVerifyError("인증 요청 중 오류가 발생했습니다. 다시 시도해 주세요.")
    } finally {
      setVerifying(false)
    }
  }

  const handleLockActiveProject = () => {
    if (!activeProjectId) return
    const idToLock = activeProjectId
    setActiveProjectId(null)
    setLightboxIndex(null)
    setUnlockedMap((prev) => {
      const next = { ...prev }
      delete next[idToLock]
      return next
    })
  }

  const handleProjectSaved = ({
    project,
    publicItem,
  }: {
    project: WipProject
    publicItem: WipProjectPublic
  }) => {
    setProjects((prev) => {
      const exists = prev.some((p) => p.id === publicItem.id)
      if (exists) {
        return prev.map((p) => (p.id === publicItem.id ? publicItem : p))
      }
      return [publicItem, ...prev]
    })

    const { password: _pw, ...detail } = project
    setUnlockedMap((prev) => {
      if (!prev[detail.id] && activeProjectId !== detail.id) return prev
      return { ...prev, [detail.id]: detail }
    })

    setEditorState(null)
  }

  const handleProjectDeleted = (projectId: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== projectId))
    setUnlockedMap((prev) => {
      const next = { ...prev }
      delete next[projectId]
      return next
    })
    if (activeProjectId === projectId) {
      setActiveProjectId(null)
      setLightboxIndex(null)
    }
    setEditorState(null)
  }

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return projects
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.clientName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.status.toLowerCase().includes(q),
    )
  }, [projects, searchQuery])

  const lightboxImage =
    lightboxIndex !== null && activeProject ? activeProject.images[lightboxIndex] ?? null : null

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
          {activeProject ? (
            <button
              type="button"
              onClick={() => {
                setActiveProjectId(null)
                setLightboxIndex(null)
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>목록으로</span>
            </button>
          ) : (
            <div className="w-7 h-7 rounded-lg bg-blue-500/10 dark:bg-blue-500/15 border border-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <FolderLock className="w-4 h-4" />
            </div>
          )}

          <div className="flex items-center gap-2 min-w-0">
            <span className="font-bold text-sm text-slate-900 dark:text-zinc-100 truncate">
              {activeProject ? activeProject.title : "제작 중"}
            </span>
            {!activeProject && !loadingList && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-200/70 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 shrink-0">
                {projects.length}개 프로젝트
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {activeProject?.previewUrl && (
            <a
              href={activeProject.previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-zinc-300 transition-colors"
              title="새 탭에서 전체화면으로 열기"
            >
              <span className="hidden sm:inline">새 탭</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}

          {/* 관리자 로그인 / 상세 설정 액션 */}
          {isAdmin ? (
            activeProject ? (
              <button
                type="button"
                onClick={() => void openProjectEditor(activeProject.id)}
                className="inline-flex items-center gap-1 rounded-xl border border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/15 px-2.5 py-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 transition-colors cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>설정</span>
              </button>
            ) : null
          ) : (
            <button
              type="button"
              onClick={() => {
                setPendingEditProjectId(null)
                setAdminLoginOpen(true)
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>관리자 로그인</span>
            </button>
          )}

          {activeProject && !isAdmin && (
            <button
              type="button"
              onClick={handleLockActiveProject}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-zinc-300 transition-colors cursor-pointer"
              title="이 작업물을 다시 잠급니다"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">다시 잠금</span>
            </button>
          )}

          {fullscreen && (
            <button
              type="button"
              onClick={handleRequestClose}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-zinc-300 transition-colors cursor-pointer shrink-0"
              title="바탕화면으로 돌아가기 (ESC)"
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
      {!activeProject ? (
        /* ─────────── FOLDER LIST VIEW ─────────── */
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 md:px-10 py-6 md:py-8">
          <div className="max-w-5xl mx-auto">
            {/* 상단 안내 & 검색 바 */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400 mb-1">
                  Work In Progress
                </p>
                <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
                  진행 중인 작업물
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 mt-1">
                  {isAdmin
                    ? "관리자 모드입니다. 각 카드의 설정 버튼으로 패스워드·제목·시안을 수정하거나 새 작업물을 추가할 수 있습니다."
                    : "본인의 프로젝트를 클릭하고 전달받으신 패스워드를 입력하면 시안을 확인하실 수 있습니다."}
                </p>
              </div>

              {projects.length > 1 && (
                <div className="relative w-full sm:w-64 shrink-0">
                  <Search className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="프로젝트 또는 브랜드 검색..."
                    className="w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 pl-8.5 pr-3 py-2 text-xs text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                  />
                </div>
              )}
            </div>

            {loadingList ? (
              <div className="py-24 flex flex-col items-center justify-center gap-2.5 text-xs text-slate-400 dark:text-zinc-500">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>제작 중 작업물을 불러오는 중...</span>
              </div>
            ) : listError ? (
              <div className="rounded-2xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/70 dark:bg-rose-950/20 p-6 text-center">
                <p className="text-sm font-medium text-rose-600 dark:text-rose-400">{listError}</p>
                <button
                  type="button"
                  onClick={() => void fetchProjects()}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  다시 시도
                </button>
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300/90 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/40 py-20 px-6 text-center">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500 flex items-center justify-center mx-auto mb-3">
                  <FolderLock className="w-6 h-6" />
                </div>
                <p className="text-sm font-semibold text-slate-700 dark:text-zinc-300">
                  {searchQuery.trim()
                    ? "검색 결과가 없습니다."
                    : "현재 등록된 제작 중 작업물이 없습니다."}
                </p>
                <p className="text-xs text-slate-500 dark:text-zinc-500 mt-1">
                  {searchQuery.trim()
                    ? "다른 검색어로 다시 확인해 주세요."
                    : isAdmin
                      ? "상단의 '새 작업물' 버튼을 눌러 첫 프로젝트를 등록해 보세요."
                      : "새 프로젝트가 시작되면 이 폴더에 시안이 공유됩니다."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredProjects.map((project) => {
                  const isLoadingEditor = loadingEditorId === project.id
                  const isLoadingOpen = loadingOpenId === project.id
                  return (
                    <div
                      key={project.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => void handleSelectProject(project)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault()
                          void handleSelectProject(project)
                        }
                      }}
                      className="group text-left rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 hover:border-blue-400/70 dark:hover:border-blue-500/60 hover:shadow-lg hover:shadow-slate-200/60 dark:hover:shadow-black/40 p-5 flex flex-col justify-between transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                    >
                      <div>
                        {/* 상단 폴더 아이콘 & 상태 · 설정 버튼 */}
                        <div className="flex items-start justify-between gap-3 mb-4">
                          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-sky-400/20 to-blue-600/15 dark:from-sky-400/15 dark:to-blue-500/15 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:scale-105 transition-transform shrink-0">
                            {isLoadingOpen ? (
                              <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
                            ) : (
                              <img
                                src="/macos-folder.png"
                                alt=""
                                className="w-8 h-8 object-contain"
                                draggable={false}
                              />
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 flex-wrap justify-end">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getStatusBadgeClass(project.status)}`}
                            >
                              {project.status}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => handleCardSettingsClick(e, project)}
                              disabled={isLoadingEditor}
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border bg-slate-100 hover:bg-slate-200/80 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-600 hover:text-slate-900 dark:text-zinc-300 dark:hover:text-zinc-100 border-slate-200 dark:border-zinc-700 transition-colors cursor-pointer"
                              title="패스워드 및 작업물 정보 설정 (관리자)"
                            >
                              {isLoadingEditor ? (
                                <Loader2 className="w-2.5 h-2.5 animate-spin" />
                              ) : (
                                <Settings className="w-2.5 h-2.5" />
                              )}
                              <span>설정</span>
                            </button>
                          </div>
                        </div>

                        {/* 카테고리 · 클라이언트 · 제목 */}
                        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-400 dark:text-zinc-500 mb-1">
                          {project.category} · {project.clientName}
                        </p>
                        <h2 className="text-[15px] font-bold text-slate-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-snug">
                          {project.title}
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1.5 line-clamp-2 leading-relaxed">
                          {project.summary}
                        </p>
                      </div>

                      {/* 하단 진행률 & 메타 정보 */}
                      <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-zinc-800/90 space-y-2.5">
                        <div>
                          <div className="flex items-center justify-between text-[11px] mb-1">
                            <span className="text-slate-500 dark:text-zinc-400 font-medium">진행률</span>
                            <span className="font-semibold text-slate-700 dark:text-zinc-200 tabular-nums">
                              {project.progress}%
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-sky-500 to-blue-600 transition-all duration-300"
                              style={{ width: `${Math.max(0, Math.min(100, project.progress))}%` }}
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-zinc-500">
                          <div className="flex items-center gap-3">
                            <span className="inline-flex items-center gap-1">
                              <ImageIcon className="w-3 h-3" />
                              <span>시안 {project.imageCount}</span>
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <FileText className="w-3 h-3" />
                              <span>메모 {project.noteCount}</span>
                            </span>
                          </div>
                          <span className="tabular-nums">{project.updatedAt}</span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      ) : activeProject.previewUrl === "/wip/lilith" ? (
        /* ─────────── INTERACTIVE WEB DRAFT (LILITH GLOBAL MALL) ─────────── */
        <div className="flex-1 min-h-0 w-full overflow-hidden bg-white">
          <LilithMallApp embedded />
        </div>
      ) : (
        /* ─────────── UNLOCKED DRAFT IMAGE VIEWER (시안 전용 단순 페이지) ─────────── */
        <div className="flex-1 overflow-y-auto px-3 sm:px-6 md:px-10 py-6 md:py-10">
          <div className="max-w-5xl mx-auto pb-10">
            {activeProject.images.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/40 py-24 px-6 text-center">
                <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500 flex items-center justify-center mx-auto mb-3">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <p className="text-sm font-medium text-slate-600 dark:text-zinc-300">
                  등록된 시안 이미지가 아직 없습니다.
                </p>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => void openProjectEditor(activeProject.id)}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    <span>설정에서 시안 추가하기</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4 sm:gap-6">
                {activeProject.images.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="w-full overflow-hidden rounded-xl sm:rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/70 dark:border-zinc-800/80 shadow-xs hover:shadow-md transition-shadow cursor-zoom-in block focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                    title="클릭하여 크게 보기"
                  >
                    <img
                      src={img.imageUrl}
                      alt={img.title || `시안 ${idx + 1}`}
                      className="w-full h-auto block"
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ───────────────── PASSWORD PROMPT MODAL (CLIENT) ───────────────── */}
      {promptTarget && (
        <div
          className="fixed inset-0 z-[100] bg-black/45 dark:bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => {
            if (!verifying) {
              setPromptTarget(null)
              setPasswordInput("")
              setVerifyError(null)
            }
          }}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 dark:bg-blue-500/15 border border-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <KeyRound className="w-5 h-5" />
              </div>
              <button
                type="button"
                onClick={() => {
                  setPromptTarget(null)
                  setPasswordInput("")
                  setVerifyError(null)
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400 dark:text-zinc-500">
              {promptTarget.category} · {promptTarget.clientName}
            </p>
            <h2 className="text-base font-bold text-slate-900 dark:text-zinc-100 mt-0.5">
              {promptTarget.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1.5 leading-relaxed">
              이 작업물은 패스워드로 보호되어 있습니다. 전달받으신 패스워드를 입력해 주세요.
            </p>

            <form onSubmit={handleVerifyPassword} className="mt-4 space-y-3">
              <div className="relative">
                <input
                  ref={passwordInputRef}
                  type={showPassword ? "text" : "password"}
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value)
                    if (verifyError) setVerifyError(null)
                  }}
                  placeholder="패스워드 입력"
                  autoComplete="off"
                  className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/80 dark:bg-zinc-950/80 pl-3.5 pr-10 py-2.5 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500/35 focus:border-blue-500 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300 cursor-pointer"
                  aria-label={showPassword ? "패스워드 숨기기" : "패스워드 보기"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {verifyError && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {verifyError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setPromptTarget(null)
                    setPasswordInput("")
                    setVerifyError(null)
                  }}
                  className="rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 px-4 py-2 text-xs font-semibold text-slate-600 dark:text-zinc-300 transition-colors cursor-pointer"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={verifying}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 dark:bg-zinc-100 hover:bg-slate-800 dark:hover:bg-zinc-200 disabled:opacity-60 text-white dark:text-zinc-900 px-4 py-2 text-xs font-semibold transition-colors cursor-pointer min-w-[76px]"
                >
                  {verifying ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <>
                      <Unlock className="w-3.5 h-3.5" />
                      <span>열기</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ───────────────── ADMIN LOGIN MODAL ───────────────── */}
      {adminLoginOpen && (
        <AdminLoginModal
          onClose={() => {
            setAdminLoginOpen(false)
            setPendingEditProjectId(null)
          }}
          onSuccess={() => {
            setAdminLoginOpen(false)
            setIsAdmin(true)
            void fetchAuthStatus()
            const targetId = pendingEditProjectId
            setPendingEditProjectId(null)
            if (targetId) {
              void openProjectEditor(targetId)
            }
          }}
        />
      )}

      {/* ───────────────── ADMIN PROJECT EDITOR MODAL ───────────────── */}
      {editorState && (
        <WipProjectEditorModal
          mode={editorState.mode}
          initialProject={editorState.mode === "edit" ? editorState.project : undefined}
          onClose={() => setEditorState(null)}
          onSaved={handleProjectSaved}
          onDeleted={handleProjectDeleted}
        />
      )}

      {/* ───────────────── DRAFT IMAGE LIGHTBOX ───────────────── */}
      {lightboxImage && activeProject && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-[110] bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="w-full max-w-6xl flex items-center justify-between text-white mb-3 gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {lightboxImage.version && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/15 text-white">
                    {lightboxImage.version}
                  </span>
                )}
                <span className="text-sm font-bold truncate">{lightboxImage.title}</span>
              </div>
              {lightboxImage.caption && (
                <p className="text-xs text-white/70 mt-0.5 truncate">{lightboxImage.caption}</p>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-mono text-white/70 tabular-nums">
                {lightboxIndex + 1} / {activeProject.images.length}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            className="relative flex-1 w-full max-w-6xl min-h-0 flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {activeProject.images.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + activeProject.images.length) %
                      activeProject.images.length,
                  )
                }
                className="absolute left-2 sm:left-4 z-10 p-2.5 rounded-full bg-black/60 hover:bg-black/80 border border-white/15 text-white transition-colors cursor-pointer"
                aria-label="이전 시안"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <img
              src={lightboxImage.imageUrl}
              alt={lightboxImage.title}
              className="max-h-full max-w-full object-contain rounded-xl shadow-2xl"
            />

            {activeProject.images.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % activeProject.images.length)
                }
                className="absolute right-2 sm:right-4 z-10 p-2.5 rounded-full bg-black/60 hover:bg-black/80 border border-white/15 text-white transition-colors cursor-pointer"
                aria-label="다음 시안"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
