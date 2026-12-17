import crypto from "crypto"
import fs from "fs/promises"
import path from "path"
import {
  isDownloadExpired,
  type DownloadItemPublic,
  type DownloadItemStored,
  type DownloadSourceType,
} from "@/lib/validations/downloads"

interface DownloadLocalStoreShape {
  items: DownloadItemStored[]
}

interface SupabaseDownloadRow {
  id: string
  access_code: string
  download_code: string
  title: string
  description: string | null
  source_type: DownloadSourceType
  external_url: string | null
  download_count: number
  expires_at: string | null
  created_at: string
}

const DATA_DIR = path.join(process.cwd(), ".data")
const STORE_PATH = path.join(DATA_DIR, "downloads-store.json")
const UPLOADS_DIR = path.join(DATA_DIR, "uploads")

export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024 // 50MB

const globalForDownloadStore = globalThis as unknown as {
  __findcategoryDownloadStore?: DownloadLocalStoreShape
}

function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL?.trim()
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (!url || !key) return null
  return {
    baseUrl: url.replace(/\/$/, ""),
    key,
    table: process.env.SUPABASE_DOWNLOADS_TABLE?.trim() || "studio_downloads",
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

function mapSupabaseRow(row: SupabaseDownloadRow): DownloadItemStored {
  return {
    id: row.id,
    accessCode: row.access_code,
    downloadCode: row.download_code,
    title: row.title,
    description: row.description || undefined,
    sourceType: row.source_type || "url",
    externalUrl: row.external_url || undefined,
    downloadCount: Number(row.download_count || 0),
    expiresAt: row.expires_at || undefined,
    createdAt: row.created_at,
  }
}

export function normalizeAccessCode(raw: string): string {
  return raw.trim().toUpperCase()
}

export function toPublicDownloadItem(item: DownloadItemStored): DownloadItemPublic {
  return {
    id: item.id,
    downloadCode: item.accessCode,
    title: item.title,
    description: item.description,
    sourceType: item.sourceType,
    originalFileName: item.originalFileName,
    fileSize: item.fileSize,
    mimeType: item.mimeType,
    downloadCount: item.downloadCount,
    expiresAt: item.expiresAt,
    createdAt: item.createdAt,
  }
}

async function readLocalStore(): Promise<DownloadLocalStoreShape> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf-8")
    const parsed = JSON.parse(raw) as Partial<DownloadLocalStoreShape>
    const shape: DownloadLocalStoreShape = {
      items: Array.isArray(parsed.items) ? parsed.items : [],
    }
    globalForDownloadStore.__findcategoryDownloadStore = shape
    return shape
  } catch {
    if (globalForDownloadStore.__findcategoryDownloadStore) {
      return globalForDownloadStore.__findcategoryDownloadStore
    }
    const empty: DownloadLocalStoreShape = { items: [] }
    globalForDownloadStore.__findcategoryDownloadStore = empty
    return empty
  }
}

async function writeLocalStore(store: DownloadLocalStoreShape): Promise<void> {
  globalForDownloadStore.__findcategoryDownloadStore = store
  try {
    await fs.mkdir(DATA_DIR, { recursive: true })
    await fs.writeFile(STORE_PATH, JSON.stringify(store, null, 2), "utf-8")
  } catch {
    // Read-only filesystem fallback (kept in memory when Supabase is not configured)
  }
}

export async function listDownloadItems(): Promise<DownloadItemStored[]> {
  const cfg = getSupabaseConfig()
  if (cfg) {
    const res = await supabaseRequest<SupabaseDownloadRow[]>(
      `${cfg.table}?select=*&order=created_at.desc`,
    )
    if (res.ok && Array.isArray(res.data)) {
      return res.data.map(mapSupabaseRow)
    }
  }

  const store = await readLocalStore()
  return [...store.items].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )
}

