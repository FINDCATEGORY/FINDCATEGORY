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

const DATA_DIR = path.join(process.cwd(), ".data")
const STORE_PATH = path.join(DATA_DIR, "downloads-store.json")
const UPLOADS_DIR = path.join(DATA_DIR, "uploads")

export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024 // 50MB

function generateDownloadCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  const pick = (len: number) => {
    const bytes = crypto.randomBytes(len)
    let out = ""
    for (let i = 0; i < len; i += 1) {
      out += alphabet[bytes[i] % alphabet.length]
    }
    return out
  }
  return `DL-${pick(4)}-${pick(4)}`
}

export function normalizeAccessCode(raw: string): string {
  return raw.trim().toUpperCase()
}

export function toPublicDownloadItem(item: DownloadItemStored): DownloadItemPublic {
  return {
    id: item.id,
    downloadCode: item.downloadCode,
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

async function readStore(): Promise<DownloadLocalStoreShape> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf-8")
    const parsed = JSON.parse(raw) as Partial<DownloadLocalStoreShape>
    return {
      items: Array.isArray(parsed.items) ? parsed.items : [],
    }
  } catch {
    return { items: [] }
  }
}

async function writeStore(store: DownloadLocalStoreShape): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true })
  await fs.writeFile(STORE_PATH, JSON.stringify(store, null, 2), "utf-8")
}

export async function listDownloadItems(): Promise<DownloadItemStored[]> {
  const store = await readStore()
  return [...store.items].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )
}

export async function findDownloadByAccessCode(
  rawCode: string,
): Promise<{ item: DownloadItemStored | null; expired: boolean }> {
  const normalized = normalizeAccessCode(rawCode)
  const store = await readStore()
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
  const store = await readStore()
  const matched =
    store.items.find((item) => item.downloadCode.trim().toUpperCase() === normalized) || null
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
  const store = await readStore()
  const normalizedAccess = normalizeAccessCode(input.accessCode)

  if (store.items.some((item) => normalizeAccessCode(item.accessCode) === normalizedAccess)) {
    return { ok: false, error: `이미 등록된 액세스 코드입니다: ${normalizedAccess}` }
  }

  let downloadCode = generateDownloadCode()
  while (store.items.some((item) => item.downloadCode === downloadCode)) {
    downloadCode = generateDownloadCode()
  }

  const id = crypto.randomUUID()
  const createdAt = new Date().toISOString()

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
  await writeStore(store)
  return { ok: true, item }
}

export async function deleteDownloadItem(id: string): Promise<boolean> {
  const store = await readStore()
  const target = store.items.find((item) => item.id === id)
  if (!target) return false

  store.items = store.items.filter((item) => item.id !== id)
  await writeStore(store)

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
  const store = await readStore()
  const target = store.items.find((item) => item.id === id)
  if (!target) return
  target.downloadCount = (target.downloadCount || 0) + 1
  await writeStore(store)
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
