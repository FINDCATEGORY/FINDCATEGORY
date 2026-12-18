"use client"

import type React from "react"
import { useEffect, useRef, useState } from "react"
import {
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  KeyRound,
  Loader2,
  Plus,
  Save,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from "lucide-react"
import { showNotification } from "@/components/NotificationBanner"
import type {
  WipDraftImage,
  WipNoteEntry,
  WipProgressStep,
  WipProject,
  WipProjectPublic,
  WipStatus,
  WipStepState,
} from "@/data/wip-projects"

const STATUS_OPTIONS: WipStatus[] = [
  "기획 중",
  "시안 제작 중",
  "피드백 반영 중",
  "최종 검수 중",
]

const STEP_STATE_OPTIONS: Array<{ value: WipStepState; label: string }> = [
  { value: "done", label: "완료" },
  { value: "current", label: "진행 중" },
  { value: "upcoming", label: "예정" },
]

function getTodayDot(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, "0")
  const d = String(now.getDate()).padStart(2, "0")
  return `${y}.${m}.${d}`
}

async function compressImageFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error("이미지 파일을 읽지 못했습니다."))
    reader.onload = () => {
      const src = typeof reader.result === "string" ? reader.result : ""
      if (!src) {
        reject(new Error("이미지 데이터가 비어 있습니다."))
        return
      }
      if (file.type === "image/gif") {
        resolve(src)
        return
      }
      const img = new Image()
      img.onerror = () => resolve(src)
      img.onload = () => {
        const maxDim = 1400
        let { width, height } = img
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width)
            width = maxDim
          } else {
            width = Math.round((width * maxDim) / height)
            height = maxDim
          }
        }
        const canvas = document.createElement("canvas")
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext("2d")
        if (!ctx) {
          resolve(src)
          return
        }
        ctx.drawImage(img, 0, 0, width, height)
        const webp = canvas.toDataURL("image/webp", 0.84)
        if (webp.startsWith("data:image/webp")) {
          resolve(webp)
        } else {
          resolve(canvas.toDataURL("image/jpeg", 0.85))
        }
      }
      img.src = src
    }
    reader.readAsDataURL(file)
  })
}

export interface WipProjectEditorModalProps {
  mode: "create" | "edit"
  initialProject?: WipProject
  onClose: () => void
  onSaved: (saved: { project: WipProject; publicItem: WipProjectPublic }) => void
  onDeleted?: (projectId: string) => void
}

