import crypto from "crypto"
import fs from "fs/promises"
import path from "path"
import {
  generateClientAccessToken,
  hashClientAccessToken,
} from "@/lib/admin-session"
import {
  BUDGET_RANGE_LABELS,
  PROJECT_TYPE_LABELS,
  type InquiryBudgetRange,
  type InquiryProjectType,
} from "@/lib/validations/inquiry"
import {
  THREAD_STATUS_LABELS,
  type ChatMessageRecord,
  type ChatSenderRole,
  type ChatThreadPublic,
  type ChatThreadStatus,
  type ChatThreadStored,
} from "@/lib/validations/messages"

interface LocalStoreShape {
  threads: ChatThreadStored[]
  messages: ChatMessageRecord[]
}

const LOCAL_STORE_PATH = path.join(process.cwd(), ".data", "chat-store.json")

const globalForChatStore = globalThis as unknown as {
  __findcategoryChatStore?: LocalStoreShape
}

function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL?.trim()
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (!url || !key) return null
  return {
    baseUrl: url.replace(/\/$/, ""),
    key,
    threadsTable: process.env.SUPABASE_CHAT_THREADS_TABLE?.trim() || "chat_threads",
    messagesTable: process.env.SUPABASE_CHAT_MESSAGES_TABLE?.trim() || "chat_messages",
  }
}

export function toPublicThread(thread: ChatThreadStored): ChatThreadPublic {
  const { accessTokenHash: _hidden, ...publicFields } = thread
  return publicFields
}

async function readLocalStore(): Promise<LocalStoreShape> {
  if (globalForChatStore.__findcategoryChatStore) {
    return globalForChatStore.__findcategoryChatStore
  }
  try {
    const raw = await fs.readFile(LOCAL_STORE_PATH, "utf-8")
    const parsed = JSON.parse(raw) as Partial<LocalStoreShape>
    const store: LocalStoreShape = {
      threads: Array.isArray(parsed.threads) ? parsed.threads : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
    }
    globalForChatStore.__findcategoryChatStore = store
    return store
  } catch {
    const empty: LocalStoreShape = { threads: [], messages: [] }
    globalForChatStore.__findcategoryChatStore = empty
    return empty
  }
}

async function writeLocalStore(store: LocalStoreShape): Promise<void> {
  globalForChatStore.__findcategoryChatStore = store
  try {
    await fs.mkdir(path.dirname(LOCAL_STORE_PATH), { recursive: true })
    await fs.writeFile(LOCAL_STORE_PATH, JSON.stringify(store, null, 2), "utf-8")
  } catch {
    // Serverless read-only filesystem fallback: keep in-memory store
  }
}

function mapSupabaseThreadRow(row: Record<string, unknown>): ChatThreadStored {
  return {
    id: String(row.id),
    inquiryId: String(row.inquiry_id),
    accessTokenHash: String(row.access_token_hash || ""),
    clientName: String(row.client_name || ""),
    clientCompany: row.client_company ? String(row.client_company) : undefined,
    clientEmail: String(row.client_email || ""),
    clientPhone: row.client_phone ? String(row.client_phone) : undefined,
    projectType: (row.project_type as InquiryProjectType) || "ai-web",
    budgetRange: (row.budget_range as InquiryBudgetRange) || "undecided",
    selectedPlan: row.selected_plan ? String(row.selected_plan) : undefined,
    referenceUrl: row.reference_url ? String(row.reference_url) : undefined,
    initialSummary: String(row.initial_summary || ""),
    status: (row.status as ChatThreadStatus) || "new",
    unreadByAdmin: Number(row.unread_by_admin || 0),
    unreadByClient: Number(row.unread_by_client || 0),
    lastMessagePreview: String(row.last_message_preview || ""),
    lastMessageAt: String(row.last_message_at || row.created_at || new Date().toISOString()),
    createdAt: String(row.created_at || new Date().toISOString()),
  }
}

function mapSupabaseMessageRow(row: Record<string, unknown>): ChatMessageRecord {
  return {
    id: String(row.id),
    threadId: String(row.thread_id),
    senderRole: (row.sender_role as ChatSenderRole) || "client",
    senderName: String(row.sender_name || ""),
    content: String(row.content || ""),
    isRead: Boolean(row.is_read),
    createdAt: String(row.created_at || new Date().toISOString()),
  }
}

