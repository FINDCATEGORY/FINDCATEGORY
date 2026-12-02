"use client"

import type React from "react"
import { useState, useEffect, useRef, useMemo } from "react"
import { Search, X, SlidersHorizontal, Volume2 } from "lucide-react"
import { PORTFOLIO_PROJECTS, getCategoryMeta } from "@/data/portfolio"
import type { AppType } from "./macos-desktop"
import {
  FinderIcon,
  SafariIcon,
  MessagesIcon,
  NotesIcon,
  TerminalIcon,
  SettingsIcon,
  LaunchpadIcon,
} from "./app-icons"

interface SpotlightProps {
  onClose: () => void
  onOpenApp: (
    app: AppType,
    title: string,
    options?: {
      settingsCategory?: string
      finderFolderId?: string
      videoUrl?: string
      initialUrl?: string
    }
  ) => void
  onLaunchpadClick?: () => void
  onControlCenterClick?: () => void
}

const ControlCenterIconWrapper = () => (
  <div className="w-full h-full rounded-[22%] bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center text-white shadow-xs">
    <SlidersHorizontal className="w-4 h-4" />
  </div>
)

const SoundIconWrapper = () => (
  <div className="w-full h-full rounded-[22%] bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center text-white shadow-xs">
    <Volume2 className="w-4 h-4" />
  </div>
)

