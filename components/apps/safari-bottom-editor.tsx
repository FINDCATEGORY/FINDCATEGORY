"use client"

import {
  Save,
  RotateCcw,
  Plus,
  Trash2,
  X,
  Link2,
  Type,
  Check,
  Sparkles,
} from "lucide-react"
import type { PortfolioProject } from "@/data/portfolio"
import {
  BRANDING_CATEGORIES,
  type BrandingCategoryId,
  type BrandingPortfolioItem,
} from "@/data/branding-portfolio"
import {
  VIDEO_CATEGORIES,
  type VideoAspectMode,
  type VideoCategoryId,
  type VideoPortfolioItem,
} from "@/data/video-portfolio"
import type {
  PortfolioContentBundle,
  PortfolioHomeTexts,
} from "@/lib/portfolio-content-store"

export type SafariEditorTarget =
  | { kind: "home" }
  | { kind: "live"; projectId?: string }
  | { kind: "branding"; itemId?: string; cutIndex: number }
  | { kind: "video"; itemId?: string; cutIndex: number }

export interface SafariBottomEditorProps {
  target: SafariEditorTarget
  bundle: PortfolioContentBundle
  hasUnsavedChanges: boolean
  isSaving: boolean
  justSaved: boolean
  onChangeBundle: (
    updater: (prev: PortfolioContentBundle) => PortfolioContentBundle,
  ) => void
  onSelectWebProject?: (project: PortfolioProject) => void
  onSelectBrandingItem?: (itemId: string) => void
  onSelectVideoItem?: (itemId: string) => void
  onSave: () => void
  onResetDefaults: () => void
  onClose: () => void
}

const INPUT_CLASS =
  "w-full rounded-lg border border-black/[0.1] dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1.5 text-xs text-slate-800 dark:text-zinc-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-colors"

const LABEL_CLASS =
  "block text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-1"

function splitCommaList(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
}

