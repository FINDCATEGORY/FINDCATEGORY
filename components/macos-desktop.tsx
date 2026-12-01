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
import { ControlCenter } from "./control-center"
import { NotificationBanner, showNotification } from "./NotificationBanner"
import { AUTH_CHANGED_EVENT, OPEN_SAFARI_LOGIN_EVENT } from "@/lib/auth"
import { syncMessagesAutoJoin } from "@/lib/messages-room"
import { triggerTemplateNotification } from "@/lib/notification-templates"
import { useSystemControls } from "@/lib/system-controls"
import { Finder } from "./apps/finder"
import { Safari } from "./apps/safari"
import { Messages } from "./apps/messages"
import { Settings } from "./apps/settings"
import { Notes } from "./apps/notes"
import { Terminal } from "./apps/terminal"
import { QuickTimePlayer } from "./apps/quicktime-player"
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
  settingsCategory?: string
  settingsCategoryNonce?: number
  finderFolderId?: string
  finderFolderNonce?: number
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
  const [controlCenterOpen, setControlCenterOpen] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  // 데스크톱 진입 시 시스템 환영 알림 배너 및 Messages 자동 참여 동기화
  useEffect(() => {
    syncMessagesAutoJoin()
    const handleAuthSync = () => {
      syncMessagesAutoJoin()
    }
    window.addEventListener(AUTH_CHANGED_EVENT, handleAuthSync)
    window.addEventListener("storage", handleAuthSync)

    const welcomeTimer = setTimeout(() => {
      triggerTemplateNotification("welcome", {}, {
        app: "FIND_CATEGORY",
        title: "FINDCATEGORY 스튜디오에 오신 것을 환영합니다",
        message: "하단 Dock의 Finder에서 포트폴리오, 예상 견적, 제작 문의를 확인해 보세요.",
        iconType: "findcategory",
      })
    }, 1200)

    // URL 딥링크(?folder=portfolio|services|process|pricing|faq|contact|home 또는 ?project=slug) 자동 오픈
    const params = new URLSearchParams(window.location.search)
    const folderParam = params.get("folder")?.trim()
    const projectParam = params.get("project")?.trim()
    if (projectParam) {
      openApp("finder", "Finder", { finderFolderId: `project:${projectParam}` })
    } else if (folderParam) {
      openApp("finder", "Finder", { finderFolderId: folderParam })
    }

    return () => {
      clearTimeout(welcomeTimer)
      window.removeEventListener(AUTH_CHANGED_EVENT, handleAuthSync)
      window.removeEventListener("storage", handleAuthSync)
    }
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === " ") {
        e.preventDefault()
        setSpotlightOpen(true)
      }
      if (e.key === "Escape") {
        setSpotlightOpen(false)
        setLaunchpadOpen(false)
        setContextMenu(null)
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
  }, [launchpadOpen])

  const openApp = (
    app: AppType,
    title: string,
    options?: {
      videoUrl?: string
      initialUrl?: string
      tabTitle?: string
      settingsCategory?: string
      finderFolderId?: string
    }
  ) => {
    setLaunchpadOpen(false)
    setActiveApp(title)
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
      if (options?.initialUrl && existingWindow.initialUrl !== options.initialUrl) {
        setWindows(
          windows.map((w) =>
            w.id === existingWindow.id
              ? { ...w, title, initialUrl: options.initialUrl, tabTitle: options.tabTitle, zIndex: highestZIndex + 1 }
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
    const isSafari = app === "safari"

    const isClient = typeof window !== "undefined"
    const winWidth = isClient ? window.innerWidth : 1200
    const winHeight = isClient ? window.innerHeight : 800
    const isMobile = winWidth < 768
    const isLandscape = winWidth > winHeight
    const isMobilePortrait = isMobile && !isLandscape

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
          y: Math.max(50, Math.min(80 + windows.length * 30, Math.max(50, winHeight - 640))),
        }

    const windowSize = isMobilePortrait
      ? { width: winWidth, height: Math.max(320, winHeight - 42 - 76) }
      : isMobile && isLandscape
      ? { width: Math.max(300, winWidth - 16), height: Math.max(260, winHeight - 42 - 16) }
      : isQuickTime
      ? { width: Math.min(760, winWidth - 40), height: Math.min(500, winHeight - 100) }
      : isSafari
      ? { width: Math.min(940, winWidth - 40), height: Math.min(640, winHeight - 100) }
      : { width: Math.min(900, winWidth - 40), height: Math.min(600, winHeight - 100) }

    const newWindow: WindowState = {
      id: `${app}-${Date.now()}`,
      app,
      title,
      isMinimized: false,
      isMaximized: isMobilePortrait,
      position: windowPosition,
      size: windowSize,
      zIndex: highestZIndex + 1,
      videoUrl: options?.videoUrl,
      initialUrl: options?.initialUrl,
      tabTitle: options?.tabTitle,
      settingsCategory: options?.settingsCategory,
      settingsCategoryNonce: options?.settingsCategory ? Date.now() : undefined,
      finderFolderId: options?.finderFolderId,
      finderFolderNonce: options?.finderFolderId ? Date.now() : undefined,
    }

    setWindows([...windows, newWindow])
    setHighestZIndex(highestZIndex + 1)
  }

  // 로그인 유도 이벤트 수신 시 Settings 로그인 창 열기 및 포커스
  useEffect(() => {
    const handleOpenLogin = () => {
      openApp("settings", "Settings")
    }
    window.addEventListener(OPEN_SAFARI_LOGIN_EVENT, handleOpenLogin)
    const handleCloseApp = (e: any) => {
      const app = e.detail?.app as AppType
      if (app) {
        closeAppWindows(app)
      }
    }
    window.addEventListener("findcategory_close_app", handleCloseApp)
    return () => {
      window.removeEventListener(OPEN_SAFARI_LOGIN_EVENT, handleOpenLogin)
      window.removeEventListener("findcategory_close_app", handleCloseApp)
    }
  }, [windows, highestZIndex])

  const closeWindow = (id: string) => {
    setWindows(windows.filter((w) => w.id !== id))
  }

  const closeAppWindows = (app: AppType) => {
    setWindows((prev) => prev.filter((w) => w.app !== app))
  }

  const handleRestart = () => {
    setWindows([])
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
        const topBarHeight = typeof window !== "undefined" && window.innerWidth < 768 ? 42 : 28
        return {
          ...w,
          isMaximized: !w.isMaximized,
          position: w.isMaximized ? w.position : { x: 0, y: topBarHeight },
          size: w.isMaximized ? w.size : { width: window.innerWidth, height: window.innerHeight - topBarHeight - 80 },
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
        { label: "Finder", subLabel: "제작문의", action: () => openApp("finder", "Finder", { finderFolderId: "portfolio" }) },
        { label: "Safari", subLabel: "게시판", action: () => openApp("safari", "Safari") },
        { label: "Messages", subLabel: "채팅", action: () => openApp("messages", "Messages") },
        { label: "Notes", subLabel: "소식", action: () => openApp("notes", "Notes") },
        { label: "Terminal", subLabel: "터미널", action: () => openApp("terminal", "Terminal") },
      ],
    })
  }

  const renderAppContent = (app: AppType, title: string, windowObj?: WindowState) => {
    switch (app) {
      case "finder":
        return (
          <Finder
            initialFolder={windowObj?.finderFolderId || title}
            navigationRequestId={windowObj?.finderFolderNonce}
            onOpenVideo={(video) => openApp("quicktime", video.name, { videoUrl: video.url })}
            onOpenUrl={(url, tabTitle) => openApp("safari", "Safari", { initialUrl: url, tabTitle })}
          />
        )
      case "quicktime":
        return <QuickTimePlayer videoUrl={windowObj?.videoUrl} title={title} />
      case "safari":
        return (
          <Safari
            initialUrl={windowObj?.initialUrl}
            initialTab={windowObj?.tabTitle}
            onClose={() => windowObj && closeWindow(windowObj.id)}
            onOpenSettings={(category) => openApp("settings", "Settings", { settingsCategory: category })}
            onOpenFinderBrand={(folderId) => openApp("finder", "Finder", { finderFolderId: folderId })}
          />
        )
      case "messages":
        return <Messages />
      case "settings":
        return (
          <Settings
            initialCategory={windowObj?.settingsCategory}
            navigationRequestId={windowObj?.settingsCategoryNonce}
            onClose={() => windowObj && closeWindow(windowObj.id)}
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
    <div className="h-screen w-screen overflow-hidden relative bg-gradient-to-br from-white via-slate-100 to-gray-200 dark:from-zinc-950 dark:via-[#121215] dark:to-[#09090b] transition-colors duration-500">
      <div className="absolute inset-0 bg-gradient-to-br from-white via-[#f1f3f6] to-[#d8dce2] dark:from-zinc-950 dark:via-[#121215] dark:to-[#09090b] transition-colors duration-500" />
      <AnimatedWallpaper />

      <div className="absolute inset-0" onContextMenu={handleDesktopContextMenu}>
        <div className="absolute top-20 md:top-32 right-3 md:right-6 flex flex-col gap-3.5 md:gap-4 items-center">
          <DesktopIcon
            icon={LaunchpadIcon}
            label="Launchpad"
            singleClick
            onClick={() => setLaunchpadOpen(true)}
            onDoubleClick={() => setLaunchpadOpen(true)}
          />
          <DesktopIcon
            icon={MacOSFolderIcon}
            label="포트폴리오"
            onDoubleClick={() => openApp("finder", "Finder", { finderFolderId: "portfolio" })}
          />
          <DesktopIcon
            icon={MacOSFolderIcon}
            label="제작 문의"
            onDoubleClick={() => openApp("finder", "Finder", { finderFolderId: "contact" })}
          />
        </div>

        {/* 모바일 화면에서 우측 '영상' 폴더 아이콘과 수평(가로) 라인을 완벽히 일치시킨 소식 아이콘 */}
        <div className="md:hidden absolute top-[186px] md:top-[236px] left-3 md:left-6">
          <DesktopIcon
            icon={NotesIcon}
            label="소식"
            onDoubleClick={() => openApp("notes", "Notes")}
          />
        </div>

        {/* 좌측 하단 시계 및 캘린더 위젯 (모바일에서는 독에 가려지지 않도록 독 상단 위로 배치, PC에서는 독과 하단 맞춤) */}
        <div className="absolute bottom-28 sm:bottom-32 md:bottom-6 left-4 md:left-8 flex flex-col gap-2.5 sm:gap-3 md:gap-4 items-start z-10">
          <ClockWidget />
          <CalendarWidget />
        </div>
      </div>

      <MenuBar
        currentTime={currentTime}
        activeApp={activeApp}
        onSpotlightClick={() => setSpotlightOpen(true)}
        onNotificationClick={() => setNotificationCenterOpen(!notificationCenterOpen)}
        onAboutThisMac={() => setAboutThisMacOpen(true)}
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
        openApps={windows.map((w) => w.app)}
      />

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