export async function findDownloadByAccessCode(
  rawCode: string,
): Promise<{ item: DownloadItemStored | null; expired: boolean }> {
  const normalized = normalizeAccessCode(rawCode)
  const cfg = getSupabaseConfig()
  if (cfg) {
    const res = await supabaseRequest<SupabaseDownloadRow[]>(
      `${cfg.table}?select=*&access_code=eq.${encodeURIComponent(normalized)}&limit=1`,
    )
    if (res.ok && Array.isArray(res.data)) {
      const row = res.data[0]
      if (!row) return { item: null, expired: false }
      const item = mapSupabaseRow(row)
      return { item, expired: isDownloadExpired(item.expiresAt) }
    }
  }

  const store = await readLocalStore()
  const matched =
    store.items.find((item) => normalizeAccessCode(item.accessCode) === normalized) || null
  if (!matched) {
    return { item: null, expired: false }
  }
  if (isDownloadExpired(matched.expiresAt)) {
    return { item: matched, expired: true }
  }
  return { item: matched, expired: false }
}

export async function findDownloadByDownloadCode(
  rawDownloadCode: string,
): Promise<{ item: DownloadItemStored | null; expired: boolean }> {
  const normalized = rawDownloadCode.trim().toUpperCase()
  const cfg = getSupabaseConfig()
  if (cfg) {
    const enc = encodeURIComponent(normalized)
    const res = await supabaseRequest<SupabaseDownloadRow[]>(
      `${cfg.table}?select=*&or=(access_code.eq.${enc},download_code.eq.${enc})&limit=1`,
    )
    if (res.ok && Array.isArray(res.data)) {
      const row = res.data[0]
      if (!row) return { item: null, expired: false }
      const item = mapSupabaseRow(row)
      return { item, expired: isDownloadExpired(item.expiresAt) }
    }
  }

  const store = await readLocalStore()
  const matched =
    store.items.find(
      (item) =>
        normalizeAccessCode(item.accessCode) === normalized ||
        item.downloadCode.trim().toUpperCase() === normalized,
    ) || null
  if (!matched) {
    return { item: null, expired: false }
  }
  if (isDownloadExpired(matched.expiresAt)) {
    return { item: matched, expired: true }
  }
  return { item: matched, expired: false }
}