export function SafariBottomEditor({
  target,
  bundle,
  hasUnsavedChanges,
  isSaving,
  justSaved,
  onChangeBundle,
  onSelectWebProject,
  onSelectBrandingItem,
  onSelectVideoItem,
  onSave,
  onResetDefaults,
  onClose,
}: SafariBottomEditorProps) {
  const activeWebProject =
    target.kind === "live"
      ? bundle.webProjects.find((p) => p.id === target.projectId) ||
        bundle.webProjects[0]
      : undefined

  const activeBrandingItem =
    target.kind === "branding"
      ? bundle.brandingItems.find((b) => b.id === target.itemId) ||
        bundle.brandingItems[0]
      : undefined

  const activeVideoItem =
    target.kind === "video"
      ? bundle.videoItems.find((v) => v.id === target.itemId) ||
        bundle.videoItems[0]
      : undefined

  // ── 1. 홈 텍스트 수정 ──
  const updateHome = (
    updater: (prev: PortfolioHomeTexts) => PortfolioHomeTexts,
  ) => {
    onChangeBundle((prev) => ({
      ...prev,
      home: updater(prev.home),
    }))
  }

  // ── 2. AI 홈페이지 수정/추가/삭제 ──
  const updateWebProject = (patch: Partial<PortfolioProject>) => {
    if (!activeWebProject) return
    onChangeBundle((prev) => ({
      ...prev,
      webProjects: prev.webProjects.map((p) =>
        p.id === activeWebProject.id ? { ...p, ...patch } : p,
      ),
    }))
  }

  const handleAddWebProject = () => {
    const id = `proj-custom-${Date.now()}`
    const created: PortfolioProject = {
      id,
      slug: id,
      title: "새 웹사이트 포트폴리오",
      client: "NEW CLIENT",
      category: "brand",
      pillars: ["ai-web"],
      scopeLabel: "AI 홈페이지",
      year: "2026",
      duration: "2주",
      summary: "새로운 웹사이트 제작 사례 설명을 입력해 주세요.",
      thumbnailGradient: "from-zinc-900 via-slate-900 to-zinc-800",
      thumbnailBadge: "AI 홈페이지",
      previewDomain: "example.com",
      liveUrl: "https://v0-modern-agentic.vercel.app/",
      techStack: ["Next.js", "TypeScript", "Tailwind CSS"],
      deliverables: ["메인 디자인", "반응형 웹"],
      metrics: [
        { label: "제작 기간", value: "2주" },
        { label: "진행 범위", value: "AI 홈페이지" },
      ],
      challenge: "",
      solution: "",
      featured: true,
    }
    onChangeBundle((prev) => ({
      ...prev,
      webProjects: [...prev.webProjects, created],
    }))
    onSelectWebProject?.(created)
  }

  const handleDeleteWebProject = () => {
    if (!activeWebProject || bundle.webProjects.length <= 1) return
    const nextList = bundle.webProjects.filter((p) => p.id !== activeWebProject.id)
    onChangeBundle((prev) => ({
      ...prev,
      webProjects: nextList,
    }))
    if (nextList[0]) onSelectWebProject?.(nextList[0])
  }

  // ── 3. 브랜딩 수정/추가/삭제 ──
  const updateBrandingItem = (
    updater: (item: BrandingPortfolioItem) => BrandingPortfolioItem,
  ) => {
    if (!activeBrandingItem) return
    onChangeBundle((prev) => ({
      ...prev,
      brandingItems: prev.brandingItems.map((item) =>
        item.id === activeBrandingItem.id ? updater(item) : item,
      ),
    }))
  }

  const handleAddBrandingItem = () => {
    const id = `brand-custom-${Date.now()}`
    const created: BrandingPortfolioItem = {
      id,
      slug: id,
      brand: "NEW BRAND",
      title: "새 브랜딩 프로젝트 제목",
      category: "bi-ci",
      year: "2026",
      duration: "3주",
      summary: "브랜딩 작업물 한 줄 요약을 입력해 주세요.",
      model3d: {
        preset: "cosmetic-set",
        studioBg: ["#f3f1eb", "#dcd8cc"],
      },
      specs: ["BI / 로고", "3D 패키지"],
      palette: ["#1A211C", "#5B6E5F", "#EAE4D8", "#C8A97E"],
      deliverables: ["워드마크 & 심볼", "패키지 디자인"],
      challenge: "프로젝트 과제를 입력해 주세요.",
      solution: "브랜딩 해결 방향을 입력해 주세요.",
      gallery: [
        {
          id: `${id}-3d`,
          label: "01 3D 패키지 목업",
          caption: "마우스 드래그로 360° 회전해 볼 수 있습니다.",
          is3D: true,
          previewVariant: "hero",
        },
        {
          id: `${id}-grid`,
          label: "02 2D 전개도 · 그리드",
          caption: "2D 로고 그리드 및 칼선 구조",
          previewVariant: "blueprint",
        },
        {
          id: `${id}-app`,
          label: "03 브랜드 어플리케이션",
          caption: "실제 고객 접점 적용 사례",
          previewVariant: "application",
        },
      ],
      featured: true,
    }
    onChangeBundle((prev) => ({
      ...prev,
      brandingItems: [...prev.brandingItems, created],
    }))
    onSelectBrandingItem?.(created.id)
  }

  const handleDeleteBrandingItem = () => {
    if (!activeBrandingItem || bundle.brandingItems.length === 0) return
    const nextList = bundle.brandingItems.filter(
      (item) => item.id !== activeBrandingItem.id,
    )
    onChangeBundle((prev) => ({
      ...prev,
      brandingItems: nextList,
    }))
    if (nextList[0]) onSelectBrandingItem?.(nextList[0].id)
  }

  // ── 4. 영상 수정/추가/삭제 ──
  const updateVideoItem = (
    updater: (item: VideoPortfolioItem) => VideoPortfolioItem,
  ) => {
    if (!activeVideoItem) return
    onChangeBundle((prev) => ({
      ...prev,
      videoItems: prev.videoItems.map((item) =>
        item.id === activeVideoItem.id ? updater(item) : item,
      ),
    }))
  }

  const handleAddVideoItem = () => {
    const id = `video-custom-${Date.now()}`
    const created: VideoPortfolioItem = {
      id,
      slug: id,
      brand: "NEW FILM",
      title: "새 영상 포트폴리오 제목",
      category: "brand-film",
      year: "2026",
      productionTime: "2주",
      summary: "영상 포트폴리오 한 줄 설명을 입력해 주세요.",
      resolution: "4K UHD",
      fps: "24fps",
      deliverables: ["기획 · 스토리보드", "촬영 · 편집", "색보정"],
      direction: "연출 의도를 입력해 주세요.",
      productionNote: "제작 포인트를 입력해 주세요.",
      cuts: [
        {
          id: `${id}-main`,
          label: "01 메인 영상 (16:9)",
          caption: "유튜브 링크 또는 MP4 URL을 아래에 붙여넣어 주세요.",
          aspect: "16:9",
          durationSec: 45,
          videoUrl: "",
          previewAccent: ["#171d19", "#5b6e5f"],
        },
        {
          id: `${id}-short`,
          label: "02 숏폼 (9:16)",
          caption: "릴스·쇼츠용 세로형 컷",
          aspect: "9:16",
          durationSec: 15,
          videoUrl: "",
          previewAccent: ["#1b221e", "#c8a97e"],
        },
      ],
      featured: true,
    }
    onChangeBundle((prev) => ({
      ...prev,
      videoItems: [...prev.videoItems, created],
    }))
    onSelectVideoItem?.(created.id)
  }

  const handleDeleteVideoItem = () => {
    if (!activeVideoItem || bundle.videoItems.length <= 1) return
    const nextList = bundle.videoItems.filter(
      (item) => item.id !== activeVideoItem.id,
    )
    onChangeBundle((prev) => ({
      ...prev,
      videoItems: nextList,
    }))
    if (nextList[0]) onSelectVideoItem?.(nextList[0].id)
  }

  const headerContextLabel =
    target.kind === "home"
      ? "포트폴리오 홈 텍스트 편집"
      : target.kind === "live"
        ? `웹사이트 편집 · ${activeWebProject?.client || "프로젝트"}`
        : target.kind === "branding"
          ? `브랜딩 편집 · ${activeBrandingItem?.brand || "작업물"}`
          : `영상 편집 · ${activeVideoItem?.brand || "작업물"}`

  return (
    <div className="shrink-0 z-30 border-t border-slate-200 dark:border-zinc-800 bg-[#fbfbfd]/95 dark:bg-zinc-900/95 backdrop-blur-xl shadow-[0_-12px_32px_rgba(0,0,0,0.08)] animate-in slide-in-from-bottom-2 duration-200 select-text">
      {/* ─── 하단 편집기 상단 헤더 바 ─── */}
      <div className="px-3.5 sm:px-5 py-2 border-b border-black/[0.06] dark:border-zinc-800 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-600/10 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 px-2.5 py-0.5 text-[11px] font-semibold">
            <Sparkles className="w-3 h-3" />
            <span className="truncate">{headerContextLabel}</span>
          </span>
          {hasUnsavedChanges && (
            <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
              • 저장되지 않은 변경사항
            </span>
          )}
          {!hasUnsavedChanges && justSaved && (
            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
              <Check className="w-3 h-3" />
              저장됨
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {target.kind === "live" && (
            <>
              <button
                type="button"
                onClick={handleAddWebProject}
                className="inline-flex items-center gap-1 rounded-lg border border-black/[0.08] dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-zinc-200 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>새 사이트</span>
              </button>
              {bundle.webProjects.length > 1 && (
                <button
                  type="button"
                  onClick={handleDeleteWebProject}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 dark:border-rose-900/50 bg-rose-50/70 dark:bg-rose-950/30 hover:bg-rose-100 px-2 py-1 text-[11px] font-medium text-rose-600 dark:text-rose-400 cursor-pointer"
                  title="현재 사이트 삭제"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </>
          )}

          {target.kind === "branding" && (
            <>
              <button
                type="button"
                onClick={handleAddBrandingItem}
                className="inline-flex items-center gap-1 rounded-lg border border-black/[0.08] dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-zinc-200 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>새 브랜딩</span>
              </button>
              {bundle.brandingItems.length > 0 && (
                <button
                  type="button"
                  onClick={handleDeleteBrandingItem}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 dark:border-rose-900/50 bg-rose-50/70 dark:bg-rose-950/30 hover:bg-rose-100 px-2 py-1 text-[11px] font-medium text-rose-600 dark:text-rose-400 cursor-pointer"
                  title="현재 브랜딩 작업물 삭제"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </>
          )}

          {target.kind === "video" && (
            <>
              <button
                type="button"
                onClick={handleAddVideoItem}
                className="inline-flex items-center gap-1 rounded-lg border border-black/[0.08] dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-zinc-200 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>새 영상</span>
              </button>
              {bundle.videoItems.length > 1 && (
                <button
                  type="button"
                  onClick={handleDeleteVideoItem}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 dark:border-rose-900/50 bg-rose-50/70 dark:bg-rose-950/30 hover:bg-rose-100 px-2 py-1 text-[11px] font-medium text-rose-600 dark:text-rose-400 cursor-pointer"
                  title="현재 영상 작업물 삭제"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </>
          )}

          <button
            type="button"
            onClick={onResetDefaults}
            className="inline-flex items-center gap-1 rounded-lg border border-black/[0.08] dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:text-zinc-300 cursor-pointer"
            title="기본값으로 되돌리기"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden sm:inline">초기화</span>
          </button>

          <button
            type="button"
            onClick={onSave}
            disabled={isSaving}
            className="inline-flex items-center gap-1 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer"
          >
            <Save className="w-3 h-3" />
            <span>{isSaving ? "저장 중..." : "저장"}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-200/70 dark:hover:bg-zinc-800 text-slate-500 cursor-pointer"
            title="편집 패널 닫기"
            aria-label="편집 패널 닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ─── 하단 편집 폼 영역 (현재 보고 있는 뷰에 맞춰 자동 전환) ─── */}
      <div className="max-h-[34vh] overflow-y-auto px-4 sm:px-5 py-3.5">
        {/* ① 포트폴리오 홈 텍스트 편집 */}
        {target.kind === "home" && (
          <div className="space-y-3 max-w-5xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className={LABEL_CLASS}>상단 라벨 (Eyebrow)</label>
                <input
                  type="text"
                  value={bundle.home.eyebrow}
                  onChange={(e) =>
                    updateHome((h) => ({ ...h, eyebrow: e.target.value }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div className="md:col-span-2">
                <label className={LABEL_CLASS}>메인 질문 헤드라인</label>
                <input
                  type="text"
                  value={bundle.home.headline}
                  onChange={(e) =>
                    updateHome((h) => ({ ...h, headline: e.target.value }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <label className={LABEL_CLASS}>서브 설명 문구</label>
              <input
                type="text"
                value={bundle.home.subtitle}
                onChange={(e) =>
                  updateHome((h) => ({ ...h, subtitle: e.target.value }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
              {(
                [
                  ["aiWeb", "카드 1 (홈페이지)"],
                  ["branding", "카드 2 (브랜딩)"],
                  ["video", "카드 3 (영상)"],
                  ["art", "카드 4 (아트드로잉)"],
                ] as const
              ).map(([key, label]) => (
                <div
                  key={key}
                  className="rounded-xl border border-black/[0.06] dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/60 p-2.5 space-y-1.5"
                >
                  <div className="text-[10px] font-bold text-slate-400">{label}</div>
                  <input
                    type="text"
                    value={bundle.home.cards[key].title}
                    onChange={(e) =>
                      updateHome((h) => ({
                        ...h,
                        cards: {
                          ...h.cards,
                          [key]: { ...h.cards[key], title: e.target.value },
                        },
                      }))
                    }
                    placeholder="카드 제목"
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    value={bundle.home.cards[key].subtitle}
                    onChange={(e) =>
                      updateHome((h) => ({
                        ...h,
                        cards: {
                          ...h.cards,
                          [key]: { ...h.cards[key], subtitle: e.target.value },
                        },
                      }))
                    }
                    placeholder="카드 부제"
                    className={INPUT_CLASS}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ② AI 홈페이지 프로젝트 링크·텍스트 편집 */}
        {target.kind === "live" && activeWebProject && (
          <div className="space-y-3 max-w-5xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-6">
                <label className={`${LABEL_CLASS} flex items-center gap-1`}>
                  <Link2 className="w-3 h-3" />
                  라이브 웹사이트 링크 (URL)
                </label>
                <input
                  type="url"
                  value={activeWebProject.liveUrl || ""}
                  onChange={(e) => updateWebProject({ liveUrl: e.target.value })}
                  placeholder="https://example.vercel.app/"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="md:col-span-3">
                <label className={LABEL_CLASS}>클라이언트명</label>
                <input
                  type="text"
                  value={activeWebProject.client}
                  onChange={(e) => updateWebProject({ client: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="md:col-span-3">
                <label className={LABEL_CLASS}>제작 기간 · 범위</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    value={activeWebProject.duration}
                    onChange={(e) => updateWebProject({ duration: e.target.value })}
                    placeholder="2주"
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    value={activeWebProject.scopeLabel}
                    onChange={(e) => updateWebProject({ scopeLabel: e.target.value })}
                    placeholder="AI 홈페이지"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className={LABEL_CLASS}>프로젝트 제목</label>
                <input
                  type="text"
                  value={activeWebProject.title}
                  onChange={(e) => updateWebProject({ title: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>한 줄 요약</label>
                <input
                  type="text"
                  value={activeWebProject.summary}
                  onChange={(e) => updateWebProject({ summary: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </div>
        )}

        {/* ③ 브랜딩 링크(3D/이미지)·텍스트 편집 */}
        {target.kind === "branding" && activeBrandingItem && (() => {
          const cutIdx = Math.min(
            target.cutIndex,
            Math.max(0, activeBrandingItem.gallery.length - 1),
          )
          const activeCut = activeBrandingItem.gallery[cutIdx]

          return (
            <div className="space-y-3 max-w-5xl mx-auto">
              {/* 링크 섹션: 3D 텍스처/GLB 또는 현재 컷 이미지 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {activeCut?.is3D ? (
                  <>
                    <div>
                      <label className={`${LABEL_CLASS} flex items-center gap-1`}>
                        <Link2 className="w-3 h-3" />
                        3D 모델 링크 (.glb · 선택)
                      </label>
                      <input
                        type="text"
                        value={activeBrandingItem.model3d?.modelUrl || ""}
                        onChange={(e) =>
                          updateBrandingItem((item) => ({
                            ...item,
                            model3d: {
                              preset: "cosmetic-set",
                              ...item.model3d,
                              modelUrl: e.target.value.trim() || undefined,
                            },
                          }))
                        }
                        placeholder="/branding/model.glb 또는 URL"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>패키지 정면 이미지 URL</label>
                      <input
                        type="text"
                        value={activeBrandingItem.model3d?.textures?.front || ""}
                        onChange={(e) =>
                          updateBrandingItem((item) => ({
                            ...item,
                            model3d: {
                              preset: "cosmetic-set",
                              ...item.model3d,
                              textures: {
                                ...item.model3d?.textures,
                                front: e.target.value.trim() || undefined,
                              },
                            },
                          }))
                        }
                        placeholder="/branding/front.png"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>패키지 후면 이미지 URL</label>
                      <input
                        type="text"
                        value={activeBrandingItem.model3d?.textures?.back || ""}
                        onChange={(e) =>
                          updateBrandingItem((item) => ({
                            ...item,
                            model3d: {
                              preset: "cosmetic-set",
                              ...item.model3d,
                              textures: {
                                ...item.model3d?.textures,
                                back: e.target.value.trim() || undefined,
                              },
                            },
                          }))
                        }
                        placeholder="/branding/back.png"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>보틀 라벨 이미지 URL</label>
                      <input
                        type="text"
                        value={activeBrandingItem.model3d?.textures?.label || ""}
                        onChange={(e) =>
                          updateBrandingItem((item) => ({
                            ...item,
                            model3d: {
                              preset: "cosmetic-set",
                              ...item.model3d,
                              textures: {
                                ...item.model3d?.textures,
                                label: e.target.value.trim() || undefined,
                              },
                            },
                          }))
                        }
                        placeholder="/branding/label.png"
                        className={INPUT_CLASS}
                      />
                    </div>
                  </>
                ) : (
                  activeCut && (
                    <>
                      <div className="sm:col-span-2">
                        <label className={`${LABEL_CLASS} flex items-center gap-1`}>
                          <Link2 className="w-3 h-3" />
                          현재 컷 이미지 URL ({activeCut.label})
                        </label>
                        <input
                          type="text"
                          value={activeCut.imageUrl || ""}
                          onChange={(e) =>
                            updateBrandingItem((item) => ({
                              ...item,
                              gallery: item.gallery.map((g, i) =>
                                i === cutIdx
                                  ? { ...g, imageUrl: e.target.value.trim() || undefined }
                                  : g,
                              ),
                            }))
                          }
                          placeholder="/branding/cut.jpg 또는 이미지 주소"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>컷 탭 이름</label>
                        <input
                          type="text"
                          value={activeCut.label}
                          onChange={(e) =>
                            updateBrandingItem((item) => ({
                              ...item,
                              gallery: item.gallery.map((g, i) =>
                                i === cutIdx ? { ...g, label: e.target.value } : g,
                              ),
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>컷 캡션</label>
                        <input
                          type="text"
                          value={activeCut.caption}
                          onChange={(e) =>
                            updateBrandingItem((item) => ({
                              ...item,
                              gallery: item.gallery.map((g, i) =>
                                i === cutIdx ? { ...g, caption: e.target.value } : g,
                              ),
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                    </>
                  )
                )}
              </div>

              {/* 텍스트 섹션 */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <div className="sm:col-span-2">
                  <label className={`${LABEL_CLASS} flex items-center gap-1`}>
                    <Type className="w-3 h-3" />
                    브랜드명
                  </label>
                  <input
                    type="text"
                    value={activeBrandingItem.brand}
                    onChange={(e) =>
                      updateBrandingItem((item) => ({ ...item, brand: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className={LABEL_CLASS}>작업물 제목</label>
                  <input
                    type="text"
                    value={activeBrandingItem.title}
                    onChange={(e) =>
                      updateBrandingItem((item) => ({ ...item, title: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className={LABEL_CLASS}>세부 분야</label>
                  <select
                    value={activeBrandingItem.category}
                    onChange={(e) =>
                      updateBrandingItem((item) => ({
                        ...item,
                        category: e.target.value as BrandingCategoryId,
                      }))
                    }
                    className={INPUT_CLASS}
                  >
                    {BRANDING_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-3">
                  <label className={LABEL_CLASS}>연도 · 제작기간</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      value={activeBrandingItem.year}
                      onChange={(e) =>
                        updateBrandingItem((item) => ({ ...item, year: e.target.value }))
                      }
                      className={INPUT_CLASS}
                    />
                    <input
                      type="text"
                      value={activeBrandingItem.duration}
                      onChange={(e) =>
                        updateBrandingItem((item) => ({ ...item, duration: e.target.value }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                <div>
                  <label className={LABEL_CLASS}>한 줄 요약</label>
                  <input
                    type="text"
                    value={activeBrandingItem.summary}
                    onChange={(e) =>
                      updateBrandingItem((item) => ({ ...item, summary: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Challenge</label>
                  <input
                    type="text"
                    value={activeBrandingItem.challenge}
                    onChange={(e) =>
                      updateBrandingItem((item) => ({ ...item, challenge: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Solution</label>
                  <input
                    type="text"
                    value={activeBrandingItem.solution}
                    onChange={(e) =>
                      updateBrandingItem((item) => ({ ...item, solution: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                <div>
                  <label className={LABEL_CLASS}>제작 범위 (쉼표로 구분)</label>
                  <input
                    type="text"
                    value={activeBrandingItem.deliverables.join(", ")}
                    onChange={(e) =>
                      updateBrandingItem((item) => ({
                        ...item,
                        deliverables: splitCommaList(e.target.value),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>컬러 팔레트 HEX (쉼표로 구분)</label>
                  <input
                    type="text"
                    value={activeBrandingItem.palette.join(", ")}
                    onChange={(e) =>
                      updateBrandingItem((item) => ({
                        ...item,
                        palette: splitCommaList(e.target.value),
                      }))
                    }
                    placeholder="#1A211C, #5B6E5F, #EAE4D8, #C8A97E"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          )
        })()}

        {/* ④ 영상 링크(YouTube/Vimeo/MP4)·텍스트 편집 */}
        {target.kind === "video" && activeVideoItem && (() => {
          const cutIdx = Math.min(
            target.cutIndex,
            Math.max(0, activeVideoItem.cuts.length - 1),
          )
          const activeCut = activeVideoItem.cuts[cutIdx]

          return (
            <div className="space-y-3 max-w-5xl mx-auto">
              {/* 최상단: 현재 선택된 컷의 영상 링크 & 포스터 & 비율 */}
              {activeCut && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                  <div className="md:col-span-5">
                    <label className={`${LABEL_CLASS} flex items-center gap-1`}>
                      <Link2 className="w-3 h-3" />
                      영상 링크 · YouTube / Vimeo / MP4 ({activeCut.label})
                    </label>
                    <input
                      type="text"
                      value={activeCut.videoUrl || ""}
                      onChange={(e) =>
                        updateVideoItem((item) => ({
                          ...item,
                          cuts: item.cuts.map((c, i) =>
                            i === cutIdx
                              ? { ...c, videoUrl: e.target.value.trim() || undefined }
                              : c,
                          ),
                        }))
                      }
                      placeholder="https://youtu.be/... 또는 /videos/film.mp4"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className={LABEL_CLASS}>포스터 썸네일 URL (선택)</label>
                    <input
                      type="text"
                      value={activeCut.posterUrl || ""}
                      onChange={(e) =>
                        updateVideoItem((item) => ({
                          ...item,
                          cuts: item.cuts.map((c, i) =>
                            i === cutIdx
                              ? { ...c, posterUrl: e.target.value.trim() || undefined }
                              : c,
                          ),
                        }))
                      }
                      placeholder="비우면 유튜브 고화질 자동 적용"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className={LABEL_CLASS}>컷 탭 이름</label>
                    <input
                      type="text"
                      value={activeCut.label}
                      onChange={(e) =>
                        updateVideoItem((item) => ({
                          ...item,
                          cuts: item.cuts.map((c, i) =>
                            i === cutIdx ? { ...c, label: e.target.value } : c,
                          ),
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className={LABEL_CLASS}>화면 비율</label>
                    <select
                      value={activeCut.aspect}
                      onChange={(e) =>
                        updateVideoItem((item) => ({
                          ...item,
                          cuts: item.cuts.map((c, i) =>
                            i === cutIdx
                              ? { ...c, aspect: e.target.value as VideoAspectMode }
                              : c,
                          ),
                        }))
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="16:9">16:9 가로형</option>
                      <option value="9:16">9:16 세로 숏폼</option>
                    </select>
                  </div>
                </div>
              )}

              {/* 텍스트 정보 */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <div className="sm:col-span-2">
                  <label className={`${LABEL_CLASS} flex items-center gap-1`}>
                    <Type className="w-3 h-3" />
                    브랜드명
                  </label>
                  <input
                    type="text"
                    value={activeVideoItem.brand}
                    onChange={(e) =>
                      updateVideoItem((item) => ({ ...item, brand: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className={LABEL_CLASS}>영상 제목</label>
                  <input
                    type="text"
                    value={activeVideoItem.title}
                    onChange={(e) =>
                      updateVideoItem((item) => ({ ...item, title: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className={LABEL_CLASS}>세부 분야</label>
                  <select
                    value={activeVideoItem.category}
                    onChange={(e) =>
                      updateVideoItem((item) => ({
                        ...item,
                        category: e.target.value as VideoCategoryId,
                      }))
                    }
                    className={INPUT_CLASS}
                  >
                    {VIDEO_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-3">
                  <label className={LABEL_CLASS}>해상도 · FPS</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      value={activeVideoItem.resolution}
                      onChange={(e) =>
                        updateVideoItem((item) => ({
                          ...item,
                          resolution: e.target.value,
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                    <input
                      type="text"
                      value={activeVideoItem.fps}
                      onChange={(e) =>
                        updateVideoItem((item) => ({ ...item, fps: e.target.value }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                <div>
                  <label className={LABEL_CLASS}>한 줄 요약</label>
                  <input
                    type="text"
                    value={activeVideoItem.summary}
                    onChange={(e) =>
                      updateVideoItem((item) => ({ ...item, summary: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Direction (연출 의도)</label>
                  <input
                    type="text"
                    value={activeVideoItem.direction}
                    onChange={(e) =>
                      updateVideoItem((item) => ({ ...item, direction: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Production (제작 포인트)</label>
                  <input
                    type="text"
                    value={activeVideoItem.productionNote}
                    onChange={(e) =>
                      updateVideoItem((item) => ({
                        ...item,
                        productionNote: e.target.value,
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                <div>
                  <label className={LABEL_CLASS}>제작 범위 (쉼표로 구분)</label>
                  <input
                    type="text"
                    value={activeVideoItem.deliverables.join(", ")}
                    onChange={(e) =>
                      updateVideoItem((item) => ({
                        ...item,
                        deliverables: splitCommaList(e.target.value),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                {activeCut && (
                  <div>
                    <label className={LABEL_CLASS}>현재 컷 설명 캡션</label>
                    <input
                      type="text"
                      value={activeCut.caption}
                      onChange={(e) =>
                        updateVideoItem((item) => ({
                          ...item,
                          cuts: item.cuts.map((c, i) =>
                            i === cutIdx ? { ...c, caption: e.target.value } : c,
                          ),
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                )}
              </div>
            </div>
          )
        })()}
      </div>
    </div>
  )
}
