import crypto from "crypto"
import fs from "fs/promises"
import path from "path"
import {
  WIP_PROJECTS,
  type WipDraftImage,
  type WipNoteEntry,
  type WipProgressStep,
  type WipProject,
  type WipStatus,
} from "@/data/wip-projects"

interface WipLocalStoreShape {
  items: WipProject[]
}

interface SupabaseWipRow {
  id: string
  title: string
  client_name: string
  category: string
  status: WipStatus
  progress: number
  updated_at: string
  summary: string
  password: string
  steps: WipProgressStep[] | null
  images: WipDraftImage[] | null
  notes: WipNoteEntry[] | null
  preview_url: string | null
  created_at?: string
}

const DATA_DIR = path.join(process.cwd(), ".data")
const STORE_PATH = path.join(DATA_DIR, "wip-projects.json")

const globalForWipStore = globalThis as unknown as {
  __findcategoryWipStore?: WipLocalStoreShape
}

const VALID_STATUSES: WipStatus[] = [
  "기획 중",
  "시안 제작 중",
  "피드백 반영 중",
  "최종 검수 중",
]

function formatTodayDot(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, "0")
  const d = String(now.getDate()).padStart(2, "0")
  return `${y}.${m}.${d}`
}

function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL?.trim()
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (!url || !key) return null
  return {
    baseUrl: url.replace(/\/$/, ""),
    key,
    table: process.env.SUPABASE_WIP_TABLE?.trim() || "studio_wip_projects",
  }
}

async function supabaseRequest<T>(
  pathWithQuery: string,
  init: RequestInit = {},
): Promise<{ ok: true; data: T } | { ok: false; status: number; message: string }> {
  const cfg = getSupabaseConfig()
  if (!cfg) {
    return { ok: false, status: 500, message: "Supabase not configured" }
  }
  const headers = new Headers(init.headers)
  headers.set("apikey", cfg.key)
  headers.set("Authorization", `Bearer ${cfg.key}`)
  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json")
  }

  try {
    const res = await fetch(`${cfg.baseUrl}/rest/v1/${pathWithQuery}`, {
      ...init,
      headers,
      cache: "no-store",
    })
    const text = await res.text()
    if (!res.ok) {
      return { ok: false, status: res.status, message: text || `HTTP ${res.status}` }
    }
    const data = text ? (JSON.parse(text) as T) : (null as T)
    return { ok: true, data }
  } catch (err) {
    return {
      ok: false,
      status: 500,
      message: err instanceof Error ? err.message : "Supabase network error",
    }
  }
}

function mapSupabaseRow(row: SupabaseWipRow): WipProject {
  return {
    id: row.id,
    title: row.title,
    clientName: row.client_name,
    category: row.category,
    status: VALID_STATUSES.includes(row.status) ? row.status : "시안 제작 중",
    progress: Math.max(0, Math.min(100, Number(row.progress) || 0)),
    updatedAt: row.updated_at || formatTodayDot(),
    summary: row.summary || "",
    password: row.password || "",
    steps: Array.isArray(row.steps) ? row.steps : [],
    images: Array.isArray(row.images) ? row.images : [],
    notes: Array.isArray(row.notes) ? row.notes : [],
    previewUrl: row.preview_url || undefined,
  }
}

function toSupabasePayload(project: WipProject): SupabaseWipRow {
  return {
    id: project.id,
    title: project.title,
    client_name: project.clientName,
    category: project.category,
    status: project.status,
    progress: project.progress,
    updated_at: project.updatedAt,
    summary: project.summary,
    password: project.password,
    steps: project.steps,
    images: project.images,
    notes: project.notes,
    preview_url: project.previewUrl || null,
  }
}

function cloneSeedProjects(): WipProject[] {
  return WIP_PROJECTS.map((p) => ({
    ...p,
    steps: p.steps.map((s) => ({ ...s })),
    images: p.images.map((img) => ({ ...img })),
    notes: p.notes.map((n) => ({ ...n })),
  }))
}

async function readLocalStore(): Promise<WipLocalStoreShape> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf-8")
    const parsed = JSON.parse(raw) as Partial<WipLocalStoreShape>
    if (Array.isArray(parsed.items)) {
      const shape: WipLocalStoreShape = { items: parsed.items }
      globalForWipStore.__findcategoryWipStore = shape
      return shape
    }
  } catch {
    // Store file not yet created — seed from WIP_PROJECTS
  }

  if (globalForWipStore.__findcategoryWipStore) {
    return globalForWipStore.__findcategoryWipStore
  }

  const seeded: WipLocalStoreShape = { items: cloneSeedProjects() }
  await writeLocalStore(seeded)
  return seeded
}

