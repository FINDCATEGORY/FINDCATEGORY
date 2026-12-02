"use client"

import { useEffect, useState } from "react"
import {
  HelpCircle,
  Monitor,
  Search,
  X,
  Sun,
  Moon,
  Laptop,
  Volume2,
  Volume1,
  VolumeX,
} from "lucide-react"
import {
  useSystemControls,
  playVolumePreviewTone,
  type AppearanceMode,
} from "@/lib/system-controls"
import { StudioFaqView } from "@/components/studio/studio-faq-view"
import type { InquiryPrefillDraft } from "@/components/studio/types"

export interface SettingsProps {
  initialCategory?: string
  navigationRequestId?: number
  onClose?: () => void
  onStartInquiry?: (draft?: InquiryPrefillDraft) => void
}

type SettingsTabId = "faq" | "display"

const SETTINGS_TABS: Array<{
  id: SettingsTabId
  label: string
  description: string
  icon: typeof HelpCircle
  iconColor: string
}> = [
  {
    id: "faq",
    label: "자주 묻는 질문",
    description: "제작 진행 · 비용 · 유지보수 FAQ",
    icon: HelpCircle,
    iconColor: "text-blue-500",
  },
  {
    id: "display",
    label: "화면 · 사운드",
    description: "다크 모드 · 밝기 · 볼륨 설정",
    icon: Monitor,
    iconColor: "text-violet-500",
  },
]

function resolveTab(initialCategory?: string): SettingsTabId {
  const key = (initialCategory || "").trim().toLowerCase()
  if (key === "display" || key === "화면" || key === "화면 · 사운드" || key === "디스플레이") {
    return "display"
  }
  return "faq"
}

