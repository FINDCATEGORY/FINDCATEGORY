"use client"

import { useState, useEffect, useMemo, useRef } from "react"
import dynamic from "next/dynamic"
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Check,
  X,
} from "lucide-react"
import {
  BRANDING_CATEGORIES,
  BRANDING_PORTFOLIO_ITEMS,
  getBrandingCategoryMeta,
  type BrandingFilterId,
  type BrandingGalleryCut,
  type BrandingPortfolioItem,
} from "@/data/branding-portfolio"
import type { InquiryPrefillDraft } from "@/components/studio/types"

const Branding3DStage = dynamic(
  () => import("./branding-3d-stage").then((mod) => mod.Branding3DStage),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-[#eae6dc] dark:bg-zinc-900">
        <span className="text-xs font-medium text-neutral-500">
          3D 스튜디오 불러오는 중...
        </span>
      </div>
    ),
  },
)

export interface BrandingPortfolioViewProps {
  items?: BrandingPortfolioItem[]
  selectedItemId?: string
  initialCategory?: BrandingFilterId
  onCategoryChange?: (category: BrandingFilterId) => void
  onActiveStateChange?: (state: { itemId?: string; cutIndex: number }) => void
  onBackHome: () => void
  onOpenFinderInquiry?: (draft?: InquiryPrefillDraft) => void
  fullscreen?: boolean
  onRequestClose?: () => void
}