export interface CreateChatThreadInput {
  inquiryId: string
  clientName: string
  clientCompany?: string
  clientEmail: string
  clientPhone?: string
  projectType: InquiryProjectType
  serviceCategories?: string[]
  serviceSubcategories?: string[]
  budgetRange: InquiryBudgetRange
  targetDate?: string
  selectedPlan?: string
  referenceUrl?: string
  message: string
}

export async function createChatThread(input: CreateChatThreadInput): Promise<{
  thread: ChatThreadPublic
  accessToken: string
  messages: ChatMessageRecord[]
}> {
  const now = new Date().toISOString()
  const threadId = crypto.randomUUID()
  const accessToken = generateClientAccessToken()
  const accessTokenHash = hashClientAccessToken(accessToken)
  const preview =
    input.message.length > 90 ? `${input.message.slice(0, 90)}...` : input.message

  const serviceLabel =
    input.serviceCategories && input.serviceCategories.length > 0
      ? input.serviceCategories.join(" · ")
      : PROJECT_TYPE_LABELS[input.projectType]

  const storedThread: ChatThreadStored = {
    id: threadId,
    inquiryId: input.inquiryId,
    accessTokenHash,
    clientName: input.clientName,
    clientCompany: input.clientCompany,
    clientEmail: input.clientEmail,
    clientPhone: input.clientPhone,
    projectType: input.projectType,
    budgetRange: input.budgetRange,
    selectedPlan: input.selectedPlan,
    referenceUrl: input.referenceUrl,
    initialSummary: input.message,
    status: "new",
    unreadByAdmin: 1,
    unreadByClient: 0,
    lastMessagePreview: preview,
    lastMessageAt: now,
    createdAt: now,
  }

  const systemSummaryText = `1:1 제작 상담방이 개설되었습니다 · ${serviceLabel} (${BUDGET_RANGE_LABELS[input.budgetRange]})`

  const structuredBriefLines = [
    input.serviceCategories && input.serviceCategories.length > 0
      ? `• 선택 서비스: ${input.serviceCategories.join(", ")}`
      : null,
    input.serviceSubcategories && input.serviceSubcategories.length > 0
      ? `• 세부 분야: ${input.serviceSubcategories.join(", ")}`
      : null,
    input.targetDate ? `• 목표 완료일: ${input.targetDate}` : null,
    input.referenceUrl ? `• 참고 링크: ${input.referenceUrl}` : null,
  ].filter((line): line is string => line !== null)

  const firstMessageBody =
    structuredBriefLines.length > 0
      ? `${structuredBriefLines.join("\n")}\n\n${input.message}`
      : input.message

  const systemMsg: ChatMessageRecord = {
    id: crypto.randomUUID(),
    threadId,
    senderRole: "system",
    senderName: "System",
    content: systemSummaryText,
    isRead: true,
    createdAt: now,
  }

  const firstClientMsg: ChatMessageRecord = {
    id: crypto.randomUUID(),
    threadId,
    senderRole: "client",
    senderName: input.clientName,
    content: firstMessageBody,
    isRead: false,
    createdAt: new Date(Date.now() + 10).toISOString(),
  }

  const supa = getSupabaseConfig()
  if (supa) {
    const threadRes = await fetch(`${supa.baseUrl}/rest/v1/${supa.threadsTable}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: supa.key,
        Authorization: `Bearer ${supa.key}`,
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        id: storedThread.id,
        inquiry_id: storedThread.inquiryId,
        access_token_hash: storedThread.accessTokenHash,
        client_name: storedThread.clientName,
        client_company: storedThread.clientCompany || null,
        client_email: storedThread.clientEmail,
        client_phone: storedThread.clientPhone || null,
        project_type: storedThread.projectType,
        budget_range: storedThread.budgetRange,
        selected_plan: storedThread.selectedPlan || null,
        reference_url: storedThread.referenceUrl || null,
        initial_summary: storedThread.initialSummary,
        status: storedThread.status,
        unread_by_admin: storedThread.unreadByAdmin,
        unread_by_client: storedThread.unreadByClient,
        last_message_preview: storedThread.lastMessagePreview,
        last_message_at: storedThread.lastMessageAt,
        created_at: storedThread.createdAt,
      }),
    })

    if (threadRes.ok) {
      await fetch(`${supa.baseUrl}/rest/v1/${supa.messagesTable}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: supa.key,
          Authorization: `Bearer ${supa.key}`,
          Prefer: "return=minimal",
        },
        body: JSON.stringify([
          {
            id: systemMsg.id,
            thread_id: systemMsg.threadId,
            sender_role: systemMsg.senderRole,
            sender_name: systemMsg.senderName,
            content: systemMsg.content,
            is_read: systemMsg.isRead,
            created_at: systemMsg.createdAt,
          },
          {
            id: firstClientMsg.id,
            thread_id: firstClientMsg.threadId,
            sender_role: firstClientMsg.senderRole,
            sender_name: firstClientMsg.senderName,
            content: firstClientMsg.content,
            is_read: firstClientMsg.isRead,
            created_at: firstClientMsg.createdAt,
          },
        ]),
      })
      return {
        thread: toPublicThread(storedThread),
        accessToken,
        messages: [systemMsg, firstClientMsg],
      }
    }
    console.error("[ChatStorage] Supabase createThread failed, falling back:", threadRes.status)
  }

  const store = await readLocalStore()
  store.threads.unshift(storedThread)
  store.messages.push(systemMsg, firstClientMsg)
  await writeLocalStore(store)

  return {
    thread: toPublicThread(storedThread),
    accessToken,
    messages: [systemMsg, firstClientMsg],
  }
}

