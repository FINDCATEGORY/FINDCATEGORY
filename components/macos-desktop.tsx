"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { MenuBar } from "./menu-bar"
import { Dock } from "./dock"
import { Window } from "./window"
import { DesktopIcon } from "./desktop-icon"
import { Spotlight } from "./spotlight"
import { ContextMenu } from "./context-menu"
import { NotificationCenter } from "./notification-center"
import { Launchpad } from "./launchpad"
import { AboutThisMac } from "./about-this-mac"
import {
  ADMIN_AUTH_CHANGED_EVENT,
  AdminLoginModal,
  dispatchAdminAuthChanged,
} from "./admin-login-modal"
import { ControlCenter } from "./control-center"
import { NotificationBanner, showNotification } from "./NotificationBanner"
import { useSystemControls } from "@/lib/system-controls"
import { Finder } from "./apps/finder"
import { Safari } from "./apps/safari"
import type { InquiryPrefillDraft } from "./studio/types"
import { Messages } from "./apps/messages"
import { Settings } from "./apps/settings"
import { Notes } from "./apps/notes"
import { Terminal } from "./apps/terminal"
import { QuickTimePlayer } from "./apps/quicktime-player"
import { WipProjects } from "./apps/wip-projects"
import { StandaloneSurveyRunner } from "./survey/standalone-survey-runner"
import type { SurveyCategoryId } from "@/data/website-survey"
import { MacOSFolderIcon, NotesIcon, LaunchpadIcon } from "./app-icons"
import { ClockWidget } from "./widgets/clock-widget"
import { CalendarWidget } from "./widgets/calendar-widget"
import { AnimatedWallpaper } from "./animated-wallpaper"

export type AppType =
  | "finder"
  | "safari"
  | "messages"
  | "settings"
  | "notes"
  | "terminal"
  | "quicktime"
  | "survey"
  | "wip"

export interface WindowState {
  id: string
  app: AppType
  title: string
  isMinimized: boolean
  isMaximized: boolean
  position: { x: number; y: number }
  size: { width: number; height: number }
  zIndex: number
  videoUrl?: string
  initialUrl?: string
  tabTitle?: string
  safariNavNonce?: number
  settingsCategory?: string
  settingsCategoryNonce?: number
  finderFolderId?: string
  finderFolderNonce?: number
  finderInquiryDraft?: InquiryPrefillDraft
  messagesThreadId?: string
  messagesThreadNonce?: number
  surveyCategory?: SurveyCategoryId
}

interface ContextMenuState {
  x: number
  y: number
  items: Array<{ label: string; subLabel?: string; action: () => void; divider?: boolean }>
}

interface MacOSDesktopProps {
  onRestart?: () => void
}

