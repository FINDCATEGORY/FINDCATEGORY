"use client"

import { useState, useEffect, useMemo, useRef, useCallback } from "react"
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  RotateCcw,
  X,
} from "lucide-react"
import {
  VIDEO_CATEGORIES,
  VIDEO_PORTFOLIO_ITEMS,
  getVideoCategoryMeta,
  type VideoCutVariant,
  type VideoFilterId,
  type VideoPortfolioItem,
} from "@/data/video-portfolio"
import type { InquiryPrefillDraft } from "@/components/studio/types"

export interface VideoPortfolioViewProps {
  items?: VideoPortfolioItem[]
  selectedItemId?: string
  initialCategory?: VideoFilterId
  onCategoryChange?: (category: VideoFilterId) => void
  onActiveStateChange?: (state: { itemId?: string; cutIndex: number }) => void
  onBackHome: () => void
  onOpenFinderInquiry?: (draft?: InquiryPrefillDraft) => void
  fullscreen?: boolean
  onRequestClose?: () => void
}

function formatTimecode(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds))
  const m = Math.floor(safe / 60)
  const s = safe % 60
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
}

interface EmbedInfo {
  provider: "youtube" | "vimeo"
  embedUrl: string
  autoPosterUrl?: string
  fallbackPosterUrl?: string
}

function extractYouTubeId(rawUrl: string): string | null {
  const url = rawUrl.trim()
  const patterns = [
    /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
    /youtube-nocookie\.com\/embed\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
  ]
  for (const regex of patterns) {
    const match = url.match(regex)
    if (match?.[1]) return match[1]
  }
  return null
}

function resolveEmbedInfo(rawUrl?: string): EmbedInfo | null {
  if (!rawUrl) return null
  const url = rawUrl.trim()
  if (!url) return null

  const ytId = extractYouTubeId(url)
  if (ytId) {
    // list 파라미터 등 불필요한 재생목록 UI를 제거하고 화이트 컨트롤·프라이버시 임베드 적용
    return {
      provider: "youtube",
      embedUrl: `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0&color=white&iv_load_policy=3&playsinline=1`,
      autoPosterUrl: `https://i.ytimg.com/vi/${ytId}/maxresdefault.jpg`,
      fallbackPosterUrl: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
    }
  }

  // Vimeo
  if (url.includes("player.vimeo.com/video/")) {
    return {
      provider: "vimeo",
      embedUrl: url.includes("?") ? `${url}&autoplay=1` : `${url}?autoplay=1&title=0&byline=0&portrait=0`,
    }
  }
  const vimeo = url.match(/vimeo\.com\/(\d+)/)
  if (vimeo?.[1]) {
    return {
      provider: "vimeo",
      embedUrl: `https://player.vimeo.com/video/${vimeo[1]}?autoplay=1&title=0&byline=0&portrait=0`,
    }
  }

  return null
}

const PLAYBACK_RATES = [1, 1.25, 1.5, 0.75] as const