export async function listChatThreads(options?: {
  status?: ChatThreadStatus | "all"
  query?: string
}): Promise<ChatThreadPublic[]> {
  const supa = getSupabaseConfig()
  let threads: ChatThreadStored[] = []

  if (supa) {
    try {
      const res = await fetch(
        `${supa.baseUrl}/rest/v1/${supa.threadsTable}?select=*&order=last_message_at.desc`,
        {
          headers: {
            apikey: supa.key,
            Authorization: `Bearer ${supa.key}`,
          },
          cache: "no-store",
        },
      )
      if (res.ok) {
        const rows = (await res.json()) as Record<string, unknown>[]
        threads = rows.map(mapSupabaseThreadRow)
      }
    } catch (err) {
      console.error("[ChatStorage] Supabase listThreads error:", err)
    }
  } else {
    const store = await readLocalStore()
    threads = [...store.threads].sort(
      (a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime(),
    )
  }

  const statusFilter = options?.status && options.status !== "all" ? options.status : null
  const q = options?.query?.trim().toLowerCase() || ""

  return threads
    .filter((t) => {
      if (statusFilter && t.status !== statusFilter) return false
      if (!q) return true
      return (
        t.clientName.toLowerCase().includes(q) ||
        (t.clientCompany || "").toLowerCase().includes(q) ||
        t.clientEmail.toLowerCase().includes(q) ||
        t.inquiryId.toLowerCase().includes(q) ||
        t.lastMessagePreview.toLowerCase().includes(q)
      )
    })
    .map(toPublicThread)
}

export async function getStoredThreadById(threadId: string): Promise<ChatThreadStored | null> {
  const supa = getSupabaseConfig()
  if (supa) {
    try {
      const res = await fetch(
        `${supa.baseUrl}/rest/v1/${supa.threadsTable}?id=eq.${encodeURIComponent(threadId)}&select=*&limit=1`,
        {
          headers: {
            apikey: supa.key,
            Authorization: `Bearer ${supa.key}`,
          },
          cache: "no-store",
        },
      )
      if (res.ok) {
        const rows = (await res.json()) as Record<string, unknown>[]
        return rows[0] ? mapSupabaseThreadRow(rows[0]) : null
      }
    } catch (err) {
      console.error("[ChatStorage] Supabase getThread error:", err)
    }
    return null
  }

  const store = await readLocalStore()
  return store.threads.find((t) => t.id === threadId) || null
}

export async function verifyAndRecoverClientThread(
  inquiryId: string,
  email: string,
): Promise<{ thread: ChatThreadPublic; accessToken: string } | null> {
  const targetInquiry = inquiryId.trim().toUpperCase()
  const targetEmail = email.trim().toLowerCase()

  const supa = getSupabaseConfig()
  if (supa) {
    try {
      const res = await fetch(
        `${supa.baseUrl}/rest/v1/${supa.threadsTable}?inquiry_id=eq.${encodeURIComponent(targetInquiry)}&select=*&limit=1`,
        {
          headers: {
            apikey: supa.key,
            Authorization: `Bearer ${supa.key}`,
          },
          cache: "no-store",
        },
      )
      if (!res.ok) return null
      const rows = (await res.json()) as Record<string, unknown>[]
      if (!rows[0]) return null
      const thread = mapSupabaseThreadRow(rows[0])
      if (thread.clientEmail.trim().toLowerCase() !== targetEmail) return null

      const freshToken = generateClientAccessToken()
      const freshHash = hashClientAccessToken(freshToken)
      await fetch(
        `${supa.baseUrl}/rest/v1/${supa.threadsTable}?id=eq.${encodeURIComponent(thread.id)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            apikey: supa.key,
            Authorization: `Bearer ${supa.key}`,
          },
          body: JSON.stringify({ access_token_hash: freshHash }),
        },
      )
      return { thread: toPublicThread(thread), accessToken: freshToken }
    } catch {
      return null
    }
  }

  const store = await readLocalStore()
  const found = store.threads.find(
    (t) =>
      t.inquiryId.trim().toUpperCase() === targetInquiry &&
      t.clientEmail.trim().toLowerCase() === targetEmail,
  )
  if (!found) return null

  const freshToken = generateClientAccessToken()
  found.accessTokenHash = hashClientAccessToken(freshToken)
  await writeLocalStore(store)
  return { thread: toPublicThread(found), accessToken: freshToken }
}

export async function getThreadMessages(threadId: string): Promise<ChatMessageRecord[]> {
  const supa = getSupabaseConfig()
  if (supa) {
    try {
      const res = await fetch(
        `${supa.baseUrl}/rest/v1/${supa.messagesTable}?thread_id=eq.${encodeURIComponent(threadId)}&select=*&order=created_at.asc`,
        {
          headers: {
            apikey: supa.key,
            Authorization: `Bearer ${supa.key}`,
          },
          cache: "no-store",
        },
      )
      if (res.ok) {
        const rows = (await res.json()) as Record<string, unknown>[]
        return rows.map(mapSupabaseMessageRow)
      }
    } catch (err) {
      console.error("[ChatStorage] Supabase getMessages error:", err)
    }
    return []
  }

  const store = await readLocalStore()
  return store.messages
    .filter((m) => m.threadId === threadId)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
}

export async function appendChatMessage(input: {
  threadId: string
  senderRole: ChatSenderRole
  senderName: string
  content: string
}): Promise<{ message: ChatMessageRecord; thread: ChatThreadPublic } | null> {
  const existing = await getStoredThreadById(input.threadId)
  if (!existing) return null

  const now = new Date().toISOString()
  const newMsg: ChatMessageRecord = {
    id: crypto.randomUUID(),
    threadId: input.threadId,
    senderRole: input.senderRole,
    senderName: input.senderName,
    content: input.content,
    isRead: input.senderRole === "system",
    createdAt: now,
  }

  const preview =
    input.content.length > 90 ? `${input.content.slice(0, 90)}...` : input.content

  const nextUnreadAdmin =
    input.senderRole === "client" ? existing.unreadByAdmin + 1 : 0
  const nextUnreadClient =
    input.senderRole === "admin" ? existing.unreadByClient + 1 : 0
  const nextStatus: ChatThreadStatus =
    input.senderRole === "admin" && existing.status === "new"
      ? "in_progress"
      : existing.status

  const supa = getSupabaseConfig()
  if (supa) {
    await fetch(`${supa.baseUrl}/rest/v1/${supa.messagesTable}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: supa.key,
        Authorization: `Bearer ${supa.key}`,
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        id: newMsg.id,
        thread_id: newMsg.threadId,
        sender_role: newMsg.senderRole,
        sender_name: newMsg.senderName,
        content: newMsg.content,
        is_read: newMsg.isRead,
        created_at: newMsg.createdAt,
      }),
    })

    await fetch(
      `${supa.baseUrl}/rest/v1/${supa.threadsTable}?id=eq.${encodeURIComponent(input.threadId)}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          apikey: supa.key,
          Authorization: `Bearer ${supa.key}`,
        },
        body: JSON.stringify({
          last_message_preview: preview,
          last_message_at: now,
          unread_by_admin: nextUnreadAdmin,
          unread_by_client: nextUnreadClient,
          status: nextStatus,
        }),
      },
    )

    return {
      message: newMsg,
      thread: toPublicThread({
        ...existing,
        lastMessagePreview: preview,
        lastMessageAt: now,
        unreadByAdmin: nextUnreadAdmin,
        unreadByClient: nextUnreadClient,
        status: nextStatus,
      }),
    }
  }

  const store = await readLocalStore()
  const threadRef = store.threads.find((t) => t.id === input.threadId)
  if (!threadRef) return null

  store.messages.push(newMsg)
  threadRef.lastMessagePreview = preview
  threadRef.lastMessageAt = now
  threadRef.unreadByAdmin = nextUnreadAdmin
  threadRef.unreadByClient = nextUnreadClient
  threadRef.status = nextStatus
  await writeLocalStore(store)

  return {
    message: newMsg,
    thread: toPublicThread(threadRef),
  }
}

export async function markThreadAsRead(
  threadId: string,
  reader: "admin" | "client",
): Promise<void> {
  const supa = getSupabaseConfig()
  if (supa) {
    const patchBody =
      reader === "admin" ? { unread_by_admin: 0 } : { unread_by_client: 0 }
    await fetch(
      `${supa.baseUrl}/rest/v1/${supa.threadsTable}?id=eq.${encodeURIComponent(threadId)}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          apikey: supa.key,
          Authorization: `Bearer ${supa.key}`,
        },
        body: JSON.stringify(patchBody),
      },
    )
    return
  }

  const store = await readLocalStore()
  const threadRef = store.threads.find((t) => t.id === threadId)
  if (!threadRef) return
  if (reader === "admin") {
    if (threadRef.unreadByAdmin === 0) return
    threadRef.unreadByAdmin = 0
  } else {
    if (threadRef.unreadByClient === 0) return
    threadRef.unreadByClient = 0
  }
  await writeLocalStore(store)
}

