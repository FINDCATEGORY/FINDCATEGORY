import { z } from "zod"

export type DownloadSourceType = "upload" | "url"

export interface DownloadItemStored {
  id: string
  accessCode: string
  downloadCode: string
  title: string
  description?: string
  sourceType: DownloadSourceType
  storedFileName?: string
  originalFileName?: string
  fileSize?: number
  mimeType?: string
  externalUrl?: string
  downloadCount: number
  expiresAt?: string
  createdAt: string
}

export interface DownloadItemPublic {
  id: string
  downloadCode: string
  title: string
  description?: string
  sourceType: DownloadSourceType
  originalFileName?: string
  fileSize?: number
  mimeType?: string
  downloadCount: number
  expiresAt?: string
  createdAt: string
}

export const verifyAccessCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, "액세스 코드를 2자 이상 입력해 주세요.")
    .max(64, "액세스 코드는 64자 이내로 입력해 주세요."),
})

export const createUrlDownloadSchema = z.object({
  accessCode: z
    .string()
    .trim()
    .min(2, "액세스 코드를 2자 이상 입력해 주세요.")
    .max(40, "액세스 코드는 40자 이내로 입력해 주세요.")
    .regex(/^[A-Za-z0-9가-힣_-]+$/, "액세스 코드는 영문, 숫자, 한글, -, _ 만 사용할 수 있습니다."),
  title: z
    .string()
    .trim()
    .min(1, "파일 제목을 입력해 주세요.")
    .max(120, "파일 제목은 120자 이내로 입력해 주세요."),
  description: z.string().trim().max(400).optional().or(z.literal("")),
  externalUrl: z
    .string()
    .trim()
    .min(4, "다운로드 URL을 입력해 주세요.")
    .max(1000, "URL이 너무 깁니다.")
    .refine(
      (val) => {
        try {
          const normalized = /^https?:\/\//i.test(val) ? val : `https://${val}`
          const parsed = new URL(normalized)
          return (
            (parsed.protocol === "http:" || parsed.protocol === "https:") &&
            parsed.hostname.includes(".")
          )
        } catch {
          return false
        }
      },
      { message: "유효한 다운로드 URL(http:// 또는 https://)을 입력해 주세요." },
    ),
  expiresAt: z
    .string()
    .trim()
    .regex(/^(\d{4}-\d{2}-\d{2})?$/, "만료일 형식이 올바르지 않습니다.")
    .optional()
    .or(z.literal("")),
})

export function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return ""
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function isDownloadExpired(expiresAt?: string): boolean {
  if (!expiresAt) return false
  const endOfDay = new Date(`${expiresAt}T23:59:59+09:00`)
  if (Number.isNaN(endOfDay.getTime())) return false
  return Date.now() > endOfDay.getTime()
}