/** 2D 보조 컷 뷰 (02 전개도·그리드 / 03 어플리케이션) */
function SecondaryCutVisual({
  item,
  variant,
}: {
  item: BrandingPortfolioItem
  variant: "hero" | "blueprint" | "application"
}) {
  const [c1, c2, c3, c4] = [
    item.palette[0] || "#1A211C",
    item.palette[1] || "#5B6E5F",
    item.palette[2] || "#EAE4D8",
    item.palette[3] || "#C8A97E",
  ]

  if (variant === "blueprint") {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center p-6 sm:p-10 relative overflow-hidden"
        style={{
          backgroundColor: "#faf9f7",
          backgroundImage:
            "linear-gradient(to right, rgba(26,33,28,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(26,33,28,0.045) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      >
        {/* 패키지 2D 전개도(Dieline) 미니멀 다이어그램 */}
        <div className="w-full max-w-2xl flex flex-col items-center gap-4">
          <div className="flex items-center gap-3 text-[10px] font-mono uppercase tracking-[0.16em] text-neutral-400">
            <span>DIELINE · CUT LINE (SOLID)</span>
            <span>·</span>
            <span>CREASE LINE (DASHED)</span>
          </div>

          <div className="grid grid-cols-4 items-stretch w-full max-w-xl">
            {/* 상단 플랩 */}
            <div className="col-start-2 border border-neutral-800/70 border-b-dashed h-10 rounded-t-md bg-white/70 flex items-center justify-center text-[9px] font-mono text-neutral-400">
              TOP FLAP
            </div>

            {/* 4면 본체 전개도 */}
            <div className="col-span-4 grid grid-cols-4 h-44 sm:h-52">
              <div className="border border-neutral-800/70 border-r-dashed bg-white/55 flex flex-col items-center justify-center p-2 text-center">
                <span className="text-[8px] font-mono text-neutral-400">SIDE L</span>
                <span className="text-[8px] font-mono text-neutral-400 mt-1">36 mm</span>
              </div>

              <div
                className="border border-neutral-800/80 border-x-dashed flex flex-col justify-between p-3"
                style={{ backgroundColor: `${c1}10` }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: c4 }}
                  />
                  <span className="text-[8px] font-mono text-neutral-500">50 ML</span>
                </div>
                <div className="space-y-1">
                  <div
                    className="text-xs sm:text-sm font-bold tracking-[0.22em]"
                    style={{ color: c1 }}
                  >
                    {item.brand}
                  </div>
                  <div className="h-px bg-neutral-400/50" />
                  <div className="text-[7px] font-mono text-neutral-500">FRONT · 72 mm</div>
                </div>
              </div>

              <div
                className="border border-neutral-800/70 border-x-dashed flex flex-col items-center justify-center p-2 text-center"
                style={{ backgroundColor: `${c2}18` }}
              >
                <span className="text-[8px] font-mono text-neutral-600">SIDE R</span>
                <span className="text-[8px] font-mono text-neutral-500 mt-1">36 mm</span>
              </div>

              <div className="border border-neutral-800/70 border-l-dashed bg-white/55 flex flex-col justify-between p-3">
                <span className="text-[8px] font-mono text-neutral-400">BACK · 72 mm</span>
                <div className="space-y-1">
                  <div className="h-1 w-3/4 bg-neutral-300 rounded" />
                  <div className="h-1 w-full bg-neutral-200 rounded" />
                  <div className="h-1 w-2/3 bg-neutral-200 rounded" />
                </div>
                <div className="h-5 w-12 border border-neutral-300/80 bg-white/80" />
              </div>
            </div>

            {/* 하단 플랩 */}
            <div className="col-start-2 border border-neutral-800/70 border-t-dashed h-9 rounded-b-md bg-white/70 flex items-center justify-center text-[9px] font-mono text-neutral-400">
              BOTTOM · 116 mm H
            </div>
          </div>
        </div>
      </div>
    )
  }

  // 브랜드 어플리케이션 컷
  return (
    <div
      className="w-full h-full flex items-center justify-center p-8 sm:p-12 relative overflow-hidden"
      style={{
        background: `radial-gradient(circle at 50% 25%, #ffffff 0%, ${c3} 85%)`,
      }}
    >
      <div className="w-full max-w-lg grid grid-cols-3 gap-4 items-end">
        <div
          className="col-span-1 rounded-2xl p-4 shadow-lg aspect-[3/4] flex flex-col justify-between"
          style={{ backgroundColor: c1, color: c3 }}
        >
          <span className="text-[9px] font-mono uppercase opacity-60">BAG</span>
          <div>
            <div className="text-sm font-bold tracking-[0.18em]">{item.brand}</div>
            <div className="h-0.5 w-7 mt-2 rounded-full" style={{ backgroundColor: c4 }} />
          </div>
        </div>

        <div className="col-span-2 space-y-3">
          <div className="rounded-2xl bg-white p-5 shadow-md border border-black/[0.04] flex items-center justify-between">
            <div>
              <div className="text-[10px] font-mono text-neutral-400 uppercase">
                BRAND SYSTEM
              </div>
              <div className="text-sm font-bold text-neutral-900 mt-0.5">
                {item.brand} Identity Kit
              </div>
            </div>
            <div className="flex -space-x-1.5">
              {item.palette.slice(0, 4).map((hex) => (
                <span
                  key={hex}
                  className="w-5 h-5 rounded-full border-2 border-white shadow-2xs"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>

          <div
            className="rounded-2xl p-5 shadow-md flex items-center justify-between"
            style={{ backgroundColor: c2, color: "#ffffff" }}
          >
            <div className="space-y-0.5">
              <div className="text-[10px] font-mono uppercase opacity-80">TOUCHPOINTS</div>
              <div className="text-xs sm:text-sm font-semibold">
                {item.deliverables.slice(0, 2).join(" · ")}
              </div>
            </div>
            <span className="text-xs font-mono opacity-80">{item.year}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function ShowcaseStage({
  item,
  cut,
}: {
  item: BrandingPortfolioItem
  cut?: BrandingGalleryCut
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const resolvedVideo = cut?.videoUrl
  const resolvedImage = cut?.imageUrl || (!cut?.is3D && !cut ? item.mockupImage : undefined)

  // 1순위: 실시간 360° 3D 스튜디오 뷰어
  if (cut?.is3D && item.model3d) {
    return <Branding3DStage item={item} />
  }

  // 2순위: 실제 MP4 영상
  if (resolvedVideo) {
    return (
      <div className="w-full h-full bg-[#f5f5f7] dark:bg-zinc-900 overflow-hidden">
        <video
          ref={videoRef}
          src={resolvedVideo}
          poster={resolvedImage}
          muted
          loop
          playsInline
          autoPlay
          className="w-full h-full object-cover"
        />
      </div>
    )
  }

  // 3순위: 실제 이미지
  if (resolvedImage) {
    return (
      <div className="w-full h-full bg-[#f5f5f7] dark:bg-zinc-900 overflow-hidden">
        <img
          src={resolvedImage}
          alt={`${item.brand} ${item.title}`}
          className="w-full h-full object-cover"
        />
      </div>
    )
  }

  // 4순위: 2D 전개도 / 어플리케이션 보조 뷰
  return <SecondaryCutVisual item={item} variant={cut?.previewVariant || "blueprint"} />
}

export function BrandingPortfolioView({
  items = BRANDING_PORTFOLIO_ITEMS,
  selectedItemId,
  initialCategory = "all",
  onCategoryChange,
  onActiveStateChange,
  onBackHome,
  onOpenFinderInquiry,
  fullscreen = false,
  onRequestClose,
}: BrandingPortfolioViewProps) {
  const [activeCategory, setActiveCategory] = useState<BrandingFilterId>(initialCategory)
  const [activeIndex, setActiveIndex] = useState(0)
  const [activeCutIndex, setActiveCutIndex] = useState(0)
  const [copiedHex, setCopiedHex] = useState<string | null>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setActiveCategory(initialCategory)
    setActiveIndex(0)
    setActiveCutIndex(0)
  }, [initialCategory])

  // 하위 카테고리 필터 없이 전체 Brand Identity 작업물을 바로 노출
  const filteredItems = useMemo(() => items, [items])
  const showCategoryTabs = false

  useEffect(() => {
    if (!selectedItemId) return
    const idx = filteredItems.findIndex((item) => item.id === selectedItemId)
    if (idx >= 0) {
      setActiveIndex(idx)
      setActiveCutIndex(0)
    }
  }, [selectedItemId, filteredItems])

  const safeIndex =
    filteredItems.length > 0 ? Math.min(activeIndex, filteredItems.length - 1) : 0
  const currentItem = filteredItems[safeIndex] || null

  useEffect(() => {
    onActiveStateChange?.({ itemId: currentItem?.id, cutIndex: activeCutIndex })
  }, [currentItem?.id, activeCutIndex, onActiveStateChange])

  const handleStepProject = (direction: -1 | 1) => {
    if (filteredItems.length <= 1) return
    setActiveIndex((prev) => (prev + direction + filteredItems.length) % filteredItems.length)
    setActiveCutIndex(0)
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" })
  }

  // 좌우 화살표 키로 작업물 전환 (2개 이상일 때)
  useEffect(() => {
    if (filteredItems.length <= 1) return
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault()
        handleStepProject(-1)
      } else if (e.key === "ArrowRight") {
        e.preventDefault()
        handleStepProject(1)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [filteredItems.length])

  const handleSelectCategory = (category: BrandingFilterId) => {
    setActiveCategory(category)
    setActiveIndex(0)
    setActiveCutIndex(0)
    onCategoryChange?.(category)
  }

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex)
      setCopiedHex(hex)
      window.setTimeout(() => setCopiedHex((prev) => (prev === hex ? null : prev)), 1300)
    } catch {}
  }

  const handleInquireCurrent = () => {
    if (currentItem) {
      const catMeta = getBrandingCategoryMeta(currentItem.category)
      onOpenFinderInquiry?.({
        projectType: "design",
        selectedPlan: `${catMeta.label} — ${currentItem.brand} 스타일`,
        referenceNote: `참고 브랜딩 포트폴리오: ${currentItem.brand} · ${currentItem.title} (${catMeta.label}, ${currentItem.duration})`,
      })
      return
    }
    const activeMeta =
      activeCategory === "all" ? null : getBrandingCategoryMeta(activeCategory)
    onOpenFinderInquiry?.({
      projectType: "design",
      selectedPlan: activeMeta ? `브랜딩 — ${activeMeta.label}` : "브랜딩 문의",
      referenceNote: activeMeta
        ? `${activeMeta.label} 제작 및 레퍼런스 상담 요청`
        : "브랜딩 포트폴리오 상담 요청",
    })
  }

  const pad = (n: number) => String(n).padStart(2, "0")
  const activeEmptyMeta =
    !currentItem && activeCategory !== "all"
      ? getBrandingCategoryMeta(activeCategory)
      : null

  return (
    <div className="h-full w-full flex flex-col bg-[#f5f5f7] dark:bg-zinc-950 animate-in fade-in duration-200 overflow-hidden">
      {/* ─── 1. 미니멀 상단 바 ─── */}
      <div className="shrink-0 z-20 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl border-b border-black/[0.06] dark:border-zinc-800 px-3 sm:px-5 py-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1 rounded-lg border border-black/[0.08] dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-neutral-100 dark:hover:bg-zinc-700 px-2.5 py-1 text-[11px] font-medium text-neutral-700 dark:text-zinc-200 transition-colors cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">분야 선택</span>
          </button>

          {showCategoryTabs ? null : (
            <span className="text-xs font-semibold tracking-wide text-neutral-800 dark:text-zinc-200 truncate">
              {currentItem?.categoryLabel || "BRAND IDENTITY"}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {filteredItems.length > 1 && (
            <span className="text-[11px] font-mono text-neutral-400 dark:text-zinc-500 tabular-nums">
              {pad(safeIndex + 1)} / {pad(filteredItems.length)}
            </span>
          )}

          <button
            type="button"
            onClick={handleInquireCurrent}
            className="inline-flex items-center gap-1 rounded-lg bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-neutral-950 px-3 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer"
          >
            <span className="hidden sm:inline">
              {currentItem ? "이 스타일로 문의하기" : "문의하기"}
            </span>
            <span className="sm:hidden">문의하기</span>
            <ArrowRight className="w-3 h-3" />
          </button>

          {fullscreen && onRequestClose && (
            <button
              type="button"
              onClick={onRequestClose}
              className="md:hidden inline-flex items-center justify-center rounded-lg border border-black/[0.08] dark:border-zinc-700 bg-white dark:bg-zinc-800 p-1.5 text-neutral-600 dark:text-zinc-300 cursor-pointer"
              aria-label="닫기"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* ─── 2. 한 페이지 1개 대표 작업물 쇼케이스 ─── */}
      <div className="flex-1 relative overflow-hidden">
        {filteredItems.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => handleStepProject(-1)}
              className="group absolute left-2 sm:left-5 top-1/2 -translate-y-1/2 z-20 inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-black/[0.08] dark:border-zinc-700 shadow-lg hover:bg-white dark:hover:bg-zinc-800 text-neutral-800 dark:text-zinc-100 transition-all cursor-pointer"
              title="이전 작업물 (←)"
              aria-label="이전 작업물"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 transition-transform group-hover:-translate-x-0.5" />
            </button>
            <button
              type="button"
              onClick={() => handleStepProject(1)}
              className="group absolute right-2 sm:right-5 top-1/2 -translate-y-1/2 z-20 inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-black/[0.08] dark:border-zinc-700 shadow-lg hover:bg-white dark:hover:bg-zinc-800 text-neutral-800 dark:text-zinc-100 transition-all cursor-pointer"
              title="다음 작업물 (→)"
              aria-label="다음 작업물"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 transition-transform group-hover:translate-x-0.5" />
            </button>
          </>
        )}

        <div ref={scrollContainerRef} className="h-full w-full overflow-y-auto">
          {currentItem ? (() => {
            const catMeta = getBrandingCategoryMeta(currentItem.category)
            const displayCategoryLabel = currentItem.categoryLabel || catMeta.label
            const activeCut = currentItem.gallery[activeCutIndex] || currentItem.gallery[0]
            const isEditorialGallery =
              !currentItem.model3d &&
              currentItem.gallery.length > 0 &&
              currentItem.gallery.every((cut) => Boolean(cut.imageUrl))

            return (
              <article
                key={currentItem.id}
                className="w-full max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-11 space-y-8 animate-in fade-in duration-200"
              >
                {/* 작업물 타이틀 헤더 */}
                <header className="space-y-2.5 text-center">
                  <div className="inline-flex items-center gap-2 text-[11px] font-medium tracking-wide text-neutral-400 dark:text-zinc-500">
                    <span className="font-semibold uppercase tracking-[0.14em] text-neutral-700 dark:text-zinc-300">
                      {displayCategoryLabel}
                    </span>
                    <span>·</span>
                    <span className="uppercase tracking-[0.14em]">{currentItem.brand}</span>
                    <span>·</span>
                    <span>{currentItem.year}</span>
                  </div>

                  <h1 className="text-2xl sm:text-[32px] font-bold tracking-tight text-neutral-900 dark:text-zinc-50 leading-snug">
                    {currentItem.title}
                  </h1>

                  <p className="text-xs sm:text-sm text-neutral-500 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed">
                    {currentItem.summary}
                  </p>
                </header>

                {isEditorialGallery ? (
                  /* Behance 풀-에디토리얼 세로 쇼케이스 (잘림 없이 원본 비율 그대로 감상) */
                  <div className="rounded-[24px] overflow-hidden bg-[#111111] border border-black/[0.06] dark:border-zinc-800 shadow-[0_12px_48px_rgba(0,0,0,0.08)]">
                    {currentItem.gallery.map((cut, idx) => (
                      <figure key={cut.id} className="w-full">
                        <img
                          src={cut.imageUrl}
                          alt={`${currentItem.brand} — ${cut.label}`}
                          loading={idx < 2 ? "eager" : "lazy"}
                          className="w-full h-auto block select-none"
                        />
                      </figure>
                    ))}
                  </div>
                ) : (
                  /* 대형 16:10 3D / 비주얼 스테이지 */
                  <div className="space-y-4">
                    <div className="relative aspect-[16/10] w-full rounded-[26px] overflow-hidden bg-white dark:bg-zinc-900 border border-black/[0.05] dark:border-zinc-800 shadow-[0_8px_36px_rgba(0,0,0,0.05)]">
                      <ShowcaseStage item={currentItem} cut={activeCut} />
                    </div>

                    {/* 컷 전환 탭 + 1줄 캡션 */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {currentItem.gallery.map((cut, idx) => {
                          const isActive = idx === activeCutIndex
                          return (
                            <button
                              key={cut.id}
                              type="button"
                              onClick={() => setActiveCutIndex(idx)}
                              className={`rounded-full px-3 py-1 text-[11px] font-medium transition-all cursor-pointer ${
                                isActive
                                  ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-950"
                                  : "bg-white dark:bg-zinc-900 text-neutral-500 dark:text-zinc-400 border border-black/[0.06] dark:border-zinc-800 hover:text-neutral-900 dark:hover:text-zinc-200"
                              }`}
                            >
                              {cut.label}
                            </button>
                          )
                        })}
                      </div>

                      {activeCut && (
                        <p className="text-[11px] text-neutral-400 dark:text-zinc-500">
                          {activeCut.caption}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* 프로젝트 정보 카드 */}
                <section className="rounded-[24px] bg-white dark:bg-zinc-900 border border-black/[0.04] dark:border-zinc-800 p-6 sm:p-8 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-zinc-500">
                        Challenge
                      </div>
                      <p className="text-xs sm:text-[13px] text-neutral-600 dark:text-zinc-300 leading-relaxed">
                        {currentItem.challenge}
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-zinc-500">
                        Solution
                      </div>
                      <p className="text-xs sm:text-[13px] text-neutral-600 dark:text-zinc-300 leading-relaxed">
                        {currentItem.solution}
                      </p>
                    </div>
                  </div>

                  <div className="h-px bg-black/[0.05] dark:bg-zinc-800" />

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {currentItem.deliverables.map((itemLabel) => (
                        <span
                          key={itemLabel}
                          className="inline-flex items-center rounded-full bg-[#f5f5f7] dark:bg-zinc-800 px-3 py-1 text-[11px] font-medium text-neutral-700 dark:text-zinc-300"
                        >
                          {itemLabel}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {currentItem.palette.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => handleCopyHex(hex)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.06] dark:border-zinc-700 bg-white dark:bg-zinc-800/80 hover:border-neutral-400 px-2 py-1 text-[10px] font-mono text-neutral-500 dark:text-zinc-300 transition-colors cursor-pointer"
                          title="클릭하여 색상 코드 복사"
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/10"
                            style={{ backgroundColor: hex }}
                          />
                          <span className="hidden sm:inline">
                            {copiedHex === hex ? "복사됨" : hex}
                          </span>
                          {copiedHex === hex && (
                            <Check className="w-2.5 h-2.5 text-emerald-500" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </section>

                {/* 하단 이전/다음 네비게이션 (작업물 2개 이상 등록 시 자동 노출) */}
                {filteredItems.length > 1 && (
                  <nav className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => handleStepProject(-1)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-zinc-900 border border-black/[0.08] dark:border-zinc-800 hover:border-neutral-400 dark:hover:border-zinc-600 px-4 py-2 text-xs font-medium text-neutral-700 dark:text-zinc-200 transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>이전 작업물</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      {filteredItems.map((item, idx) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setActiveIndex(idx)
                            setActiveCutIndex(0)
                          }}
                          className={`h-1.5 rounded-full transition-all cursor-pointer ${
                            idx === safeIndex
                              ? "w-6 bg-neutral-900 dark:bg-white"
                              : "w-1.5 bg-neutral-300 dark:bg-zinc-700 hover:bg-neutral-400"
                          }`}
                          title={`${item.brand} — ${item.title}`}
                          aria-label={`${idx + 1}번 작업물로 이동`}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleStepProject(1)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-zinc-900 border border-black/[0.08] dark:border-zinc-800 hover:border-neutral-400 dark:hover:border-zinc-600 px-4 py-2 text-xs font-medium text-neutral-700 dark:text-zinc-200 transition-colors cursor-pointer"
                    >
                      <span>다음 작업물</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </nav>
                )}
              </article>
            )
          })() : (
            /* 등록된 브랜딩 포트폴리오가 없을 때 깔끔한 안내 화면 */
            <div className="min-h-full flex items-center justify-center px-5 py-12">
              <div className="w-full max-w-md rounded-[26px] bg-white dark:bg-zinc-900 border border-black/[0.05] dark:border-zinc-800 p-8 text-center space-y-5 shadow-[0_4px_24px_rgba(0,0,0,0.04)]">
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                    BRANDING ARCHIVE
                  </div>
                  <h2 className="text-lg font-bold text-neutral-900 dark:text-zinc-50">
                    {activeEmptyMeta?.label || "브랜딩 포트폴리오"}
                  </h2>
                  <p className="text-xs text-neutral-500 dark:text-zinc-400 leading-relaxed">
                    {items.length > 0
                      ? "해당 세부 분야의 작업물을 순차적으로 등록하고 있습니다."
                      : "브랜딩 포트폴리오 작업물을 준비 중입니다. 원하시는 방향이나 레퍼런스는 바로 문의해 주세요."}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  {items.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => handleSelectCategory("all")}
                      className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 text-white px-4 py-2 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <span>전체 작업물 보기</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onBackHome}
                      className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.1] dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-neutral-50 dark:hover:bg-zinc-700 px-4 py-2 text-xs font-medium text-neutral-700 dark:text-zinc-200 transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>분야 다시 선택</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleInquireCurrent}
                    className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 text-white px-4 py-2 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <span>레퍼런스 문의</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
