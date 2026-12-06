"use client"

import {
  showNotification,
  type NotificationAppType,
} from "@/components/NotificationBanner"
import type { NotificationTriggerId } from "@/lib/notification-triggers"

export {
  type NotificationPreferences,
  NOTIFICATION_PREFERENCES_STORAGE_KEY,
  NOTIFICATION_PREFERENCES_UPDATED_EVENT,
  DEFAULT_NOTIFICATION_PREFERENCES,
  getStoredNotificationPreferences,
  saveNotificationPreferences,
} from "@/lib/notification-triggers"

export interface NotificationTemplate {
  id: string
  label: string
  category: "system" | "finder" | "safari" | "messages" | "notes"
  app: string
  title: string
  message: string
  iconType: NotificationAppType
  description: string
  variablesHelp?: string
}

export const NOTIFICATION_TEMPLATES_STORAGE_KEY = "findcategory_notification_templates"
export const NOTIFICATION_TEMPLATES_UPDATED_EVENT = "findcategory_notification_templates_updated"

export const DEFAULT_NOTIFICATION_TEMPLATES: NotificationTemplate[] = [
  {
    id: "inquiry_created",
    label: "제작 문의 접수 알림",
    category: "finder",
    app: "Finder",
    title: "제작 문의가 접수되었습니다",
    message: "서비스 의뢰가 정상적으로 접수되어 전용 1:1 상담방이 개설되었습니다.",
    iconType: "finder",
    description: "Finder 제작 문의 설문을 제출했을 때 표시되는 알림입니다.",
  },
  {
    id: "message_sent",
    label: "1:1 상담 메시지 전송 알림",
    category: "messages",
    app: "Messages",
    title: "메시지 전송 완료",
    message: "{text}",
    iconType: "messages",
    description: "Messages 1:1 상담방에서 메시지를 전송했을 때 발생합니다.",
    variablesHelp: "{text} : 전송된 메시지 본문",
  },
  {
    id: "note_created",
    label: "새 소식/메모 생성 알림",
    category: "notes",
    app: "Notes",
    title: "새로운 메모 생성",
    message: "새로운 메모가 생성되어 편집할 수 있습니다.",
    iconType: "notes",
    description: "Notes 앱에서 새로운 소식 또는 메모를 생성했을 때 발생합니다.",
  },
]

export function getStoredNotificationTemplates(): NotificationTemplate[] {
  if (typeof window === "undefined") return DEFAULT_NOTIFICATION_TEMPLATES
  try {
    const raw = localStorage.getItem(NOTIFICATION_TEMPLATES_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) {
        return DEFAULT_NOTIFICATION_TEMPLATES.map((def) => {
          const custom = parsed.find((p: NotificationTemplate) => p.id === def.id)
          return custom ? { ...def, ...custom } : def
        })
      }
    }
  } catch {}
  return DEFAULT_NOTIFICATION_TEMPLATES
}

export function saveNotificationTemplates(templates: NotificationTemplate[]): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(NOTIFICATION_TEMPLATES_STORAGE_KEY, JSON.stringify(templates))
    window.dispatchEvent(new CustomEvent(NOTIFICATION_TEMPLATES_UPDATED_EVENT, { detail: templates }))
    window.dispatchEvent(new Event("storage"))
  } catch (err) {
    console.error("Failed to save notification templates:", err)
  }
}

export function updateNotificationTemplate(
  id: string,
  updates: Partial<Pick<NotificationTemplate, "title" | "message" | "app" | "iconType">>
): NotificationTemplate[] {
  const current = getStoredNotificationTemplates()
  const updated = current.map((t) => (t.id === id ? { ...t, ...updates } : t))
  saveNotificationTemplates(updated)
  return updated
}

export function resetNotificationTemplates(): NotificationTemplate[] {
  saveNotificationTemplates(DEFAULT_NOTIFICATION_TEMPLATES)
  return DEFAULT_NOTIFICATION_TEMPLATES
}

export function renderNotificationTemplate(
  template: NotificationTemplate,
  variables: Record<string, string> = {}
): { title: string; message: string; app: string; iconType: NotificationAppType } {
  let title = template.title
  let message = template.message

  for (const [key, val] of Object.entries(variables)) {
    title = title.replaceAll(`{${key}}`, val)
    message = message.replaceAll(`{${key}}`, val)
  }

  return {
    title,
    message,
    app: template.app,
    iconType: template.iconType,
  }
}

export function triggerTemplateNotification(
  templateId: string,
  variables: Record<string, string> = {},
  fallback?: { title?: string; message?: string; app?: string; iconType?: NotificationAppType }
): void {
  const templates = getStoredNotificationTemplates()
  const tmpl =
    templates.find((t) => t.id === templateId) ||
    DEFAULT_NOTIFICATION_TEMPLATES.find((t) => t.id === templateId)

  const validTriggerIds = new Set<string>([
    "inquiry_created",
    "message_sent",
    "message_reply",
    "note_created",
    "note_deleted",
    "safari_navigate",
    "terminal_download",
    "admin_auth",
    "settings_system",
  ])
  const triggerId = validTriggerIds.has(templateId)
    ? (templateId as NotificationTriggerId)
    : undefined

  if (tmpl) {
    const rendered = renderNotificationTemplate(tmpl, variables)
    showNotification({
      app: rendered.app,
      title: rendered.title,
      message: rendered.message,
      iconType: rendered.iconType,
      triggerId,
    })
  } else if (fallback?.title) {
    showNotification({
      app: fallback.app || "Findcategory",
      title: fallback.title,
      message: fallback.message || "",
      iconType: fallback.iconType || "findcategory",
      triggerId,
    })
  }
}
