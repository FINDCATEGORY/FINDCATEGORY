export type TriggerAppIconType =
  | "findcategory"
  | "finder"
  | "messages"
  | "safari"
  | "settings"
  | "notes"
  | "system"

export type NotificationTriggerCategory =
  | "system"
  | "finder"
  | "messages"
  | "notes"
  | "safari"
  | "settings"

export type NotificationTriggerId =
  | "inquiry_created"
  | "message_sent"
  | "message_reply"
  | "note_created"
  | "note_deleted"
  | "safari_navigate"
  | "terminal_download"
  | "admin_auth"
  | "settings_system"

export interface NotificationTriggerMeta {
  id: NotificationTriggerId
  category: NotificationTriggerCategory
  app: string
  iconType: TriggerAppIconType
  name: string
  condition: string
  exampleTitle: string
  defaultEnabled: boolean
}

export interface NotificationPreferences {
  enableBanners: boolean
  enableSound: boolean
  saveToHistory: boolean
  showBadges: boolean
}

export const NOTIFICATION_PREFERENCES_STORAGE_KEY = "findcategory_notification_preferences"
export const NOTIFICATION_PREFERENCES_UPDATED_EVENT = "findcategory_notification_preferences_updated"
export const NOTIFICATION_TRIGGER_SETTINGS_STORAGE_KEY = "findcategory_notification_trigger_settings"
export const NOTIFICATION_TRIGGER_SETTINGS_UPDATED_EVENT = "findcategory_notification_trigger_settings_updated"

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  enableBanners: true,
  enableSound: true,
  saveToHistory: true,
  showBadges: true,
}

export const NOTIFICATION_TRIGGER_CHART: NotificationTriggerMeta[] = [
  {
    id: "inquiry_created",
    category: "finder",
    app: "Finder",
    iconType: "finder",
    name: "제작 문의 접수",
    condition: "Finder 제작 문의 설문 제출이 완료될 때 팝업됩니다.",
    exampleTitle: "제작 문의가 접수되었습니다",
    defaultEnabled: true,
  },
  {
    id: "message_sent",
    category: "messages",
    app: "Messages",
    iconType: "messages",
    name: "1:1 상담 메시지 전송",
    condition: "Messages 1:1 상담방에서 메시지를 전송할 때 팝업됩니다.",
    exampleTitle: "메시지 전송 완료",
    defaultEnabled: true,
  },
  {
    id: "message_reply",
    category: "messages",
    app: "Messages",
    iconType: "messages",
    name: "1:1 상담 상태 및 안내",
    condition: "Messages 1:1 상담방 입장·종료 또는 답장 안내 시 팝업됩니다.",
    exampleTitle: "Findcategory 전담 매니저",
    defaultEnabled: true,
  },
  {
    id: "note_created",
    category: "notes",
    app: "Notes",
    iconType: "notes",
    name: "새 메모 생성",
    condition: "Notes 앱에서 새로운 소식/메모를 추가할 때 팝업됩니다.",
    exampleTitle: "새로운 메모 생성",
    defaultEnabled: true,
  },
  {
    id: "note_deleted",
    category: "notes",
    app: "Notes",
    iconType: "notes",
    name: "메모 삭제",
    condition: "Notes 앱에서 기존 메모를 삭제할 때 팝업됩니다.",
    exampleTitle: "메모 삭제 완료",
    defaultEnabled: true,
  },
  {
    id: "safari_navigate",
    category: "safari",
    app: "Safari",
    iconType: "safari",
    name: "포트폴리오 외부 이동",
    condition: "Safari에서 외부 웹사이트로 이동할 때 팝업됩니다.",
    exampleTitle: "웹사이트 이동",
    defaultEnabled: true,
  },
  {
    id: "terminal_download",
    category: "system",
    app: "Terminal",
    iconType: "system",
    name: "파일 다운로드 코드 등록",
    condition: "Terminal에서 관리자가 다운로드 코드를 등록할 때 팝업됩니다.",
    exampleTitle: "다운로드 코드 등록 완료",
    defaultEnabled: true,
  },
  {
    id: "admin_auth",
    category: "system",
    app: "Findcategory",
    iconType: "findcategory",
    name: "관리자 인증",
    condition: "상단 메뉴바 또는 Messages에서 관리자 로그인/로그아웃 시 팝업됩니다.",
    exampleTitle: "관리자 로그인 완료",
    defaultEnabled: true,
  },
  {
    id: "settings_system",
    category: "settings",
    app: "Settings",
    iconType: "settings",
    name: "시스템 설정 변경",
    condition: "Settings에서 화면·사운드 설정을 변경할 때 팝업됩니다.",
    exampleTitle: "설정 변경",
    defaultEnabled: true,
  },
]