export function Settings({
  initialCategory,
  navigationRequestId,
  onStartInquiry,
}: SettingsProps = {}) {
  const [activeTab, setActiveTab] = useState<SettingsTabId>(() => resolveTab(initialCategory))
  const [faqSearchQuery, setFaqSearchQuery] = useState("")
  const { controls, setSystemControls } = useSystemControls()

  useEffect(() => {
    if (initialCategory) {
      setActiveTab(resolveTab(initialCategory))
    }
  }, [initialCategory, navigationRequestId])

  const VolumeIcon =
    controls.isMuted || controls.volume === 0
      ? VolumeX
      : controls.volume < 50
        ? Volume1
        : Volume2

  const appearanceOptions: Array<{
    mode: AppearanceMode
    label: string
    icon: typeof Sun
  }> = [
    { mode: "light", label: "라이트", icon: Sun },
    { mode: "dark", label: "다크", icon: Moon },
    { mode: "auto", label: "자동", icon: Laptop },
  ]

  return (
    <div className="w-full h-full flex flex-col landscape:flex-row md:flex-row bg-slate-50 dark:bg-zinc-950 font-sans select-none overflow-hidden text-slate-800 dark:text-zinc-100">
      {/* ─── Left Sidebar (PC & 모바일 가로) ─── */}
      <aside className="hidden landscape:flex md:flex w-56 bg-slate-100/90 dark:bg-zinc-900/90 backdrop-blur-md border-r border-slate-200 dark:border-zinc-800 flex-col justify-between p-3 shrink-0">
        <div className="space-y-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 px-2.5 pt-1">
            Settings
          </div>

          <nav className="flex flex-col space-y-1" aria-label="설정 메뉴">
            {SETTINGS_TABS.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer w-full ${
                    isActive
                      ? "bg-blue-600 text-white shadow-xs font-semibold"
                      : "text-slate-700 dark:text-zinc-200 hover:bg-slate-200/60 dark:hover:bg-zinc-800"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : tab.iconColor}`}
                  />
                  <div className="min-w-0">
                    <div className="text-[13px] truncate">{tab.label}</div>
                    <div
                      className={`text-[10px] truncate ${
                        isActive ? "text-blue-100" : "text-slate-400 dark:text-zinc-500"
                      }`}
                    >
                      {tab.description}
                    </div>
                  </div>
                </button>
              )
            })}
          </nav>
        </div>

        <div className="border-t border-slate-200 dark:border-zinc-800 pt-2.5 px-2 text-[11px] text-slate-400 dark:text-zinc-500">
          FINDCATEGORY Studio
        </div>
      </aside>

      {/* ─── Mobile Top Tabs ─── */}
      <div className="flex landscape:hidden md:hidden items-center gap-1.5 px-3 py-2 border-b border-slate-200 dark:border-zinc-800 bg-slate-100/90 dark:bg-zinc-900/90 shrink-0">
        {SETTINGS_TABS.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                isActive
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-white/80 dark:bg-zinc-800/80 text-slate-700 dark:text-zinc-200"
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? "text-white" : tab.iconColor}`} />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* ─── Right Main Content ─── */}
      <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden bg-white dark:bg-zinc-900">
        {/* Top Toolbar */}
        <div className="h-11 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between px-4 bg-slate-50/70 dark:bg-zinc-900/60 shrink-0 gap-2">
          <span className="text-xs font-semibold text-slate-800 dark:text-zinc-100">
            {SETTINGS_TABS.find((t) => t.id === activeTab)?.label}
          </span>

          {activeTab === "faq" && (
            <div className="flex items-center gap-1.5 bg-slate-200/60 dark:bg-zinc-800 rounded-lg px-2.5 py-1 text-xs">
              <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="질문 검색..."
                value={faqSearchQuery}
                onChange={(e) => setFaqSearchQuery(e.target.value)}
                className="bg-transparent outline-none w-28 sm:w-44 text-slate-800 dark:text-zinc-100 placeholder:text-slate-400 text-xs"
              />
              {faqSearchQuery && (
                <button
                  type="button"
                  onClick={() => setFaqSearchQuery("")}
                  className="cursor-pointer"
                >
                  <X className="w-3 h-3 text-slate-400 hover:text-slate-600" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Scrollable View */}
        <div className="flex-1 overflow-y-auto select-text">
          {activeTab === "faq" ? (
            <StudioFaqView
              searchQuery={faqSearchQuery}
              onNavigateSection={() => {}}
              onStartInquiry={(draft) => onStartInquiry?.(draft)}
            />
          ) : (
            <div className="p-5 md:p-7 space-y-5 max-w-2xl">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                  화면 · 사운드
                </h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  데스크톱 테마, 화면 밝기 및 효과음 볼륨을 조절할 수 있습니다.
                </p>
              </div>

              {/* Appearance */}
              <div className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-900/60 p-4 space-y-3">
                <div className="text-xs font-semibold text-slate-800 dark:text-zinc-100">
                  화면 모드
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {appearanceOptions.map((opt) => {
                    const Icon = opt.icon
                    const active = controls.appearanceMode === opt.mode
                    return (
                      <button
                        key={opt.mode}
                        type="button"
                        onClick={() =>
                          setSystemControls((prev) => ({ ...prev, appearanceMode: opt.mode }))
                        }
                        className={`rounded-xl border py-3 flex flex-col items-center gap-1.5 text-xs font-medium transition-all cursor-pointer ${
                          active
                            ? "border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-semibold"
                            : "border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 hover:border-blue-400"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{opt.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Brightness */}
              <div className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-900/60 p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800 dark:text-zinc-100 inline-flex items-center gap-2">
                    <Sun className="w-4 h-4 text-amber-500" />
                    화면 밝기
                  </span>
                  <span className="font-mono text-slate-500 dark:text-zinc-400">
                    {controls.brightness}%
                  </span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="100"
                  value={controls.brightness}
                  onChange={(e) =>
                    setSystemControls((prev) => ({
                      ...prev,
                      brightness: Number(e.target.value),
                    }))
                  }
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>

              {/* Volume */}
              <div className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-900/60 p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      const updated = setSystemControls((prev) => ({
                        ...prev,
                        isMuted: !prev.isMuted,
                        volume: prev.isMuted && prev.volume === 0 ? 50 : prev.volume,
                      }))
                      if (!updated.isMuted) {
                        playVolumePreviewTone(updated.volume, false)
                      }
                    }}
                    className="font-semibold text-slate-800 dark:text-zinc-100 inline-flex items-center gap-2 cursor-pointer"
                  >
                    <VolumeIcon className="w-4 h-4 text-blue-500" />
                    <span>시스템 볼륨</span>
                  </button>
                  <span className="font-mono text-slate-500 dark:text-zinc-400">
                    {controls.isMuted || controls.volume === 0 ? "음소거" : `${controls.volume}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={controls.isMuted ? 0 : controls.volume}
                  onChange={(e) => {
                    const nextVal = Number(e.target.value)
                    setSystemControls((prev) => ({
                      ...prev,
                      volume: nextVal,
                      isMuted: nextVal === 0,
                    }))
                  }}
                  onMouseUp={() => playVolumePreviewTone(controls.volume, controls.isMuted)}
                  onTouchEnd={() => playVolumePreviewTone(controls.volume, controls.isMuted)}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