async function writeLocalStore(store: WipLocalStoreShape): Promise<void> {
  globalForWipStore.__findcategoryWipStore = store
  try {
    await fs.mkdir(DATA_DIR, { recursive: true })
    await fs.writeFile(STORE_PATH, JSON.stringify(store, null, 2), "utf-8")
  } catch {
    // Read-only filesystem fallback (kept in memory)
  }
}

export interface WipProjectInput {
  title: string
  clientName: string
  category: string
  status: WipStatus
  progress: number
  summary: string
  password: string
  updatedAt?: string
  steps?: WipProgressStep[]
  images?: WipDraftImage[]
  notes?: WipNoteEntry[]
  previewUrl?: string
}

export function sanitizeWipInput(
  raw: Record<string, unknown>,
  fallback?: WipProject,
): { ok: true; data: WipProjectInput } | { ok: false; error: string } {
  const title =
    typeof raw.title === "string" ? raw.title.trim() : fallback?.title ?? ""
  const clientName =
    typeof raw.clientName === "string"
      ? raw.clientName.trim()
      : fallback?.clientName ?? ""
  const category =
    typeof raw.category === "string"
      ? raw.category.trim()
      : fallback?.category ?? "BRAND IDENTITY"
  const rawStatus =
    typeof raw.status === "string" ? (raw.status.trim() as WipStatus) : fallback?.status
  const status: WipStatus =
    rawStatus && VALID_STATUSES.includes(rawStatus) ? rawStatus : "시안 제작 중"

  const rawProgress =
    raw.progress !== undefined ? Number(raw.progress) : fallback?.progress ?? 0
  const progress = Number.isFinite(rawProgress)
    ? Math.max(0, Math.min(100, Math.round(rawProgress)))
    : 0

  const summary =
    typeof raw.summary === "string" ? raw.summary.trim() : fallback?.summary ?? ""
  const password =
    typeof raw.password === "string"
      ? raw.password.trim()
      : fallback?.password ?? ""
  const updatedAt =
    typeof raw.updatedAt === "string" && raw.updatedAt.trim()
      ? raw.updatedAt.trim()
      : formatTodayDot()

  const previewUrl =
    typeof raw.previewUrl === "string"
      ? raw.previewUrl.trim() || undefined
      : fallback?.previewUrl

  if (!title) {
    return { ok: false, error: "프로젝트 제목을 입력해 주세요." }
  }
  if (!password) {
    return { ok: false, error: "작업물 패스워드를 입력해 주세요." }
  }

  const steps: WipProgressStep[] = Array.isArray(raw.steps)
    ? raw.steps
        .map((s): WipProgressStep | null => {
          const obj = s as Record<string, unknown>
          const label = typeof obj?.label === "string" ? obj.label.trim() : ""
          const state: WipProgressStep["state"] =
            obj?.state === "done" || obj?.state === "current" || obj?.state === "upcoming"
              ? obj.state
              : "upcoming"
          const date = typeof obj?.date === "string" ? obj.date.trim() || undefined : undefined
          return label ? { label, state, date } : null
        })
        .filter((x): x is WipProgressStep => x !== null)
    : fallback?.steps ?? []

  const images: WipDraftImage[] = Array.isArray(raw.images)
    ? raw.images
        .map((img, idx): WipDraftImage | null => {
          const obj = img as Record<string, unknown>
          const imageUrl = typeof obj?.imageUrl === "string" ? obj.imageUrl.trim() : ""
          const imgTitle = typeof obj?.title === "string" ? obj.title.trim() : ""
          if (!imageUrl) return null
          return {
            id:
              typeof obj?.id === "string" && obj.id.trim()
                ? obj.id.trim()
                : `draft-${Date.now()}-${idx}`,
            title: imgTitle || `시안 ${idx + 1}`,
            version:
              typeof obj?.version === "string" ? obj.version.trim() || undefined : undefined,
            imageUrl,
            caption:
              typeof obj?.caption === "string" ? obj.caption.trim() || undefined : undefined,
            updatedAt:
              typeof obj?.updatedAt === "string" && obj.updatedAt.trim()
                ? obj.updatedAt.trim()
                : updatedAt,
          }
        })
        .filter((x): x is WipDraftImage => x !== null)
    : fallback?.images ?? []

  const notes: WipNoteEntry[] = Array.isArray(raw.notes)
    ? raw.notes
        .map((n, idx): WipNoteEntry | null => {
          const obj = n as Record<string, unknown>
          const noteTitle = typeof obj?.title === "string" ? obj.title.trim() : ""
          const content = typeof obj?.content === "string" ? obj.content.trim() : ""
          if (!noteTitle && !content) return null
          return {
            id:
              typeof obj?.id === "string" && obj.id.trim()
                ? obj.id.trim()
                : `note-${Date.now()}-${idx}`,
            date:
              typeof obj?.date === "string" && obj.date.trim()
                ? obj.date.trim()
                : updatedAt,
            tag: typeof obj?.tag === "string" ? obj.tag.trim() || undefined : undefined,
            title: noteTitle || "진행 메모",
            content,
          }
        })
        .filter((x): x is WipNoteEntry => x !== null)
    : fallback?.notes ?? []

  return {
    ok: true,
    data: {
      title,
      clientName: clientName || "클라이언트",
      category: category || "BRAND IDENTITY",
      status,
      progress,
      summary,
      password,
      updatedAt,
      steps,
      images,
      notes,
      previewUrl,
    },
  }
}