function CinemaPlayerStage({
  item,
  cut,
}: {
  item: VideoPortfolioItem
  cut: VideoCutVariant
}) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)

  const embedInfo = useMemo(() => resolveEmbedInfo(cut.videoUrl), [cut.videoUrl])
  const embedUrl = embedInfo?.embedUrl || null
  const isDirectVideo = Boolean(cut.videoUrl && !embedInfo)
  const isVertical = cut.aspect === "9:16"

  const [isEmbedActive, setIsEmbedActive] = useState(false)
  const [posterSrc, setPosterSrc] = useState<string | undefined>(
    cut.posterUrl || embedInfo?.autoPosterUrl,
  )
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(cut.durationSec)
  const [rateIndex, setRateIndex] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const playbackRate = PLAYBACK_RATES[rateIndex]

  // 컷 변경 시 상태 초기화
  useEffect(() => {
    setIsEmbedActive(false)
    setPosterSrc(cut.posterUrl || embedInfo?.autoPosterUrl)
    setIsPlaying(false)
    setCurrentTime(0)
    setDuration(cut.durationSec)
    setRateIndex(0)
    if (videoRef.current) {
      videoRef.current.pause()
      videoRef.current.currentTime = 0
      videoRef.current.playbackRate = 1
    }
  }, [cut.id, cut.durationSec, cut.videoUrl, cut.posterUrl, embedInfo?.autoPosterUrl])

  // 실제 영상 미등록 상태의 인터랙티브 프리뷰 타임라인 시뮬레이션
  useEffect(() => {
    if (isDirectVideo || embedUrl || !isPlaying) return
    let last = performance.now()
    let rafId = 0

    const tick = (now: number) => {
      const dt = ((now - last) / 1000) * playbackRate
      last = now
      setCurrentTime((prev) => {
        const next = prev + dt
        if (next >= duration) {
          return 0 // 자연스럽게 루프
        }
        return next
      })
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [isDirectVideo, embedUrl, isPlaying, duration, playbackRate])

  // 전체화면 상태 동기화
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }
    document.addEventListener("fullscreenchange", onFsChange)
    return () => document.removeEventListener("fullscreenchange", onFsChange)
  }, [])

  const togglePlay = useCallback(() => {
    if (embedUrl) return
    if (isDirectVideo && videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play().catch(() => {})
        setIsPlaying(true)
      } else {
        videoRef.current.pause()
        setIsPlaying(false)
      }
      return
    }
    setIsPlaying((prev) => !prev)
  }, [embedUrl, isDirectVideo])

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev
      if (videoRef.current) {
        videoRef.current.muted = next
      }
      return next
    })
  }, [])

  const handleSeek = (ratio: number) => {
    const clamped = Math.max(0, Math.min(1, ratio))
    const target = clamped * duration
    setCurrentTime(target)
    if (isDirectVideo && videoRef.current) {
      videoRef.current.currentTime = target
    }
  }

  const handleRestart = () => {
    setCurrentTime(0)
    if (isDirectVideo && videoRef.current) {
      videoRef.current.currentTime = 0
      videoRef.current.play().catch(() => {})
    }
    setIsPlaying(true)
  }

  const cyclePlaybackRate = () => {
    const nextIdx = (rateIndex + 1) % PLAYBACK_RATES.length
    setRateIndex(nextIdx)
    if (videoRef.current) {
      videoRef.current.playbackRate = PLAYBACK_RATES[nextIdx]
    }
  }

  const toggleFullscreen = async () => {
    const el = containerRef.current
    if (!el) return
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen()
      } else {
        await document.exitFullscreen()
      }
    } catch {}
  }

  // Spacebar 재생/일시정지 (유튜브 커버 상태에서도 스페이스바로 바로 재생 시작)
  useEffect(() => {
    if (embedUrl && isEmbedActive) return
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "BUTTON" ||
          target.isContentEditable)
      ) {
        return
      }
      if (e.code === "Space") {
        e.preventDefault()
        if (embedUrl) {
          setIsEmbedActive(true)
        } else {
          togglePlay()
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [embedUrl, isEmbedActive, togglePlay])

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0
  const [toneA, toneB] = cut.previewAccent || ["#14171a", "#4b5563"]

  // 1) YouTube / Vimeo 임베드 모드 (재생 전 커스텀 시네마 포스터 커버 → 클릭 시 즉시 깔끔하게 재생)
  if (embedUrl) {
    return (
      <div
        ref={containerRef}
        className="relative w-full h-full bg-[#0a0b0d] flex items-center justify-center overflow-hidden select-none"
      >
        <div
          className={
            isVertical
              ? "relative h-[88%] aspect-[9/16] rounded-[22px] overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.65)] border border-white/15 bg-black"
              : "relative w-full h-full bg-black"
          }
        >
          {isEmbedActive ? (
            <iframe
              src={embedUrl}
              title={`${item.brand} ${cut.label}`}
              className="w-full h-full border-0 animate-in fade-in duration-300"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <button
              type="button"
              onClick={() => setIsEmbedActive(true)}
              className="group/cover relative w-full h-full flex items-center justify-center overflow-hidden cursor-pointer focus:outline-none"
              aria-label={`${item.title} 영상 재생`}
            >
              {/* 고해상도 썸네일 / 포스터 커버 */}
              {posterSrc ? (
                <img
                  src={posterSrc}
                  alt={`${item.brand} ${item.title}`}
                  onError={() => {
                    if (
                      embedInfo?.fallbackPosterUrl &&
                      posterSrc !== embedInfo.fallbackPosterUrl
                    ) {
                      setPosterSrc(embedInfo.fallbackPosterUrl)
                    } else {
                      setPosterSrc(undefined)
                    }
                  }}
                  className="absolute inset-0 w-full h-full object-cover scale-[1.01] group-hover/cover:scale-[1.04] transition-transform duration-700 ease-out"
                />
              ) : (
                <div
                  className="absolute inset-0 w-full h-full"
                  style={{
                    background: `radial-gradient(circle at 40% 35%, ${toneB}44 0%, ${toneA} 60%, #08090b 100%)`,
                  }}
                />
              )}

              {/* 시네마틱 다크 비네팅 */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-black/25 group-hover/cover:via-black/10 transition-colors duration-300 pointer-events-none" />

              {/* 중앙 미니멀 유리 재생 버튼 (유튜브 빨간 버튼 대체) */}
              <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
                <div className="w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-full bg-white/15 group-hover/cover:bg-white/25 group-hover/cover:scale-105 backdrop-blur-xl border border-white/30 flex items-center justify-center shadow-[0_14px_40px_rgba(0,0,0,0.45)] transition-all duration-300">
                  <Play className="w-6 h-6 sm:w-7 sm:h-7 text-white fill-white ml-1" />
                </div>
              </div>

              {/* 하단 미니멀 포맷/재생 안내 */}
              <div className="absolute inset-x-0 bottom-0 px-5 py-4 flex items-center justify-between text-[11px] text-white/75 pointer-events-none">
                <span className="font-mono tracking-wider opacity-80">
                  {item.resolution} · {cut.aspect}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/35 backdrop-blur-md border border-white/15 px-3 py-1 text-[10px] font-medium text-white/90">
                  <Play className="w-2.5 h-2.5 fill-white" />
                  <span>재생하기</span>
                </span>
              </div>
            </button>
          )}
        </div>
      </div>
    )
  }

  // 2) 직접 MP4 영상 또는 인터랙티브 시네마 프리뷰 모드
  return (
    <div
      ref={containerRef}
      className="group relative w-full h-full bg-[#0a0b0d] flex items-center justify-center overflow-hidden select-none"
    >
      {/* 메인 미디어 영역 (16:9 풀스크린 또는 9:16 중앙 세로형 프레임) */}
      <div
        onClick={togglePlay}
        className={`relative flex items-center justify-center overflow-hidden cursor-pointer transition-all duration-300 ${
          isVertical
            ? "h-[86%] aspect-[9/16] rounded-[22px] border border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
            : "w-full h-full"
        }`}
      >
        {isDirectVideo ? (
          <video
            ref={videoRef}
            src={cut.videoUrl}
            poster={cut.posterUrl}
            muted={isMuted}
            loop
            playsInline
            onLoadedMetadata={(e) => {
              const d = e.currentTarget.duration
              if (Number.isFinite(d) && d > 0) setDuration(d)
            }}
            onTimeUpdate={(e) => {
              setCurrentTime(e.currentTarget.currentTime)
            }}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            className="w-full h-full object-cover"
          />
        ) : (
          /* 실제 영상 업로드 전 시네마 플레이어 레이아웃 프리뷰 */
          <div
            className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden"
            style={{
              background: `radial-gradient(circle at ${
                35 + Math.sin(currentTime * 0.7) * 20
              }% ${40 + Math.cos(currentTime * 0.5) * 14}%, ${toneB}44 0%, ${toneA} 55%, #08090b 100%)`,
            }}
          >
            {/* 은은한 시네마 필름 비네팅 & 레터박스 가이드 */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(0,0,0,0.55)_100%)] pointer-events-none" />

            {/* 상단 미세 타임코드/포맷 표시 */}
            <div className="absolute top-5 inset-x-6 flex items-center justify-between text-[10px] font-mono tracking-[0.18em] text-white/40 pointer-events-none">
              <span>
                {item.resolution} · {item.fps}
              </span>
              <span>{cut.aspect}</span>
            </div>

            {/* 중앙 시네마 타이틀 프리뷰 */}
            <div className="relative z-10 text-center px-6 space-y-2.5 pointer-events-none">
              <div className="text-[10px] font-mono uppercase tracking-[0.34em] text-white/50">
                {isPlaying ? "NOW PLAYING PREVIEW" : "FILM PREVIEW"}
              </div>
              <div
                className={`font-semibold tracking-[0.28em] text-white/95 transition-transform duration-700 ${
                  isVertical ? "text-xl sm:text-2xl" : "text-2xl sm:text-4xl"
                } ${isPlaying ? "scale-[1.03]" : "scale-100"}`}
              >
                {item.brand}
              </div>
              <div className="h-px w-10 mx-auto bg-white/25" />
              <div className="text-[11px] text-white/55 tracking-wide">
                {cut.label}
              </div>
            </div>
          </div>
        )}

        {/* 중앙 대형 재생 버튼 (일시정지 상태에서만 노출) */}
        <div
          className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-all duration-300 ${
            isPlaying ? "opacity-0 scale-110" : "opacity-100 scale-100"
          }`}
        >
          <div className="w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-xl border border-white/25 flex items-center justify-center shadow-[0_12px_36px_rgba(0,0,0,0.45)]">
            <Play className="w-6 h-6 sm:w-7 sm:h-7 text-white fill-white ml-1" />
          </div>
        </div>
      </div>

      {/* 하단 미니멀 시네마 컨트롤 HUD */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`absolute inset-x-0 bottom-0 z-20 px-4 sm:px-6 pb-4 pt-10 bg-gradient-to-t from-black/80 via-black/35 to-transparent transition-opacity duration-300 ${
          isPlaying ? "opacity-0 group-hover:opacity-100" : "opacity-100"
        }`}
      >
        <div className="space-y-2.5">
          {/* 시크(타임라인) 바 */}
          <div
            role="slider"
            tabIndex={0}
            aria-label="재생 위치 조절"
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-valuenow={Math.round(currentTime)}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect()
              handleSeek((e.clientX - rect.left) / rect.width)
            }}
            className="group/bar relative h-4 flex items-center cursor-pointer"
          >
            <div className="w-full h-[3px] group-hover/bar:h-[5px] transition-all rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-white transition-[width] duration-75"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-white shadow opacity-0 group-hover/bar:opacity-100 transition-opacity pointer-events-none"
              style={{ left: `${progress}%` }}
            />
          </div>

          {/* 컨트롤 버튼 열 */}
          <div className="flex items-center justify-between gap-3 text-white">
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={togglePlay}
                className="p-1.5 rounded-full hover:bg-white/15 transition-colors cursor-pointer"
                title={isPlaying ? "일시정지 (Space)" : "재생 (Space)"}
                aria-label={isPlaying ? "일시정지" : "재생"}
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4 fill-white" />
                ) : (
                  <Play className="w-4 h-4 fill-white ml-0.5" />
                )}
              </button>

              <button
                type="button"
                onClick={handleRestart}
                className="p-1.5 rounded-full hover:bg-white/15 text-white/75 hover:text-white transition-colors cursor-pointer"
                title="처음부터 재생"
                aria-label="처음부터 재생"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={toggleMute}
                className="p-1.5 rounded-full hover:bg-white/15 text-white/80 hover:text-white transition-colors cursor-pointer"
                title={isMuted ? "음소거 해제" : "음소거"}
                aria-label={isMuted ? "음소거 해제" : "음소거"}
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>

              <span className="text-[11px] font-mono text-white/75 tabular-nums pl-0.5">
                {formatTimecode(currentTime)}{" "}
                <span className="text-white/40">/ {formatTimecode(duration)}</span>
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={cyclePlaybackRate}
                className="rounded-full bg-white/10 hover:bg-white/20 px-2.5 py-1 text-[10px] font-mono text-white/85 transition-colors cursor-pointer"
                title="재생 속도 변경"
              >
                {playbackRate}x
              </button>

              <button
                type="button"
                onClick={toggleFullscreen}
                className="p-1.5 rounded-full hover:bg-white/15 text-white/80 hover:text-white transition-colors cursor-pointer"
                title={isFullscreen ? "전체화면 종료" : "전체화면"}
                aria-label={isFullscreen ? "전체화면 종료" : "전체화면"}
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function VideoPortfolioView({
  items = VIDEO_PORTFOLIO_ITEMS,
  selectedItemId,
  initialCategory = "all",
  onCategoryChange,
  onActiveStateChange,
  onBackHome,
  onOpenFinderInquiry,
  fullscreen = false,
  onRequestClose,
}: VideoPortfolioViewProps) {
  const [activeCategory, setActiveCategory] = useState<VideoFilterId>(initialCategory)
  const [activeIndex, setActiveIndex] = useState(0)
  const [activeCutIndex, setActiveCutIndex] = useState(0)

  useEffect(() => {
    setActiveCategory(initialCategory)
    setActiveIndex(0)
    setActiveCutIndex(0)
  }, [initialCategory])

  const filteredItems = useMemo(() => {
    if (activeCategory === "all") return items
    return items.filter((item) => item.category === activeCategory)
  }, [activeCategory, items])

  const populatedCategories = useMemo(() => {
    const present = new Set(items.map((item) => item.category))
    return VIDEO_CATEGORIES.filter((cat) => present.has(cat.id))
  }, [items])

  const showCategoryTabs = populatedCategories.length > 1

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

  const handleStepProject = useCallback(
    (direction: -1 | 1) => {
      if (filteredItems.length <= 1) return
      setActiveIndex(
        (prev) => (prev + direction + filteredItems.length) % filteredItems.length,
      )
      setActiveCutIndex(0)
    },
    [filteredItems.length],
  )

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
  }, [filteredItems.length, handleStepProject])

  const handleSelectCategory = (category: VideoFilterId) => {
    setActiveCategory(category)
    setActiveIndex(0)
    setActiveCutIndex(0)
    onCategoryChange?.(category)
  }

  const handleInquireCurrent = () => {
    if (currentItem) {
      const catMeta = getVideoCategoryMeta(currentItem.category)
      onOpenFinderInquiry?.({
        projectType: "video",
        selectedPlan: `${catMeta.label} — ${currentItem.brand} 스타일`,
        referenceNote: `참고 영상 포트폴리오: ${currentItem.brand} · ${currentItem.title} (${catMeta.label}, ${currentItem.resolution})`,
      })
      return
    }
    const activeMeta =
      activeCategory === "all" ? null : getVideoCategoryMeta(activeCategory)
    onOpenFinderInquiry?.({
      projectType: "video",
      selectedPlan: activeMeta ? `영상 — ${activeMeta.label}` : "영상 제작 문의",
      referenceNote: activeMeta
        ? `${activeMeta.label} 제작 및 레퍼런스 상담 요청`
        : "브랜드 필름 · 숏폼 · 모션그래픽 제작 문의",
    })
  }

  const pad = (n: number) => String(n).padStart(2, "0")
  const activeEmptyMeta =
    !currentItem && activeCategory !== "all"
      ? getVideoCategoryMeta(activeCategory)
      : null

  return (
    <div className="h-full w-full flex flex-col bg-[#f5f5f7] dark:bg-zinc-950 animate-in fade-in duration-200 overflow-hidden">
      {/* ─── 1. 미니멀 상단 바 (브랜딩 뷰와 완전 통일) ─── */}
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

          {showCategoryTabs ? (
            <div className="hidden lg:flex items-center gap-1 pl-1">
              <button
                type="button"
                onClick={() => handleSelectCategory("all")}
                className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  activeCategory === "all"
                    ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-950"
                    : "text-neutral-500 hover:text-neutral-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                }`}
              >
                전체
              </button>
              {populatedCategories.map((category) => {
                const isSelected = activeCategory === category.id
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => handleSelectCategory(category.id)}
                    className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-950"
                        : "text-neutral-500 hover:text-neutral-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                    }`}
                  >
                    {category.shortLabel}
                  </button>
                )
              })}
            </div>
          ) : (
            <span className="text-xs font-semibold text-neutral-800 dark:text-zinc-200 truncate">
              영상 포트폴리오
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
            <span className="hidden sm:inline">이 스타일로 문의하기</span>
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

      {/* ─── 2. 한 페이지 1개 영상 시네마 플레이어 ─── */}
      <div className="flex-1 relative overflow-hidden">
        {filteredItems.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => handleStepProject(-1)}
              className="group absolute left-2 sm:left-5 top-1/2 -translate-y-1/2 z-20 inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-black/[0.08] dark:border-zinc-700 shadow-lg hover:bg-white dark:hover:bg-zinc-800 text-neutral-800 dark:text-zinc-100 transition-all cursor-pointer"
              title="이전 영상 (←)"
              aria-label="이전 영상"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 transition-transform group-hover:-translate-x-0.5" />
            </button>
            <button
              type="button"
              onClick={() => handleStepProject(1)}
              className="group absolute right-2 sm:right-5 top-1/2 -translate-y-1/2 z-20 inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-black/[0.08] dark:border-zinc-700 shadow-lg hover:bg-white dark:hover:bg-zinc-800 text-neutral-800 dark:text-zinc-100 transition-all cursor-pointer"
              title="다음 영상 (→)"
              aria-label="다음 영상"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 transition-transform group-hover:translate-x-0.5" />
            </button>
          </>
        )}

        <div className="h-full w-full overflow-y-auto">
          {currentItem ? (() => {
            const catMeta = getVideoCategoryMeta(currentItem.category)
            const activeCut = currentItem.cuts[activeCutIndex] || currentItem.cuts[0]

            return (
              <article
                key={currentItem.id}
                className="w-full max-w-4xl mx-auto px-5 sm:px-10 py-8 sm:py-11 space-y-8 animate-in fade-in duration-200"
              >
                {/* 작업물 타이틀 헤더 */}
                <header className="space-y-2.5 text-center">
                  <div className="inline-flex items-center gap-2 text-[11px] font-medium tracking-wide text-neutral-400 dark:text-zinc-500">
                    <span className="font-semibold text-neutral-700 dark:text-zinc-300">
                      {catMeta.label}
                    </span>
                    <span>·</span>
                    <span className="uppercase tracking-[0.14em]">{currentItem.brand}</span>
                    <span>·</span>
                    <span>{currentItem.year}</span>
                  </div>

                  <h1 className="text-2xl sm:text-[32px] font-bold tracking-tight text-neutral-900 dark:text-zinc-50 leading-snug">
                    {currentItem.title}
                  </h1>

                  <p className="text-xs sm:text-sm text-neutral-500 dark:text-zinc-400 max-w-xl mx-auto leading-relaxed">
                    {currentItem.summary}
                  </p>
                </header>

                {/* 대형 16:9 시네마 플레이어 스테이지 */}
                <div className="space-y-4">
                  <div className="relative aspect-[16/9] w-full rounded-[26px] overflow-hidden bg-[#0a0b0d] border border-black/[0.08] dark:border-zinc-800 shadow-[0_14px_44px_rgba(0,0,0,0.12)]">
                    <CinemaPlayerStage item={currentItem} cut={activeCut} />
                  </div>

                  {/* 컷/포맷 전환 탭 + 1줄 캡션 */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {currentItem.cuts.map((cut, idx) => {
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

                {/* 제작 정보 카드 (브랜딩 정보 카드와 동일 레이아웃 문법) */}
                <section className="rounded-[24px] bg-white dark:bg-zinc-900 border border-black/[0.04] dark:border-zinc-800 p-6 sm:p-8 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-zinc-500">
                        Direction
                      </div>
                      <p className="text-xs sm:text-[13px] text-neutral-600 dark:text-zinc-300 leading-relaxed">
                        {currentItem.direction}
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-zinc-500">
                        Production
                      </div>
                      <p className="text-xs sm:text-[13px] text-neutral-600 dark:text-zinc-300 leading-relaxed">
                        {currentItem.productionNote}
                      </p>
                    </div>
                  </div>

                  <div className="h-px bg-black/[0.05] dark:bg-zinc-800" />

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {currentItem.deliverables.map((label) => (
                        <span
                          key={label}
                          className="inline-flex items-center rounded-full bg-[#f5f5f7] dark:bg-zinc-800 px-3 py-1 text-[11px] font-medium text-neutral-700 dark:text-zinc-300"
                        >
                          {label}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 text-[11px] font-mono text-neutral-500 dark:text-zinc-400">
                      <span className="rounded-full border border-black/[0.06] dark:border-zinc-700 px-2.5 py-1">
                        {currentItem.resolution}
                      </span>
                      <span className="rounded-full border border-black/[0.06] dark:border-zinc-700 px-2.5 py-1">
                        {currentItem.fps}
                      </span>
                      <span className="rounded-full border border-black/[0.06] dark:border-zinc-700 px-2.5 py-1">
                        {formatTimecode(activeCut.durationSec)}
                      </span>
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
                      <span>이전 영상</span>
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
                          aria-label={`${idx + 1}번 영상으로 이동`}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleStepProject(1)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-zinc-900 border border-black/[0.08] dark:border-zinc-800 hover:border-neutral-400 dark:hover:border-zinc-600 px-4 py-2 text-xs font-medium text-neutral-700 dark:text-zinc-200 transition-colors cursor-pointer"
                    >
                      <span>다음 영상</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </nav>
                )}
              </article>
            )
          })() : (
            /* 아직 등록 전인 세부 태그 진입 시 깔끔한 안내 */
            <div className="min-h-full flex items-center justify-center px-5 py-12">
              <div className="w-full max-w-md rounded-[26px] bg-white dark:bg-zinc-900 border border-black/[0.05] dark:border-zinc-800 p-8 text-center space-y-5 shadow-[0_4px_24px_rgba(0,0,0,0.04)]">
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                    VIDEO ARCHIVE
                  </div>
                  <h2 className="text-lg font-bold text-neutral-900 dark:text-zinc-50">
                    {activeEmptyMeta?.label || "영상 포트폴리오"}
                  </h2>
                  <p className="text-xs text-neutral-500 dark:text-zinc-400 leading-relaxed">
                    해당 세부 분야의 영상 작업물을 순차적으로 등록하고 있습니다.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleSelectCategory("all")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 text-white px-4 py-2 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <span>대표 영상 보기</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleInquireCurrent}
                    className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.1] dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-neutral-50 px-4 py-2 text-xs font-medium text-neutral-700 dark:text-zinc-200 transition-colors cursor-pointer"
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