export function getDefaultNotificationTriggerSettings(): Record<NotificationTriggerId, boolean> {
  return NOTIFICATION_TRIGGER_CHART.reduce(
    (acc, item) => {
      acc[item.id] = item.defaultEnabled
      return acc
    },
    {} as Record<NotificationTriggerId, boolean>,
  )
}

export function getStoredNotificationTriggerSettings(): Record<NotificationTriggerId, boolean> {
  const defaults = getDefaultNotificationTriggerSettings()
  if (typeof window === "undefined") return defaults
  try {
    const raw = localStorage.getItem(NOTIFICATION_TRIGGER_SETTINGS_STORAGE_KEY)
    if (!raw) return defaults
    const parsed = JSON.parse(raw) as Partial<Record<NotificationTriggerId, boolean>>
    return {
      ...defaults,
      ...parsed,
    }
  } catch {
    return defaults
  }
}

export function saveNotificationTriggerSettings(
  settings: Record<NotificationTriggerId, boolean>,
): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(NOTIFICATION_TRIGGER_SETTINGS_STORAGE_KEY, JSON.stringify(settings))
    window.dispatchEvent(
      new CustomEvent(NOTIFICATION_TRIGGER_SETTINGS_UPDATED_EVENT, { detail: settings }),
    )
  } catch (err) {
    console.error("Failed to save notification trigger settings:", err)
  }
}

export function isNotificationTriggerEnabled(id: NotificationTriggerId | null): boolean {
  if (!id) return true
  const settings = getStoredNotificationTriggerSettings()
  return settings[id] !== false
}

export function inferNotificationTriggerId(payload: {
  app?: string
  title: string
}): NotificationTriggerId | null {
  const app = (payload.app || "").toLowerCase()
  const title = payload.title || ""

  if (title.includes("제작 문의")) return "inquiry_created"
  if (title.includes("관리자")) return "admin_auth"
  if (title.includes("다운로드 코드")) return "terminal_download"
  if (app === "messages" && title.includes("메시지 전송")) return "message_sent"
  if (app === "messages") return "message_reply"
  if (app === "notes" && title.includes("삭제")) return "note_deleted"
  if (app === "notes") return "note_created"
  if (app === "safari" && title.includes("웹사이트 이동")) return "safari_navigate"
  if (app === "settings") return "settings_system"

  return null
}

export function getStoredNotificationPreferences(): NotificationPreferences {
  if (typeof window === "undefined") return DEFAULT_NOTIFICATION_PREFERENCES
  try {
    const raw = localStorage.getItem(NOTIFICATION_PREFERENCES_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      return {
        ...DEFAULT_NOTIFICATION_PREFERENCES,
        ...parsed,
      }
    }
  } catch {}
  return DEFAULT_NOTIFICATION_PREFERENCES
}

export function saveNotificationPreferences(prefs: NotificationPreferences): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(NOTIFICATION_PREFERENCES_STORAGE_KEY, JSON.stringify(prefs))
    window.dispatchEvent(new CustomEvent(NOTIFICATION_PREFERENCES_UPDATED_EVENT, { detail: prefs }))
    window.dispatchEvent(new Event("storage"))
  } catch (err) {
    console.error("Failed to save notification preferences:", err)
  }
}
