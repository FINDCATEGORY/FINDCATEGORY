"use client"

export interface ClientChatSession {
  threadId: string
  inquiryId: string
  accessToken: string
  clientName: string
  clientEmail: string
  clientCompany?: string
  createdAt: string
}

export const CLIENT_CHAT_SESSIONS_KEY = "findcategory_client_chat_sessions"
export const CLIENT_CHAT_SESSIONS_UPDATED_EVENT = "findcategory_client_chat_sessions_updated"

export function getClientChatSessions(): ClientChatSession[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(CLIENT_CHAT_SESSIONS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as ClientChatSession[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveClientChatSession(session: ClientChatSession): ClientChatSession[] {
  if (typeof window === "undefined") return []
  const current = getClientChatSessions()
  const updated = [
    session,
    ...current.filter((item) => item.threadId !== session.threadId),
  ].slice(0, 20)
  try {
    localStorage.setItem(CLIENT_CHAT_SESSIONS_KEY, JSON.stringify(updated))
    window.dispatchEvent(new CustomEvent(CLIENT_CHAT_SESSIONS_UPDATED_EVENT, { detail: updated }))
  } catch {}
  return updated
}

export function removeClientChatSession(threadId: string): ClientChatSession[] {
  if (typeof window === "undefined") return []
  const updated = getClientChatSessions().filter((item) => item.threadId !== threadId)
  try {
    localStorage.setItem(CLIENT_CHAT_SESSIONS_KEY, JSON.stringify(updated))
    window.dispatchEvent(new CustomEvent(CLIENT_CHAT_SESSIONS_UPDATED_EVENT, { detail: updated }))
  } catch {}
  return updated
}