export function MacOSDesktop({ onRestart }: MacOSDesktopProps = {}) {
  const { controls: systemControls } = useSystemControls()
  const [windows, setWindows] = useState<WindowState[]>([])
  const [highestZIndex, setHighestZIndex] = useState(10)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [spotlightOpen, setSpotlightOpen] = useState(false)
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null)
  const [notificationCenterOpen, setNotificationCenterOpen] = useState(false)
  const [launchpadOpen, setLaunchpadOpen] = useState(false)
  const [activeApp, setActiveApp] = useState<string>("Finder")
  const [aboutThisMacOpen, setAboutThisMacOpen] = useState(false)
  const [adminLoginOpen, setAdminLoginOpen] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [controlCenterOpen, setControlCenterOpen] = useState(false)
  const [fullscreenSurvey, setFullscreenSurvey] = useState<{
    category: SurveyCategoryId
    draft?: InquiryPrefillDraft
    launchId: number
  } | null>(null)
  const [fullscreenSafari, setFullscreenSafari] = useState<{
    initialUrl?: string
    initialTab?: string
    launchId: number
  } | null>(null)
  const [fullscreenMessages, setFullscreenMessages] = useState<{
    initialThreadId?: string
    launchId: number
  } | null>(null)
  const [fullscreenTerminal, setFullscreenTerminal] = useState<{
    launchId: number
  } | null>(null)
  const [fullscreenSettings, setFullscreenSettings] = useState<{
    launchId: number
  } | null>(null)
  const [fullscreenWip, setFullscreenWip] = useState<{
    launchId: number
  } | null>(null)

  // 관리자 세션 상태 초기 조회 및 전역 이벤트 동기화
  useEffect(() => {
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
      }
    }
    window.addEventListener(ADMIN_AUTH_CHANGED_EVENT, handleAdminChanged)
    return () => {
      active = false
      window.removeEventListener(ADMIN_AUTH_CHANGED_EVENT, handleAdminChanged)
    }
  }, [])

  const handleGlobalAdminLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" }).catch(() => {})
    setIsAdmin(false)
    dispatchAdminAuthChanged(false)
    showNotification({
      app: "Findcategory",
      title: "관리자 로그아웃",
      message: "관리자 모드가 종료되었습니다.",
      iconType: "findcategory",
    })
  }

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  // 데스크톱 진입 시 URL 딥링크(?folder=..., ?project=..., ?app=...) 자동 오픈
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const folderParam = params.get("folder")?.trim().toLowerCase()
    const projectParam = params.get("project")?.trim()
    const appParam = params.get("app")?.trim().toLowerCase()
    const threadParam = params.get("thread")?.trim()
    if (appParam === "messages" || threadParam) {
      openApp("messages", "Messages", threadParam ? { messagesThreadId: threadParam } : undefined)
    } else if (folderParam === "wip") {
      openApp("wip", "제작 중")
    } else if (folderParam === "faq") {
      openApp("settings", "Settings", { settingsCategory: "자주 묻는 질문" })
    } else if (projectParam || folderParam === "portfolio") {
      openApp("safari", "Safari")
    } else if (appParam === "finder" || folderParam === "contact" || folderParam) {
      openApp("finder", "Finder · 제작 문의")
    }
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === " ") {
        e.preventDefault()
        setSpotlightOpen(true)
      }
      if (e.key === "Escape") {
        if (
          fullscreenSurvey ||
          fullscreenSafari ||
          fullscreenMessages ||
          fullscreenTerminal ||
          fullscreenSettings ||
          fullscreenWip
        ) {
          return
        }
        const hasOverlay =
          spotlightOpen ||
          launchpadOpen ||
          Boolean(contextMenu) ||
          notificationCenterOpen ||
          aboutThisMacOpen ||
          adminLoginOpen ||
          controlCenterOpen

        if (hasOverlay) {
          setSpotlightOpen(false)
          setLaunchpadOpen(false)
          setContextMenu(null)
          setNotificationCenterOpen(false)
          setAboutThisMacOpen(false)
          setAdminLoginOpen(false)
          setControlCenterOpen(false)
        } else {
          // 열려 있는 Finder(제작문의) 창을 ESC 키로 닫기
          setWindows((prev) => prev.filter((w) => !(w.app === "finder" && !w.isMinimized)))
        }
      }
      if (e.key === "F4" || (e.ctrlKey && e.key === "ArrowUp")) {
        e.preventDefault()
        setLaunchpadOpen(!launchpadOpen)
      }
    }

    const handleClick = () => {
      setContextMenu(null)
    }

    window.addEventListener("keydown", handleKeyDown)
    window.addEventListener("click", handleClick)
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("click", handleClick)
    }
  }, [
    fullscreenSurvey,
    fullscreenSafari,
    fullscreenMessages,
    fullscreenTerminal,
    fullscreenSettings,
    fullscreenWip,
    launchpadOpen,
    spotlightOpen,
    contextMenu,
    notificationCenterOpen,
    aboutThisMacOpen,
    adminLoginOpen,
    controlCenterOpen,
  ])

  const openApp = (
    app: AppType,
    title: string,
    options?: {
      videoUrl?: string
      initialUrl?: string
      tabTitle?: string
      settingsCategory?: string
      finderFolderId?: string
      finderInquiryDraft?: InquiryPrefillDraft
      messagesThreadId?: string
      surveyCategory?: SurveyCategoryId
    }
  ) => {
    if (app === "finder" || app === "survey") {
      setLaunchpadOpen(false)
      setSpotlightOpen(false)
      setContextMenu(null)
      setNotificationCenterOpen(false)
      setControlCenterOpen(false)
      setFullscreenSafari(null)
      setFullscreenMessages(null)
      setFullscreenTerminal(null)
      setFullscreenSettings(null)
      setFullscreenWip(null)
      setActiveApp("제작 문의")

      const draftProjectType = options?.finderInquiryDraft?.projectType
      const resolvedSurveyCategory: SurveyCategoryId =
        options?.surveyCategory ||
        (draftProjectType === "design"
          ? "design"
          : draftProjectType === "video"
            ? "video"
            : draftProjectType === "art-drawing"
              ? "art"
              : "web")

      setFullscreenSurvey({
        category: resolvedSurveyCategory,
        draft: options?.finderInquiryDraft,
        launchId: Date.now(),
      })
      return
    }

    if (app === "safari") {
      setLaunchpadOpen(false)
      setSpotlightOpen(false)
      setContextMenu(null)
      setNotificationCenterOpen(false)
      setControlCenterOpen(false)
      setFullscreenSurvey(null)
      setFullscreenMessages(null)
      setFullscreenTerminal(null)
      setFullscreenSettings(null)
      setFullscreenWip(null)
      setActiveApp("포트폴리오")

      setFullscreenSafari({
        initialUrl: options?.initialUrl,
        initialTab: options?.tabTitle,
        launchId: Date.now(),
      })
      return
    }

    if (app === "messages") {
      setLaunchpadOpen(false)
      setSpotlightOpen(false)
      setContextMenu(null)
      setNotificationCenterOpen(false)
      setControlCenterOpen(false)
      setFullscreenSurvey(null)
      setFullscreenSafari(null)
      setFullscreenTerminal(null)
      setFullscreenSettings(null)
      setFullscreenWip(null)
      setActiveApp("1:1 상담")

      setFullscreenMessages({
        initialThreadId: options?.messagesThreadId,
        launchId: Date.now(),
      })
      return
    }

    if (app === "terminal") {
      setLaunchpadOpen(false)
      setSpotlightOpen(false)
      setContextMenu(null)
      setNotificationCenterOpen(false)
      setControlCenterOpen(false)
      setFullscreenSurvey(null)
      setFullscreenSafari(null)
      setFullscreenMessages(null)
      setFullscreenSettings(null)
      setFullscreenWip(null)
      setActiveApp("파일 다운로드")

      setFullscreenTerminal({
        launchId: Date.now(),
      })
      return
    }

    if (app === "settings") {
      setLaunchpadOpen(false)
      setSpotlightOpen(false)
      setContextMenu(null)
      setNotificationCenterOpen(false)
      setControlCenterOpen(false)
      setFullscreenSurvey(null)
      setFullscreenSafari(null)
      setFullscreenMessages(null)
      setFullscreenTerminal(null)
      setFullscreenWip(null)
      setActiveApp("설정")

      setFullscreenSettings({
        launchId: Date.now(),
      })
      return
    }

    if (app === "wip") {
      setLaunchpadOpen(false)
      setSpotlightOpen(false)
      setContextMenu(null)
      setNotificationCenterOpen(false)
      setControlCenterOpen(false)
      setFullscreenSurvey(null)
      setFullscreenSafari(null)
      setFullscreenMessages(null)
      setFullscreenTerminal(null)
      setFullscreenSettings(null)
      setActiveApp("제작 중")

      setFullscreenWip({
        launchId: Date.now(),
      })
      return
    }

    const resolvedTitle = title
    setLaunchpadOpen(false)
    setActiveApp(resolvedTitle)
    const existingWindow = windows.find((w) => w.app === app && !w.isMinimized)

    if (existingWindow) {
      if (options?.videoUrl && existingWindow.videoUrl !== options.videoUrl) {
        setWindows(
          windows.map((w) =>
            w.id === existingWindow.id ? { ...w, title, videoUrl: options.videoUrl, zIndex: highestZIndex + 1 } : w
          )
        )
        setHighestZIndex(highestZIndex + 1)
        return
      }
      if (options?.initialUrl) {
        setWindows(
          windows.map((w) =>
            w.id === existingWindow.id
              ? {
                ...w,
                title,
                initialUrl: options.initialUrl,
                tabTitle: options.tabTitle,
                safariNavNonce: Date.now(),
                zIndex: highestZIndex + 1,
              }
              : w
          )
        )
        setHighestZIndex(highestZIndex + 1)
        return
      }
      if (options?.settingsCategory) {
        setWindows(
          windows.map((w) =>
            w.id === existingWindow.id
              ? {
                ...w,
                settingsCategory: options.settingsCategory,
                settingsCategoryNonce: Date.now(),
                zIndex: highestZIndex + 1,
              }
              : w
          )
        )
        setHighestZIndex(highestZIndex + 1)
        return
      }
      if (options?.finderFolderId) {
        setWindows(
          windows.map((w) =>
            w.id === existingWindow.id
              ? {
                ...w,
                finderFolderId: options.finderFolderId,
                finderFolderNonce: Date.now(),
                finderInquiryDraft: options.finderInquiryDraft,
                zIndex: highestZIndex + 1,
              }
              : w
          )
        )
        setHighestZIndex(highestZIndex + 1)
        return
      }
      if (options?.messagesThreadId) {
        setWindows(
          windows.map((w) =>
            w.id === existingWindow.id
              ? {
                ...w,
                messagesThreadId: options.messagesThreadId,
                messagesThreadNonce: Date.now(),
                zIndex: highestZIndex + 1,
              }
              : w
          )
        )
        setHighestZIndex(highestZIndex + 1)
        return
      }
      focusWindow(existingWindow.id)
      const dockIcon = document.querySelector(`[data-app="${app}"]`)
      if (dockIcon) {
        dockIcon.classList.add("animate-bounce")
        setTimeout(() => dockIcon.classList.remove("animate-bounce"), 500)
      }
      return
    }

    const minimizedWindow = windows.find((w) => w.app === app && w.isMinimized)
    if (minimizedWindow) {
      if (options?.initialUrl) {
        setWindows(
          windows.map((w) =>
            w.id === minimizedWindow.id
              ? {
                ...w,
                isMinimized: false,
                initialUrl: options.initialUrl,
                tabTitle: options.tabTitle,
                safariNavNonce: Date.now(),
                zIndex: highestZIndex + 1,
              }
              : w
          )
        )
        setHighestZIndex(highestZIndex + 1)
        return
      }
      if (options?.settingsCategory) {
        setWindows(
          windows.map((w) =>
            w.id === minimizedWindow.id
              ? {
                ...w,
                isMinimized: false,
                settingsCategory: options.settingsCategory,
                settingsCategoryNonce: Date.now(),
                zIndex: highestZIndex + 1,
              }
              : w
          )
        )
        setHighestZIndex(highestZIndex + 1)
        return
      }
      if (options?.finderFolderId) {
        setWindows(
          windows.map((w) =>
            w.id === minimizedWindow.id
              ? {
                ...w,
                isMinimized: false,
                finderFolderId: options.finderFolderId,
                finderFolderNonce: Date.now(),
                finderInquiryDraft: options.finderInquiryDraft,
                zIndex: highestZIndex + 1,
              }
              : w
          )
        )
        setHighestZIndex(highestZIndex + 1)
        return
      }
      if (options?.messagesThreadId) {
        setWindows(
          windows.map((w) =>
            w.id === minimizedWindow.id
              ? {
                ...w,
                isMinimized: false,
                messagesThreadId: options.messagesThreadId,
                messagesThreadNonce: Date.now(),
                zIndex: highestZIndex + 1,
              }
              : w
          )
        )
        setHighestZIndex(highestZIndex + 1)
        return
      }
      unminimizeWindow(minimizedWindow.id)
      return
    }

    const isQuickTime = app === "quicktime"

    const isClient = typeof window !== "undefined"
    const winWidth = isClient ? window.innerWidth : 1200
    const winHeight = isClient ? window.innerHeight : 800
    const isMobile = winWidth < 768
    const isLandscape = winWidth > winHeight
    const isMobilePortrait = isMobile && !isLandscape

    const topBarHeight = isMobile ? 42 : 28
    const dockSafeBottom = isMobile ? 96 : 128
    const usableDesktopHeight = Math.max(360, winHeight - topBarHeight - dockSafeBottom)

    // 모바일 세로에서는 상단바(42px) 아래부터 독 위까지 화면 100% 핏
    // 모바일 가로에서는 화면 너비에 맞게 시원하게 좌우 여백 정돈
    const windowPosition = isMobilePortrait
      ? { x: 0, y: 42 }
      : isMobile && isLandscape
      ? { x: 8, y: 42 }
      : isQuickTime
      ? { x: Math.max(20, Math.min(180, winWidth - 780)), y: 90 }
      : {
          x: Math.max(10, Math.min(100 + windows.length * 30, Math.max(10, winWidth - 920))),
          y: Math.max(
            topBarHeight + 12,
            Math.min(80 + windows.length * 30, Math.max(topBarHeight + 12, winHeight - dockSafeBottom - 540)),
          ),
        }

    const windowSize = isMobilePortrait
      ? { width: winWidth, height: Math.max(320, winHeight - 42 - 96) }
      : isMobile && isLandscape
      ? { width: Math.max(300, winWidth - 16), height: Math.max(240, winHeight - 42 - 92) }
      : isQuickTime
      ? { width: Math.min(760, winWidth - 40), height: Math.min(500, usableDesktopHeight - 16) }
      : { width: Math.min(900, winWidth - 40), height: Math.min(580, usableDesktopHeight - 16) }

    const newWindow: WindowState = {
      id: `${app}-${Date.now()}`,
      app,
      title: resolvedTitle,
      isMinimized: false,
      isMaximized: isMobilePortrait,
      position: windowPosition,
      size: windowSize,
      zIndex: highestZIndex + 1,
      videoUrl: options?.videoUrl,
      initialUrl: options?.initialUrl,
      tabTitle: options?.tabTitle,
      safariNavNonce: options?.initialUrl ? Date.now() : undefined,
      settingsCategory: options?.settingsCategory,
      settingsCategoryNonce: options?.settingsCategory ? Date.now() : undefined,
      finderFolderId: options?.finderFolderId,
      finderFolderNonce: options?.finderFolderId ? Date.now() : undefined,
      finderInquiryDraft: options?.finderInquiryDraft,
      messagesThreadId: options?.messagesThreadId,
      messagesThreadNonce: options?.messagesThreadId ? Date.now() : undefined,
      surveyCategory: options?.surveyCategory,
    }

    setWindows([...windows, newWindow])
    setHighestZIndex(highestZIndex + 1)
  }

  // 앱 닫기 전역 이벤트 수신
  useEffect(() => {
    const handleCloseApp = (e: any) => {
      const app = e.detail?.app as AppType
      if (app) {
        closeAppWindows(app)
      }
    }
    window.addEventListener("findcategory_close_app", handleCloseApp)
    return () => {
      window.removeEventListener("findcategory_close_app", handleCloseApp)
    }
  }, [windows, highestZIndex])

  const closeWindow = (id: string) => {
    setWindows(windows.filter((w) => w.id !== id))
  }

  const closeAppWindows = (app: AppType) => {
    if (app === "finder" || app === "survey") {
      setFullscreenSurvey(null)
    }
    if (app === "safari") {
      setFullscreenSafari(null)
    }
    if (app === "messages") {
      setFullscreenMessages(null)
    }
    if (app === "terminal") {
      setFullscreenTerminal(null)
    }
    if (app === "settings") {
      setFullscreenSettings(null)
    }
    if (app === "wip") {
      setFullscreenWip(null)
    }
    setWindows((prev) => prev.filter((w) => w.app !== app))
  }

  const handleRestart = () => {
    setWindows([])
    setFullscreenSurvey(null)
    setFullscreenSafari(null)
    setFullscreenMessages(null)
    setFullscreenTerminal(null)
    setFullscreenSettings(null)
    setFullscreenWip(null)
    setSpotlightOpen(false)
    setContextMenu(null)
    setNotificationCenterOpen(false)
    setLaunchpadOpen(false)
    setAboutThisMacOpen(false)
    setControlCenterOpen(false)
    onRestart?.()
  }

  const minimizeWindow = (id: string) => {
    setWindows(windows.map((w) => (w.id === id ? { ...w, isMinimized: true } : w)))
  }

  const handleDockAppClick = (app: AppType, title: string) => {
    setLaunchpadOpen(false)
    if (app === "finder") {
      if (fullscreenSurvey) {
        setFullscreenSurvey(null)
        return
      }
      openApp("finder", title)
      return
    }
    if (app === "safari") {
      if (fullscreenSafari) {
        setFullscreenSafari(null)
        return
      }
      openApp("safari", title)
      return
    }
    if (app === "messages") {
      if (fullscreenMessages) {
        setFullscreenMessages(null)
        return
      }
      openApp("messages", title)
      return
    }
    if (app === "terminal") {
      if (fullscreenTerminal) {
        setFullscreenTerminal(null)
        return
      }
      openApp("terminal", title)
      return
    }
    if (app === "settings") {
      if (fullscreenSettings) {
        setFullscreenSettings(null)
        return
      }
      openApp("settings", title)
      return
    }
    const openWindow = windows.find((w) => w.app === app && !w.isMinimized)
    if (openWindow) {
      minimizeWindow(openWindow.id)
      return
    }
    openApp(app, title)
  }

  const unminimizeWindow = (id: string) => {
    setWindows(windows.map((w) => (w.id === id ? { ...w, isMinimized: false, zIndex: highestZIndex + 1 } : w)))
    setHighestZIndex(highestZIndex + 1)
  }

  const maximizeWindow = (id: string) => {
    setWindows(
      windows.map((w) => {
        if (w.id !== id) return w
        const isMobile = typeof window !== "undefined" && window.innerWidth < 768
        const topBarHeight = isMobile ? 42 : 28
        const bottomReserve = isMobile ? 104 : 124
        return {
          ...w,
          isMaximized: !w.isMaximized,
          position: w.isMaximized ? w.position : { x: 0, y: topBarHeight },
          size: w.isMaximized
            ? w.size
            : { width: window.innerWidth, height: Math.max(300, window.innerHeight - topBarHeight - bottomReserve) },
        }
      }),
    )
  }

  const focusWindow = (id: string) => {
    const target = windows.find((w) => w.id === id)
    if (!target) return
    setActiveApp(target.title)
    if (target.zIndex === highestZIndex) return
    const newZIndex = highestZIndex + 1
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, zIndex: newZIndex } : w)))
    setHighestZIndex(newZIndex)
  }

  const updateWindowPosition = (id: string, position: { x: number; y: number }) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, position } : w)))
  }

  const updateWindowSize = (id: string, size: { width: number; height: number }) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, size } : w)))
  }

  const handleDesktopContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      items: [
        { label: "Launchpad", subLabel: "모아보기", action: () => setLaunchpadOpen(true) },
        { divider: true, label: "", action: () => { } },
        { label: "Finder", subLabel: "제작문의", action: () => openApp("finder", "Finder · 제작 문의") },
        { label: "Safari", subLabel: "포트폴리오", action: () => openApp("safari", "Safari") },
        { label: "Messages", subLabel: "1:1 상담", action: () => openApp("messages", "Messages") },
        { label: "Notes", subLabel: "소식", action: () => openApp("notes", "Notes") },
        { label: "Terminal", subLabel: "파일 다운로드", action: () => openApp("terminal", "Terminal") },
        { label: "제작 중", subLabel: "작업물 확인", action: () => openApp("wip", "제작 중") },
      ],
    })
  }

  const renderAppContent = (app: AppType, title: string, windowObj?: WindowState) => {
    switch (app) {
      case "finder":
        return (
          <Finder
            onClose={() => windowObj && closeWindow(windowObj.id)}
            onOpenChatThread={(threadId) =>
              openApp("messages", "Messages", { messagesThreadId: threadId })
            }
            onOpenSurveyWindow={(category, surveyTitle) =>
              openApp("survey", surveyTitle, { surveyCategory: category })
            }
          />
        )
      case "survey":
        return (
          <StandaloneSurveyRunner
            category={windowObj?.surveyCategory || "web"}
            onClose={() => windowObj && closeWindow(windowObj.id)}
            onOpenChatThread={(threadId) =>
              openApp("messages", "Messages", { messagesThreadId: threadId })
            }
          />
        )
      case "quicktime":
        return <QuickTimePlayer videoUrl={windowObj?.videoUrl} title={title} />
      case "safari":
        return (
          <Safari
            initialUrl={windowObj?.initialUrl}
            initialTab={windowObj?.tabTitle}
            navigationRequestId={windowObj?.safariNavNonce}
            onClose={() => windowObj && closeWindow(windowObj.id)}
            onOpenSettings={(category) => openApp("settings", "Settings", { settingsCategory: category })}
            onOpenFinderBrand={(folderId) => openApp("finder", "Finder", { finderFolderId: folderId })}
            onOpenFinderInquiry={(draft) =>
              openApp("finder", "Finder", { finderFolderId: "contact", finderInquiryDraft: draft })
            }
            onOpenVideo={(video) => openApp("quicktime", video.name, { videoUrl: video.url })}
          />
        )
      case "messages":
        return (
          <Messages
            initialThreadId={windowObj?.messagesThreadId}
            navigationRequestId={windowObj?.messagesThreadNonce}
            onOpenFinderInquiry={() =>
              openApp("finder", "Finder", { finderFolderId: "contact" })
            }
          />
        )
      case "settings":
        return (
          <Settings
            initialCategory={windowObj?.settingsCategory}
            navigationRequestId={windowObj?.settingsCategoryNonce}
            onClose={() => windowObj && closeWindow(windowObj.id)}
            onStartInquiry={(draft) =>
              openApp("finder", "Finder", { finderFolderId: "contact", finderInquiryDraft: draft })
            }
          />
        )
      case "notes":
        return <Notes />
      case "terminal":
        return <Terminal />
      default:
        return <div className="p-8">App content</div>
    }
  }

  return (
    <div className="h-[100dvh] w-screen overflow-hidden relative bg-gradient-to-br from-white via-slate-100 to-gray-200 dark:from-zinc-950 dark:via-[#121215] dark:to-[#09090b] transition-colors duration-500">
      <div className="absolute inset-0 bg-gradient-to-br from-white via-[#f1f3f6] to-[#d8dce2] dark:from-zinc-950 dark:via-[#121215] dark:to-[#09090b] transition-colors duration-500" />
      <AnimatedWallpaper />

      <div
        className="absolute inset-0"
        onContextMenu={handleDesktopContextMenu}
        onClick={(e) => {
          if (e.target === e.currentTarget && !contextMenu) {
            setWindows((prev) => prev.filter((w) => !(w.app === "finder" && !w.isMinimized)))
          }
        }}
      >
        <div className="absolute top-14 md:top-32 right-3 md:right-6 flex flex-col gap-3.5 md:gap-4 items-center">
          <DesktopIcon
            icon={LaunchpadIcon}
            label="Launchpad"
            singleClick
            onClick={() => setLaunchpadOpen(true)}
            onDoubleClick={() => setLaunchpadOpen(true)}
          />
          <DesktopIcon
            icon={MacOSFolderIcon}
            label="제작 중"
            onDoubleClick={() => openApp("wip", "제작 중")}
          />
        </div>

        {/* 좌측 영역: 모바일에서는 상단바 아래로 소식·시계·캘린더를 위쪽에 올려 Dock 침범 방지, PC에서는 좌측 하단 유지 */}
        <div className="absolute top-14 md:top-auto md:bottom-6 left-4 md:left-8 flex flex-col gap-2.5 md:gap-4 items-start z-10">
          <div className="md:hidden">
            <DesktopIcon
              icon={NotesIcon}
              label="소식"
              onDoubleClick={() => openApp("notes", "Notes")}
            />
          </div>
          <ClockWidget />
          <CalendarWidget />
        </div>
      </div>

      <MenuBar
        currentTime={currentTime}
        activeApp={activeApp}
        isAdmin={isAdmin}
        onSpotlightClick={() => setSpotlightOpen(true)}
        onNotificationClick={() => setNotificationCenterOpen(!notificationCenterOpen)}
        onAboutThisMac={() => setAboutThisMacOpen(true)}
        onAdminLoginClick={() => setAdminLoginOpen(true)}
        onAdminLogout={() => void handleGlobalAdminLogout()}
        onRestart={handleRestart}
        onControlCenterClick={() => setControlCenterOpen(!controlCenterOpen)}
        onOpenApp={openApp}
        onLaunchpadClick={() => setLaunchpadOpen((prev) => !prev)}
      />

      {windows.map(
        (window) =>
          !window.isMinimized && (
            <Window
              key={window.id}
              id={window.id}
              title={window.title}
              position={window.position}
              size={window.size}
              zIndex={window.zIndex}
              isMaximized={window.isMaximized}
              onClose={() => closeWindow(window.id)}
              onMinimize={() => minimizeWindow(window.id)}
              onMaximize={() => maximizeWindow(window.id)}
              onFocus={() => focusWindow(window.id)}
              onPositionChange={(pos) => updateWindowPosition(window.id, pos)}
              onSizeChange={(size) => updateWindowSize(window.id, size)}
            >
              {renderAppContent(window.app, window.title, window)}
            </Window>
          ),
      )}

      <Dock
        onAppClick={handleDockAppClick}
        onQuitApp={closeAppWindows}
        minimizedWindows={windows.filter((w) => w.isMinimized)}
        onUnminimize={unminimizeWindow}
        onLaunchpadClick={() => setLaunchpadOpen(!launchpadOpen)}
        openApps={[
          ...windows.map((w) => w.app),
          ...(fullscreenSurvey ? (["finder"] as AppType[]) : []),
          ...(fullscreenSafari ? (["safari"] as AppType[]) : []),
          ...(fullscreenMessages ? (["messages"] as AppType[]) : []),
          ...(fullscreenTerminal ? (["terminal"] as AppType[]) : []),
          ...(fullscreenSettings ? (["settings"] as AppType[]) : []),
        ]}
      />

      {fullscreenSurvey && (
        <StandaloneSurveyRunner
          key={fullscreenSurvey.launchId}
          fullscreen
          category={fullscreenSurvey.category}
          initialDraft={fullscreenSurvey.draft}
          onClose={() => setFullscreenSurvey(null)}
          onOpenChatThread={(threadId) => {
            setFullscreenSurvey(null)
            openApp("messages", "Messages", { messagesThreadId: threadId })
          }}
        />
      )}

      {fullscreenSafari && (
        <Safari
          key={fullscreenSafari.launchId}
          fullscreen
          initialUrl={fullscreenSafari.initialUrl}
          initialTab={fullscreenSafari.initialTab}
          navigationRequestId={fullscreenSafari.launchId}
          onClose={() => setFullscreenSafari(null)}
          onOpenSettings={(category) => {
            setFullscreenSafari(null)
            openApp("settings", "Settings", { settingsCategory: category })
          }}
          onOpenFinderBrand={(folderId) =>
            openApp("finder", "Finder", { finderFolderId: folderId })
          }
          onOpenFinderInquiry={(draft) =>
            openApp("finder", "Finder", { finderFolderId: "contact", finderInquiryDraft: draft })
          }
          onOpenVideo={(video) => {
            setFullscreenSafari(null)
            openApp("quicktime", video.name, { videoUrl: video.url })
          }}
        />
      )}

      {fullscreenMessages && (
        <Messages
          key={fullscreenMessages.launchId}
          fullscreen
          initialThreadId={fullscreenMessages.initialThreadId}
          navigationRequestId={fullscreenMessages.launchId}
          onClose={() => setFullscreenMessages(null)}
          onOpenFinderInquiry={() => {
            setFullscreenMessages(null)
            openApp("finder", "Finder", { finderFolderId: "contact" })
          }}
        />
      )}

      {fullscreenTerminal && (
        <Terminal
          key={fullscreenTerminal.launchId}
          fullscreen
          onClose={() => setFullscreenTerminal(null)}
        />
      )}

      {fullscreenSettings && (
        <Settings
          key={fullscreenSettings.launchId}
          fullscreen
          onClose={() => setFullscreenSettings(null)}
        />
      )}

      {fullscreenWip && (
        <WipProjects
          key={fullscreenWip.launchId}
          fullscreen
          onClose={() => setFullscreenWip(null)}
          onOpenMessages={() => {
            setFullscreenWip(null)
            openApp("messages", "Messages")
          }}
        />
      )}

      {spotlightOpen && (
        <Spotlight
          onClose={() => setSpotlightOpen(false)}
          onOpenApp={openApp}
          onLaunchpadClick={() => setLaunchpadOpen(true)}
          onControlCenterClick={() => setControlCenterOpen(true)}
        />
      )}

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={contextMenu.items}
          onClose={() => setContextMenu(null)}
        />
      )}

      {notificationCenterOpen && <NotificationCenter onClose={() => setNotificationCenterOpen(false)} />}

      {launchpadOpen && <Launchpad onClose={() => setLaunchpadOpen(false)} onOpenApp={openApp} />}

      {aboutThisMacOpen && <AboutThisMac onClose={() => setAboutThisMacOpen(false)} />}

      {adminLoginOpen && (
        <AdminLoginModal
          onClose={() => setAdminLoginOpen(false)}
          onSuccess={() => {
            setIsAdmin(true)
            setAdminLoginOpen(false)
            openApp("messages", "Messages")
          }}
        />
      )}

      {controlCenterOpen && <ControlCenter onClose={() => setControlCenterOpen(false)} />}

      {/* macOS 실시간 알림 배너 */}
      <NotificationBanner />

      {/* 화면 밝기(Brightness) 조절 오버레이 */}
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-black pointer-events-none z-[120] transition-opacity duration-100"
        style={{
          opacity: Math.max(0, Math.min(0.75, ((100 - systemControls.brightness) / 100) * 0.75)),
        }}
      />
    </div>
  )
}