export function WipProjectEditorModal({
  mode,
  initialProject,
  onClose,
  onSaved,
  onDeleted,
}: WipProjectEditorModalProps) {
  const [activeTab, setActiveTab] = useState<"basic" | "images" | "progress">("basic")

  // 기본 정보 & 패스워드
  const [title, setTitle] = useState(initialProject?.title ?? "")
  const [clientName, setClientName] = useState(initialProject?.clientName ?? "")
  const [category, setCategory] = useState(initialProject?.category ?? "BRAND IDENTITY")
  const [status, setStatus] = useState<WipStatus>(initialProject?.status ?? "시안 제작 중")
  const [progress, setProgress] = useState<number>(initialProject?.progress ?? 30)
  const [password, setPassword] = useState(initialProject?.password ?? "")
  const [showPassword, setShowPassword] = useState(true)
  const [summary, setSummary] = useState(initialProject?.summary ?? "")
  const [previewUrl, setPreviewUrl] = useState(initialProject?.previewUrl ?? "")

  // 단계 · 이미지 · 메모
  const [steps, setSteps] = useState<WipProgressStep[]>(
    initialProject?.steps?.length
      ? initialProject.steps.map((s) => ({ ...s }))
      : [
          { label: "기획 및 무드보드", state: "done", date: getTodayDot().slice(5) },
          { label: "1차 시안 제작", state: "current", date: "진행 중" },
          { label: "최종 검수 및 납품", state: "upcoming" },
        ],
  )
  const [images, setImages] = useState<WipDraftImage[]>(
    initialProject?.images?.map((img) => ({ ...img })) ?? [],
  )
  const [notes, setNotes] = useState<WipNoteEntry[]>(
    initialProject?.notes?.map((n) => ({ ...n })) ?? [],
  )

  const [uploadingImage, setUploadingImage] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        e.stopPropagation()
        if (!saving && !deleting) onClose()
      }
    }
    window.addEventListener("keydown", handleKeyDown, true)
    return () => window.removeEventListener("keydown", handleKeyDown, true)
  }, [onClose, saving, deleting])

  const handleImageFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    setUploadingImage(true)
    setError(null)
    try {
      const today = getTodayDot()
      const nextImages: WipDraftImage[] = []
      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) continue
        const dataUrl = await compressImageFileToDataUrl(file)
        const baseName = file.name.replace(/\.[^.]+$/, "") || `시안 ${images.length + nextImages.length + 1}`
        nextImages.push({
          id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title: baseName,
          version: "v1.0",
          imageUrl: dataUrl,
          caption: "",
          updatedAt: today,
        })
      }
      if (nextImages.length > 0) {
        setImages((prev) => [...prev, ...nextImages])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "이미지 추가 중 오류가 발생했습니다.")
    } finally {
      setUploadingImage(false)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  const handleAddImageUrl = () => {
    setImages((prev) => [
      ...prev,
      {
        id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: `시안 ${prev.length + 1}`,
        version: "v1.0",
        imageUrl: "",
        caption: "",
        updatedAt: getTodayDot(),
      },
    ])
  }

  const handleAddStep = () => {
    setSteps((prev) => [...prev, { label: "", state: "upcoming", date: "" }])
  }

  const handleAddNote = () => {
    setNotes((prev) => [
      {
        id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        date: getTodayDot(),
        tag: "진행 메모",
        title: "",
        content: "",
      },
      ...prev,
    ])
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (saving) return

    if (!title.trim()) {
      setActiveTab("basic")
      setError("프로젝트 제목을 입력해 주세요.")
      return
    }
    if (!password.trim()) {
      setActiveTab("basic")
      setError("작업물 패스워드를 입력해 주세요.")
      return
    }

    setSaving(true)
    setError(null)
    try {
      const payload = {
        title: title.trim(),
        clientName: clientName.trim() || "클라이언트",
        category: category.trim() || "BRAND IDENTITY",
        status,
        progress: Math.max(0, Math.min(100, Number(progress) || 0)),
        password: password.trim(),
        summary: summary.trim(),
        previewUrl: previewUrl.trim() || undefined,
        updatedAt: getTodayDot(),
        steps: steps.filter((s) => s.label.trim()),
        images: images.filter((img) => img.imageUrl.trim()),
        notes: notes.filter((n) => n.title.trim() || n.content.trim()),
      }

      const url =
        mode === "edit" && initialProject
          ? `/api/wip/${encodeURIComponent(initialProject.id)}`
          : "/api/wip"
      const method = mode === "edit" ? "PATCH" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.ok || !data?.project || !data?.publicItem) {
        setError(data?.error || "저장에 실패했습니다.")
        return
      }

      showNotification({
        app: "제작 중",
        title: mode === "edit" ? "작업물 설정 저장 완료" : "새 작업물 등록 완료",
        message: `"${data.project.title}" 설정이 반영되었습니다.`,
        iconType: "system",
      })
      onSaved({ project: data.project, publicItem: data.publicItem })
    } catch {
      setError("네트워크 오류로 저장하지 못했습니다.")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (mode !== "edit" || !initialProject || deleting) return
    setDeleting(true)
    setError(null)
    try {
      const res = await fetch(`/api/wip/${encodeURIComponent(initialProject.id)}`, {
        method: "DELETE",
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.ok) {
        setError(data?.error || "삭제에 실패했습니다.")
        return
      }
      showNotification({
        app: "제작 중",
        title: "작업물 삭제 완료",
        message: `"${initialProject.title}" 항목이 삭제되었습니다.`,
        iconType: "system",
      })
      onDeleted?.(initialProject.id)
    } catch {
      setError("네트워크 오류로 삭제하지 못했습니다.")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[105] bg-black/50 dark:bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      onClick={() => {
        if (!saving && !deleting) onClose()
      }}
    >
      <form
        onSubmit={handleSave}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90dvh] rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl flex flex-col overflow-hidden text-slate-900 dark:text-zinc-100"
      >
        {/* 모달 헤더 */}
        <div className="px-5 py-4 border-b border-slate-200/80 dark:border-zinc-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 dark:bg-blue-500/15 border border-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold truncate">
                {mode === "edit" ? "작업물 설정" : "새 제작 중 작업물 등록"}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                패스워드, 제목, 진행 상태, 시안 이미지 및 메모를 관리합니다.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            aria-label="닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 탭 바 */}
        <div className="px-5 pt-3 pb-2.5 border-b border-slate-100 dark:border-zinc-800/80 flex items-center gap-1.5 shrink-0 bg-slate-50/60 dark:bg-zinc-950/40">
          <button
            type="button"
            onClick={() => setActiveTab("basic")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === "basic"
                ? "bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900"
                : "text-slate-600 dark:text-zinc-400 hover:bg-slate-200/60 dark:hover:bg-zinc-800"
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>기본 정보 · 패스워드</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("images")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === "images"
                ? "bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900"
                : "text-slate-600 dark:text-zinc-400 hover:bg-slate-200/60 dark:hover:bg-zinc-800"
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>시안 이미지 ({images.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("progress")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === "progress"
                ? "bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900"
                : "text-slate-600 dark:text-zinc-400 hover:bg-slate-200/60 dark:hover:bg-zinc-800"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>단계 · 메모 ({notes.length})</span>
          </button>
        </div>

        {/* 본문 스크롤 영역 */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 select-text">
          {error && (
            <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-400">
              {error}
            </div>
          )}

          {activeTab === "basic" && (
            <div className="space-y-4">
              {/* 제목 + 패스워드 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                    프로젝트 제목 *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="예: 브랜드 아이덴티티 1차 시안"
                    className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/70 dark:bg-zinc-950 px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                    열람 패스워드 *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="고객에게 전달할 패스워드"
                      className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/70 dark:bg-zinc-950 pl-3.5 pr-10 py-2.5 text-xs sm:text-sm font-mono text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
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
                </div>
              </div>

              {/* 클라이언트명 + 분야 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                    클라이언트 / 브랜드명
                  </label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="예: 무빈 커피"
                    className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/70 dark:bg-zinc-950 px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                    작업 분야
                  </label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="예: BRAND IDENTITY, AI WEBSITE"
                    className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/70 dark:bg-zinc-950 px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              {/* 진행 상태 + 진행률 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                    진행 상태
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as WipStatus)}
                    className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/70 dark:bg-zinc-950 px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                      진행률
                    </label>
                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                      {progress}%
                    </span>
                  </div>
                  <div className="flex items-center gap-3 pt-1">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={progress}
                      onChange={(e) => setProgress(Number(e.target.value))}
                      className="flex-1 accent-blue-600 cursor-pointer"
                    />
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={progress}
                      onChange={(e) =>
                        setProgress(Math.max(0, Math.min(100, Number(e.target.value) || 0)))
                      }
                      className="w-16 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/70 dark:bg-zinc-950 px-2.5 py-1.5 text-xs text-center tabular-nums text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* 한 줄 요약 */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                  카드 요약 설명
                </label>
                <textarea
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="목록 카드에 표시될 간단한 안내 문구를 입력해 주세요."
                  className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/70 dark:bg-zinc-950 px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 resize-none"
                />
              </div>

              {/* 선택 외부 프리뷰 링크 */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                  시안 프리뷰 링크 (선택)
                </label>
                <input
                  type="text"
                  value={previewUrl}
                  onChange={(e) => setPreviewUrl(e.target.value)}
                  placeholder="/wip/lilith 또는 https://... (웹 시안 경로/링크)"
                  className="w-full rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/70 dark:bg-zinc-950 px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>
          )}

          {activeTab === "images" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  시안 이미지 파일을 업로드하거나 이미지 경로/URL을 직접 추가할 수 있습니다.
                </p>
                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageFilesSelected}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadingImage}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {uploadingImage ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>이미지 파일 추가</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleAddImageUrl}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-zinc-200 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>URL 추가</span>
                  </button>
                </div>
              </div>

              {images.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 dark:border-zinc-700 py-10 text-center text-xs text-slate-400 dark:text-zinc-500">
                  등록된 시안 이미지가 없습니다. 위 버튼으로 이미지를 추가해 주세요.
                </div>
              ) : (
                <div className="space-y-3">
                  {images.map((img, idx) => (
                    <div
                      key={img.id}
                      className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-950/60 p-3.5 flex flex-col sm:flex-row gap-3.5"
                    >
                      <div className="w-full sm:w-28 aspect-[16/10] sm:aspect-square rounded-lg bg-slate-200/70 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 overflow-hidden shrink-0 flex items-center justify-center">
                        {img.imageUrl ? (
                          <img
                            src={img.imageUrl}
                            alt={img.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="w-5 h-5 text-slate-400" />
                        )}
                      </div>

                      <div className="flex-1 space-y-2 min-w-0">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={img.title}
                            onChange={(e) =>
                              setImages((prev) =>
                                prev.map((it, i) =>
                                  i === idx ? { ...it, title: e.target.value } : it,
                                ),
                              )
                            }
                            placeholder="시안 제목"
                            className="flex-1 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500"
                          />
                          <input
                            type="text"
                            value={img.version ?? ""}
                            onChange={(e) =>
                              setImages((prev) =>
                                prev.map((it, i) =>
                                  i === idx ? { ...it, version: e.target.value } : it,
                                ),
                              )
                            }
                            placeholder="v1.0"
                            className="w-20 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1.5 text-xs text-center text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500"
                          />
                          <button
                            type="button"
                            onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                            title="시안 삭제"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {!img.imageUrl.startsWith("data:") && (
                          <input
                            type="text"
                            value={img.imageUrl}
                            onChange={(e) =>
                              setImages((prev) =>
                                prev.map((it, i) =>
                                  i === idx ? { ...it, imageUrl: e.target.value } : it,
                                ),
                              )
                            }
                            placeholder="이미지 경로 또는 URL (예: /wip/sample/01.webp)"
                            className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1.5 text-xs font-mono text-slate-700 dark:text-zinc-300 outline-none focus:border-blue-500"
                          />
                        )}

                        <input
                          type="text"
                          value={img.caption ?? ""}
                          onChange={(e) =>
                            setImages((prev) =>
                              prev.map((it, i) =>
                                i === idx ? { ...it, caption: e.target.value } : it,
                              ),
                            )
                          }
                          placeholder="시안 설명 (선택)"
                          className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1.5 text-xs text-slate-700 dark:text-zinc-300 outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "progress" && (
            <div className="space-y-6">
              {/* 진행 단계 */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                    진행 단계
                  </h3>
                  <button
                    type="button"
                    onClick={handleAddStep}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-zinc-200 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>단계 추가</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {steps.map((step, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <select
                        value={step.state}
                        onChange={(e) =>
                          setSteps((prev) =>
                            prev.map((s, i) =>
                              i === idx ? { ...s, state: e.target.value as WipStepState } : s,
                            ),
                          )
                        }
                        className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2 py-1.5 text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500"
                      >
                        {STEP_STATE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={step.label}
                        onChange={(e) =>
                          setSteps((prev) =>
                            prev.map((s, i) =>
                              i === idx ? { ...s, label: e.target.value } : s,
                            ),
                          )
                        }
                        placeholder="단계명 (예: 로고 1차 시안)"
                        className="flex-1 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 py-1.5 text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500"
                      />
                      <input
                        type="text"
                        value={step.date ?? ""}
                        onChange={(e) =>
                          setSteps((prev) =>
                            prev.map((s, i) =>
                              i === idx ? { ...s, date: e.target.value } : s,
                            ),
                          )
                        }
                        placeholder="일정/날짜"
                        className="w-24 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 py-1.5 text-xs text-slate-700 dark:text-zinc-300 outline-none focus:border-blue-500"
                      />
                      <button
                        type="button"
                        onClick={() => setSteps((prev) => prev.filter((_, i) => i !== idx))}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                        title="단계 삭제"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* 진행 메모 */}
              <div className="space-y-2.5 pt-4 border-t border-slate-100 dark:border-zinc-800">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                    진행 메모
                  </h3>
                  <button
                    type="button"
                    onClick={handleAddNote}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-zinc-200 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>메모 추가</span>
                  </button>
                </div>

                {notes.length === 0 ? (
                  <p className="text-xs text-slate-400 dark:text-zinc-500 py-4 text-center border border-dashed border-slate-200 dark:border-zinc-800 rounded-xl">
                    등록된 메모가 없습니다.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {notes.map((note, idx) => (
                      <div
                        key={note.id}
                        className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-950/60 p-3 space-y-2"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={note.tag ?? ""}
                            onChange={(e) =>
                              setNotes((prev) =>
                                prev.map((n, i) =>
                                  i === idx ? { ...n, tag: e.target.value } : n,
                                ),
                              )
                            }
                            placeholder="태그"
                            className="w-24 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500"
                          />
                          <input
                            type="text"
                            value={note.title}
                            onChange={(e) =>
                              setNotes((prev) =>
                                prev.map((n, i) =>
                                  i === idx ? { ...n, title: e.target.value } : n,
                                ),
                              )
                            }
                            placeholder="메모 제목"
                            className="flex-1 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-blue-500"
                          />
                          <input
                            type="text"
                            value={note.date}
                            onChange={(e) =>
                              setNotes((prev) =>
                                prev.map((n, i) =>
                                  i === idx ? { ...n, date: e.target.value } : n,
                                ),
                              )
                            }
                            placeholder="YYYY.MM.DD"
                            className="w-28 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1.5 text-xs tabular-nums text-slate-700 dark:text-zinc-300 outline-none focus:border-blue-500"
                          />
                          <button
                            type="button"
                            onClick={() => setNotes((prev) => prev.filter((_, i) => i !== idx))}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                            title="메모 삭제"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={note.content}
                          onChange={(e) =>
                            setNotes((prev) =>
                              prev.map((n, i) =>
                                i === idx ? { ...n, content: e.target.value } : n,
                              ),
                            )
                          }
                          placeholder="고객에게 공유할 진행 메모 내용을 입력해 주세요."
                          className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-2 text-xs text-slate-800 dark:text-zinc-200 outline-none focus:border-blue-500 resize-none"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 하단 액션 바 */}
        <div className="px-5 py-3.5 border-t border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/50 flex items-center justify-between gap-2 shrink-0">
          <div>
            {mode === "edit" && initialProject && (
              confirmDelete ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => void handleDelete()}
                    className="inline-flex items-center gap-1 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white px-3 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    {deleting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                    <span>삭제 확인</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-zinc-300 cursor-pointer"
                  >
                    취소
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-white dark:bg-zinc-900 hover:bg-rose-50 dark:hover:bg-rose-950/30 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>삭제</span>
                </button>
              )
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 px-4 py-2 text-xs font-semibold text-slate-600 dark:text-zinc-300 transition-colors cursor-pointer"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 text-xs font-semibold shadow-xs transition-colors cursor-pointer min-w-[84px]"
            >
              {saving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>저장</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