export async function listWipProjects(): Promise<WipProject[]> {
  const cfg = getSupabaseConfig()
  if (cfg) {
    const res = await supabaseRequest<SupabaseWipRow[]>(
      `${cfg.table}?select=*&order=created_at.desc`,
    )
    if (res.ok && Array.isArray(res.data)) {
      if (res.data.length > 0) {
        return res.data.map(mapSupabaseRow)
      }
      // If table exists and is empty, return empty array
      return []
    }
  }

  const store = await readLocalStore()
  return store.items
}

export async function getWipProjectById(id: string): Promise<WipProject | null> {
  const normalizedId = id.trim()
  if (!normalizedId) return null

  const cfg = getSupabaseConfig()
  if (cfg) {
    const res = await supabaseRequest<SupabaseWipRow[]>(
      `${cfg.table}?select=*&id=eq.${encodeURIComponent(normalizedId)}&limit=1`,
    )
    if (res.ok && Array.isArray(res.data)) {
      return res.data[0] ? mapSupabaseRow(res.data[0]) : null
    }
  }

  const store = await readLocalStore()
  return store.items.find((item) => item.id === normalizedId) || null
}

export async function createWipProject(input: WipProjectInput): Promise<WipProject> {
  const id = `wip-${crypto.randomBytes(4).toString("hex")}`
  const created: WipProject = {
    id,
    title: input.title,
    clientName: input.clientName,
    category: input.category,
    status: input.status,
    progress: input.progress,
    updatedAt: input.updatedAt || formatTodayDot(),
    summary: input.summary,
    password: input.password,
    steps: input.steps ?? [],
    images: input.images ?? [],
    notes: input.notes ?? [],
    previewUrl: input.previewUrl,
  }

  const cfg = getSupabaseConfig()
  if (cfg) {
    const res = await supabaseRequest<SupabaseWipRow[]>(cfg.table, {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(toSupabasePayload(created)),
    })
    if (res.ok && Array.isArray(res.data) && res.data[0]) {
      return mapSupabaseRow(res.data[0])
    }
  }

  const store = await readLocalStore()
  const next: WipLocalStoreShape = { items: [created, ...store.items] }
  await writeLocalStore(next)
  return created
}

export async function updateWipProject(
  id: string,
  input: WipProjectInput,
): Promise<WipProject | null> {
  const existing = await getWipProjectById(id)
  if (!existing) return null

  const updated: WipProject = {
    id: existing.id,
    title: input.title,
    clientName: input.clientName,
    category: input.category,
    status: input.status,
    progress: input.progress,
    updatedAt: input.updatedAt || formatTodayDot(),
    summary: input.summary,
    password: input.password,
    steps: input.steps ?? existing.steps,
    images: input.images ?? existing.images,
    notes: input.notes ?? existing.notes,
    previewUrl: input.previewUrl,
  }

  const cfg = getSupabaseConfig()
  if (cfg) {
    const res = await supabaseRequest<SupabaseWipRow[]>(
      `${cfg.table}?id=eq.${encodeURIComponent(existing.id)}`,
      {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify(toSupabasePayload(updated)),
      },
    )
    if (res.ok && Array.isArray(res.data) && res.data[0]) {
      return mapSupabaseRow(res.data[0])
    }
  }

  const store = await readLocalStore()
  const nextItems = store.items.map((item) => (item.id === existing.id ? updated : item))
  await writeLocalStore({ items: nextItems })
  return updated
}

export async function deleteWipProject(id: string): Promise<boolean> {
  const normalizedId = id.trim()
  if (!normalizedId) return false

  const cfg = getSupabaseConfig()
  if (cfg) {
    const res = await supabaseRequest<SupabaseWipRow[]>(
      `${cfg.table}?id=eq.${encodeURIComponent(normalizedId)}`,
      {
        method: "DELETE",
        headers: { Prefer: "return=representation" },
      },
    )
    if (res.ok && Array.isArray(res.data)) {
      return res.data.length > 0
    }
  }

  const store = await readLocalStore()
  const exists = store.items.some((item) => item.id === normalizedId)
  if (!exists) return false
  await writeLocalStore({
    items: store.items.filter((item) => item.id !== normalizedId),
  })
  return true
}