export async function createDownloadItem(input: {
  accessCode: string
  title: string
  description?: string
  sourceType: DownloadSourceType
  externalUrl?: string
  uploadedFile?: {
    buffer: Buffer
    originalFileName: string
    mimeType: string
  }
  expiresAt?: string
}): Promise<{ ok: true; item: DownloadItemStored } | { ok: false; error: string }> {
  const normalizedAccess = normalizeAccessCode(input.accessCode)
  const id = crypto.randomUUID()
  const createdAt = new Date().toISOString()

  const cfg = getSupabaseConfig()
  if (cfg && input.sourceType === "url") {
    const existing = await supabaseRequest<SupabaseDownloadRow[]>(
      `${cfg.table}?select=id&access_code=eq.${encodeURIComponent(normalizedAccess)}&limit=1`,
    )
    if (existing.ok && Array.isArray(existing.data) && existing.data.length > 0) {
      return { ok: false, error: `이미 등록된 액세스 코드입니다: ${normalizedAccess}` }
    }

    const rawUrl = (input.externalUrl || "").trim()
    const externalUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`
    const downloadCode = normalizedAccess

    const insertRes = await supabaseRequest<SupabaseDownloadRow[]>(cfg.table, {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        id,
        access_code: normalizedAccess,
        download_code: downloadCode,
        title: input.title.trim(),
        description: input.description?.trim() || null,
        source_type: "url",
        external_url: externalUrl,
        download_count: 0,
        expires_at: input.expiresAt?.trim() || null,
        created_at: createdAt,
      }),
    })

    if (insertRes.ok && Array.isArray(insertRes.data) && insertRes.data[0]) {
      return { ok: true, item: mapSupabaseRow(insertRes.data[0]) }
    }
    if (!insertRes.ok && insertRes.status === 409) {
      return { ok: false, error: `이미 등록된 액세스 코드입니다: ${normalizedAccess}` }
    }
    return {
      ok: false,
      error: "Supabase 저장 중 오류가 발생했습니다. studio_downloads 테이블 설정을 확인해 주세요.",
    }
  }

  const store = await readLocalStore()

  if (store.items.some((item) => normalizeAccessCode(item.accessCode) === normalizedAccess)) {
    return { ok: false, error: `이미 등록된 액세스 코드입니다: ${normalizedAccess}` }
  }

  const downloadCode = normalizedAccess

  let storedFileName: string | undefined
  let originalFileName: string | undefined
  let fileSize: number | undefined
  let mimeType: string | undefined
  let externalUrl: string | undefined

  if (input.sourceType === "upload") {
    if (!input.uploadedFile) {
      return { ok: false, error: "업로드할 파일을 선택해 주세요." }
    }
    const ext = path.extname(input.uploadedFile.originalFileName).replace(/[^a-zA-Z0-9.]/g, "")
    storedFileName = `${id}${ext}`
    originalFileName = path.basename(input.uploadedFile.originalFileName)
    fileSize = input.uploadedFile.buffer.byteLength
    mimeType = input.uploadedFile.mimeType || "application/octet-stream"

    await fs.mkdir(UPLOADS_DIR, { recursive: true })
    await fs.writeFile(path.join(UPLOADS_DIR, storedFileName), input.uploadedFile.buffer)
  } else {
    const rawUrl = (input.externalUrl || "").trim()
    externalUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`
  }

  const item: DownloadItemStored = {
    id,
    accessCode: normalizedAccess,
    downloadCode,
    title: input.title.trim(),
    description: input.description?.trim() || undefined,
    sourceType: input.sourceType,
    storedFileName,
    originalFileName,
    fileSize,
    mimeType,
    externalUrl,
    downloadCount: 0,
    expiresAt: input.expiresAt?.trim() || undefined,
    createdAt,
  }

  store.items.unshift(item)
  await writeLocalStore(store)
  return { ok: true, item }
}

export async function deleteDownloadItem(id: string): Promise<boolean> {
  const cfg = getSupabaseConfig()
  if (cfg) {
    const res = await supabaseRequest<SupabaseDownloadRow[]>(
      `${cfg.table}?id=eq.${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        headers: { Prefer: "return=representation" },
      },
    )
    if (res.ok) {
      return Array.isArray(res.data) && res.data.length > 0
    }
  }

  const store = await readLocalStore()
  const target = store.items.find((item) => item.id === id)
  if (!target) return false

  store.items = store.items.filter((item) => item.id !== id)
  await writeLocalStore(store)

  if (target.sourceType === "upload" && target.storedFileName) {
    const safeName = path.basename(target.storedFileName)
    try {
      await fs.unlink(path.join(UPLOADS_DIR, safeName))
    } catch {
      // Ignore if file already removed
    }
  }
  return true
}

export async function incrementDownloadCount(id: string): Promise<void> {
  const cfg = getSupabaseConfig()
  if (cfg) {
    const current = await supabaseRequest<Array<{ download_count: number }>>(
      `${cfg.table}?select=download_count&id=eq.${encodeURIComponent(id)}&limit=1`,
    )
    if (current.ok && Array.isArray(current.data) && current.data[0]) {
      const nextCount = Number(current.data[0].download_count || 0) + 1
      await supabaseRequest(`${cfg.table}?id=eq.${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({ download_count: nextCount }),
      })
      return
    }
  }

  const store = await readLocalStore()
  const target = store.items.find((item) => item.id === id)
  if (!target) return
  target.downloadCount = (target.downloadCount || 0) + 1
  await writeLocalStore(store)
}

export async function readUploadedFileBuffer(storedFileName: string): Promise<Buffer | null> {
  const safeName = path.basename(storedFileName)
  if (!safeName || safeName !== storedFileName) return null
  try {
    return await fs.readFile(path.join(UPLOADS_DIR, safeName))
  } catch {
    return null
  }
}