export async function updateChatThreadStatus(
  threadId: string,
  status: ChatThreadStatus,
): Promise<ChatThreadPublic | null> {
  const existing = await getStoredThreadById(threadId)
  if (!existing) return null

  const statusMsg: ChatMessageRecord = {
    id: crypto.randomUUID(),
    threadId,
    senderRole: "system",
    senderName: "System",
    content: `상담 상태가 '${THREAD_STATUS_LABELS[status]}'(으)로 변경되었습니다.`,
    isRead: true,
    createdAt: new Date().toISOString(),
  }

  const supa = getSupabaseConfig()
  if (supa) {
    await fetch(
      `${supa.baseUrl}/rest/v1/${supa.threadsTable}?id=eq.${encodeURIComponent(threadId)}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          apikey: supa.key,
          Authorization: `Bearer ${supa.key}`,
        },
        body: JSON.stringify({ status }),
      },
    )
    await fetch(`${supa.baseUrl}/rest/v1/${supa.messagesTable}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: supa.key,
        Authorization: `Bearer ${supa.key}`,
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        id: statusMsg.id,
        thread_id: statusMsg.threadId,
        sender_role: statusMsg.senderRole,
        sender_name: statusMsg.senderName,
        content: statusMsg.content,
        is_read: statusMsg.isRead,
        created_at: statusMsg.createdAt,
      }),
    })
    return toPublicThread({ ...existing, status })
  }

  const store = await readLocalStore()
  const threadRef = store.threads.find((t) => t.id === threadId)
  if (!threadRef) return null
  threadRef.status = status
  store.messages.push(statusMsg)
  await writeLocalStore(store)
  return toPublicThread(threadRef)
}

export async function deleteChatThread(threadId: string): Promise<boolean> {
  const supa = getSupabaseConfig()
  if (supa) {
    try {
      await fetch(
        `${supa.baseUrl}/rest/v1/${supa.messagesTable}?thread_id=eq.${encodeURIComponent(threadId)}`,
        {
          method: "DELETE",
          headers: {
            apikey: supa.key,
            Authorization: `Bearer ${supa.key}`,
          },
        },
      )
      const res = await fetch(
        `${supa.baseUrl}/rest/v1/${supa.threadsTable}?id=eq.${encodeURIComponent(threadId)}`,
        {
          method: "DELETE",
          headers: {
            apikey: supa.key,
            Authorization: `Bearer ${supa.key}`,
          },
        },
      )
      return res.ok
    } catch (err) {
      console.error("[ChatStorage] Supabase deleteThread error:", err)
      return false
    }
  }

  const store = await readLocalStore()
  const exists = store.threads.some((t) => t.id === threadId)
  if (!exists) return false

  store.threads = store.threads.filter((t) => t.id !== threadId)
  store.messages = store.messages.filter((m) => m.threadId !== threadId)
  await writeLocalStore(store)
  return true
}