export function Spotlight({
  onClose,
  onOpenApp,
  onLaunchpadClick,
  onControlCenterClick,
}: SpotlightProps) {
  const [query, setQuery] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose()
      }
    }
    window.addEventListener("keydown", handleGlobalKey)
    return () => window.removeEventListener("keydown", handleGlobalKey)
  }, [onClose])

  const allItems = useMemo(
    () => [
      {
        id: "studio-contact",
        label: "Finder · 제작 문의",
        subLabel: "홈페이지 제작 · 디자인 · 영상 · 아트드로잉 설문형 서비스 의뢰",
        keywords: [
          "finder",
          "파인더",
          "제작 문의",
          "서비스 의뢰",
          "문의",
          "상담",
          "의뢰",
          "견적",
          "설문",
          "홈페이지 제작",
          "디자인",
          "영상",
          "아트드로잉",
          "contact",
          "신청",
        ],
        type: "서비스 의뢰",
        icon: FinderIcon,
        action: () => onOpenApp("finder", "Finder · 제작 문의"),
      },
      {
        id: "safari",
        label: "Safari · 포트폴리오",
        subLabel: "FINDCATEGORY 포트폴리오 및 웹 브라우저",
        keywords: ["safari", "사파리", "포트폴리오", "작업물", "레퍼런스", "사례", "인터넷", "웹", "web", "portfolio"],
        type: "애플리케이션",
        icon: SafariIcon,
        action: () => onOpenApp("safari", "Safari", { initialUrl: "https://findcategory.com/portfolio" }),
      },
      {
        id: "studio-faq",
        label: "자주 묻는 질문 (FAQ)",
        subLabel: "Settings - 제작 기간, 결제, 소유권, 유지보수 Q&A",
        keywords: ["faq", "질문", "자주묻는질문", "소유권", "유지보수", "결제", "settings"],
        type: "웹 제작 스튜디오",
        icon: SettingsIcon,
        action: () => onOpenApp("settings", "Settings", { settingsCategory: "자주 묻는 질문" }),
      },
      ...PORTFOLIO_PROJECTS.map((project) => {
        const cat = getCategoryMeta(project.category)
        return {
          id: `portfolio-${project.id}`,
          label: project.title,
          subLabel: `${project.client} · ${cat.label} (${project.duration})`,
          keywords: [
            project.client,
            project.slug,
            cat.label,
            ...project.techStack,
            "포트폴리오",
            "케이스스터디",
          ],
          type: "포트폴리오 사례",
          icon: SafariIcon,
          action: () =>
            onOpenApp("safari", "Safari", {
              initialUrl: `https://findcategory.com/portfolio/${project.slug}`,
            }),
        }
      }),
      {
        id: "messages",
        label: "Messages",
        subLabel: "클라이언트 전용 1:1 제작 상담",
        keywords: ["messages", "메시지", "1:1", "상담", "채팅", "chat", "대화", "문의"],
        type: "애플리케이션",
        icon: MessagesIcon,
        action: () => onOpenApp("messages", "Messages"),
      },
      {
        id: "notes",
        label: "Notes",
        subLabel: "시스템 소식 및 메모",
        keywords: ["notes", "노트", "소식", "공지", "공지사항", "메모", "notice"],
        type: "애플리케이션",
        icon: NotesIcon,
        action: () => onOpenApp("notes", "Notes"),
      },
      {
        id: "terminal",
        label: "Terminal",
        subLabel: "액세스 코드 기반 파일 다운로드 터미널",
        keywords: ["terminal", "터미널", "콘솔", "다운로드", "파일", "코드", "download", "cmd"],
        type: "애플리케이션",
        icon: TerminalIcon,
        action: () => onOpenApp("terminal", "Terminal"),
      },
      {
        id: "settings",
        label: "Settings",
        subLabel: "자주 묻는 질문 (FAQ) 및 화면 · 사운드 설정",
        keywords: ["settings", "설정", "환경설정", "시스템설정", "faq", "자주묻는질문", "화면"],
        type: "애플리케이션",
        icon: SettingsIcon,
        action: () => onOpenApp("settings", "Settings"),
      },
      {
        id: "launchpad",
        label: "Launchpad",
        subLabel: "모든 앱 모아보기",
        keywords: ["launchpad", "런처", "런치패드", "모아보기", "앱목록", "모든앱"],
        type: "시스템 유틸리티",
        icon: LaunchpadIcon,
        action: () => onLaunchpadClick?.(),
      },
      {
        id: "control-center",
        label: "제어 센터 (Control Center)",
        subLabel: "볼륨, 밝기, 다크 모드 빠른 제어",
        keywords: ["control", "제어센터", "제어", "볼륨", "밝기", "다크모드", "컨트롤"],
        type: "시스템 제어",
        icon: ControlCenterIconWrapper,
        action: () => onControlCenterClick?.(),
      },
      {
        id: "sound",
        label: "사운드 시스템",
        subLabel: "배경음악 재생 및 음량 조절",
        keywords: ["sound", "음악", "볼륨", "사운드", "소리", "오디오", "music"],
        type: "시스템 제어",
        icon: SoundIconWrapper,
        action: () => onControlCenterClick?.(),
      },
    ],
    [onOpenApp, onLaunchpadClick, onControlCenterClick],
  )

  const filteredResults = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return allItems
    return allItems.filter((item) => {
      const matchLabel = item.label.toLowerCase().includes(q)
      const matchSub = item.subLabel?.toLowerCase().includes(q)
      const matchType = item.type.toLowerCase().includes(q)
      const matchKeyword = item.keywords.some((k) => k.toLowerCase().includes(q))
      return matchLabel || matchSub || matchType || matchKeyword
    })
  }, [query, allItems])

  useEffect(() => {
    setSelectedIndex(0)
  }, [query])

  useEffect(() => {
    itemRefs.current[selectedIndex]?.scrollIntoView({ block: "nearest" })
  }, [selectedIndex])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      if (filteredResults.length > 0) {
        setSelectedIndex((prev) => (prev + 1) % filteredResults.length)
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      if (filteredResults.length > 0) {
        setSelectedIndex((prev) => (prev - 1 + filteredResults.length) % filteredResults.length)
      }
    } else if (e.key === "Enter") {
      e.preventDefault()
      if (filteredResults[selectedIndex]) {
        filteredResults[selectedIndex].action()
        onClose()
      }
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-sm z-[100] flex items-start justify-center pt-20 md:pt-32 px-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[580px] bg-white/95 dark:bg-zinc-900/95 macos-blur rounded-2xl shadow-2xl overflow-hidden border border-black/10 dark:border-white/10 text-slate-900 dark:text-zinc-100 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search input header */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-black/10 dark:border-white/10">
          <Search className="w-5 h-5 text-slate-400 dark:text-zinc-500 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Spotlight 검색 (앱, 기능, 키워드...)"
            className="flex-1 bg-transparent outline-none text-base md:text-lg text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 font-normal"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("")
                inputRef.current?.focus()
              }}
              className="p-1 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              title="검색어 지우기"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Results section header */}
        <div className="px-4 py-1.5 text-[11px] font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider bg-black/[0.02] dark:bg-white/[0.02] border-b border-black/5 dark:border-white/5 flex items-center justify-between">
          <span>{query ? `검색 결과 (${filteredResults.length})` : "추천 앱 및 빠른 실행"}</span>
          <span className="text-[10px] lowercase text-slate-400 dark:text-zinc-500">
            {filteredResults.length}개 항목
          </span>
        </div>

        {/* Results list */}
        <div className="max-h-[380px] overflow-y-auto divide-y divide-black/5 dark:divide-white/5">
          {filteredResults.length > 0 ? (
            filteredResults.map((result, index) => {
              const IconComponent = result.icon
              const isSelected = index === selectedIndex
              return (
                <button
                  key={result.id}
                  ref={(el) => {
                    itemRefs.current[index] = el
                  }}
                  type="button"
                  className={`w-full flex items-center gap-3.5 px-4 py-2.5 transition-colors cursor-pointer select-none text-left ${isSelected
                      ? "bg-blue-500 text-white"
                      : "hover:bg-black/5 dark:hover:bg-white/10 text-slate-900 dark:text-zinc-100"
                    }`}
                  onMouseEnter={() => setSelectedIndex(index)}
                  onClick={() => {
                    result.action()
                    onClose()
                  }}
                >
                  <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0 flex items-center justify-center shadow-xs">
                    <IconComponent />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">{result.label}</div>
                    {result.subLabel && (
                      <div
                        className={`text-xs truncate ${isSelected ? "text-white/80" : "text-slate-500 dark:text-zinc-400"
                          }`}
                      >
                        {result.subLabel}
                      </div>
                    )}
                  </div>
                  <div
                    className={`text-[11px] shrink-0 font-normal ${isSelected ? "text-white/70" : "text-slate-400 dark:text-zinc-500"
                      }`}
                  >
                    {result.type}
                  </div>
                </button>
              )
            })
          ) : (
            <div className="py-12 text-center text-slate-400 dark:text-zinc-500 text-sm">
              &ldquo;{query}&rdquo;에 대한 검색 결과가 없습니다.
            </div>
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2 bg-black/[0.03] dark:bg-white/[0.03] border-t border-black/5 dark:border-white/5 flex items-center justify-between text-[11px] text-slate-400 dark:text-zinc-500">
          <div className="flex items-center gap-2">
            <span>이동: ↑ ↓</span>
            <span>·</span>
            <span>실행: Enter</span>
            <span>·</span>
            <span>닫기: Esc</span>
          </div>
          <span className="font-medium text-[10px]">FINDCATEGORY Spotlight</span>
        </div>
      </div>
    </div>
  )
}
