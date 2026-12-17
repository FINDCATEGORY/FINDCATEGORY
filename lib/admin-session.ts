import crypto from "crypto"
import fs from "fs/promises"
import path from "path"
import { cookies } from "next/headers"

export const ADMIN_SESSION_COOKIE = "fc_admin_session"
const SESSION_TTL_SECONDS = 60 * 60 * 12 // 12 hours
const ADMIN_CONFIG_PATH = path.join(process.cwd(), ".data", "admin-config.json")
const ENV_LOCAL_PATH = path.join(process.cwd(), ".env.local")

interface StoredAdminConfig {
  salt: string
  passwordHash: string
  baseEnvHash?: string
  updatedAt: string
}

function getSigningSecret(): string {
  const configured = process.env.ADMIN_SESSION_SECRET?.trim() || process.env.ADMIN_PASSWORD?.trim()
  if (configured) return configured
  return "dev-only-findcategory-session-secret"
}

function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex")
}

function hashPasswordWithSalt(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 32).toString("hex")
}

/**
 * 개발 환경에서는 .env.local 수정 시 서버 재시작 없이도 최신 환경변수를 반영합니다.
 * 운영 환경(production)에서는 process.env 값을 그대로 사용합니다.
 */
async function readConfiguredEnvVar(key: string): Promise<string> {
  if (process.env.NODE_ENV !== "production") {
    try {
      const raw = await fs.readFile(ENV_LOCAL_PATH, "utf-8")
      const pattern = new RegExp(`^${key}\\s*=\\s*(.*)$`)
      for (const line of raw.split(/\r?\n/)) {
        const trimmed = line.trim()
        if (!trimmed || trimmed.startsWith("#")) continue
        const match = trimmed.match(pattern)
        if (match) {
          let val = match[1].trim()
          if (
            (val.startsWith('"') && val.endsWith('"')) ||
            (val.startsWith("'") && val.endsWith("'"))
          ) {
            val = val.slice(1, -1)
          }
          if (val) return val
        }
      }
    } catch {
      // .env.local not present
    }
  }
  return process.env[key]?.trim() || ""
}

async function readConfiguredEnvPassword(): Promise<string> {
  return readConfiguredEnvVar("ADMIN_PASSWORD")
}

export async function getConfiguredAdminId(): Promise<string> {
  const envId = await readConfiguredEnvVar("ADMIN_ID")
  return envId || "admin"
}

async function readStoredAdminConfig(currentEnvPassword: string): Promise<StoredAdminConfig | null> {
  try {
    const raw = await fs.readFile(ADMIN_CONFIG_PATH, "utf-8")
    const parsed = JSON.parse(raw) as Partial<StoredAdminConfig>
    if (parsed.salt && parsed.passwordHash) {
      const currentEnvHash = sha256Hex(currentEnvPassword)
      // .env.local의 ADMIN_PASSWORD가 직접 수정되었으면 .env.local 값을 우선 적용
      if (parsed.baseEnvHash && parsed.baseEnvHash !== currentEnvHash) {
        return null
      }
      return {
        salt: String(parsed.salt),
        passwordHash: String(parsed.passwordHash),
        baseEnvHash: parsed.baseEnvHash,
        updatedAt: String(parsed.updatedAt || new Date().toISOString()),
      }
    }
  } catch {
    // File does not exist
  }
  return null
}

export async function updateAdminPassword(newPassword: string): Promise<void> {
  const currentEnvPassword = await readConfiguredEnvPassword()
  const salt = crypto.randomBytes(16).toString("hex")
  const passwordHash = hashPasswordWithSalt(newPassword, salt)
  const cfg: StoredAdminConfig = {
    salt,
    passwordHash,
    baseEnvHash: sha256Hex(currentEnvPassword),
    updatedAt: new Date().toISOString(),
  }
  try {
    await fs.mkdir(path.dirname(ADMIN_CONFIG_PATH), { recursive: true })
    await fs.writeFile(ADMIN_CONFIG_PATH, JSON.stringify(cfg, null, 2), "utf-8")
  } catch {
    // Read-only filesystem fallback
  }
}

export async function getAdminPasswordStatus(): Promise<{
  configured: boolean
  isDevFallback: boolean
  source: "custom" | "env" | "dev-fallback" | "none"
}> {
  const envPass = await readConfiguredEnvPassword()
  const stored = await readStoredAdminConfig(envPass)
  if (stored) {
    return { configured: true, isDevFallback: false, source: "custom" }
  }
  if (envPass) {
    return { configured: true, isDevFallback: false, source: "env" }
  }
  if (process.env.NODE_ENV !== "production") {
    return { configured: true, isDevFallback: true, source: "dev-fallback" }
  }
  return { configured: false, isDevFallback: false, source: "none" }
}

export async function verifyAdminPassword(input: string): Promise<{
  ok: boolean
  configured: boolean
}> {
  const envPass = await readConfiguredEnvPassword()
  const stored = await readStoredAdminConfig(envPass)
  if (stored) {
    const actual = Buffer.from(hashPasswordWithSalt(input, stored.salt), "hex")
    const expected = Buffer.from(stored.passwordHash, "hex")
    if (actual.length !== expected.length) {
      return { ok: false, configured: true }
    }
    return { ok: crypto.timingSafeEqual(actual, expected), configured: true }
  }

  const fallbackPass = process.env.NODE_ENV !== "production" ? "admin" : null
  const expectedPassword = envPass || fallbackPass

  if (!expectedPassword) {
    return { ok: false, configured: false }
  }

  const a = crypto.createHash("sha256").update(input).digest()
  const b = crypto.createHash("sha256").update(expectedPassword).digest()
  return { ok: crypto.timingSafeEqual(a, b), configured: true }
}

export async function verifyAdminCredentials(
  username: string,
  password: string,
): Promise<{
  ok: boolean
  configured: boolean
}> {
  const [expectedId, passCheck] = await Promise.all([
    getConfiguredAdminId(),
    verifyAdminPassword(password),
  ])
  if (!passCheck.configured) {
    return { ok: false, configured: false }
  }
  const inputIdHash = crypto.createHash("sha256").update(username.trim()).digest()
  const expectedIdHash = crypto.createHash("sha256").update(expectedId.trim()).digest()
  const idMatched = crypto.timingSafeEqual(inputIdHash, expectedIdHash)
  return { ok: idMatched && passCheck.ok, configured: true }
}

export function createAdminSessionToken(): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS
  const payload = `admin.${exp}`
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("hex")
  return `${payload}.${sig}`
}

export function verifyAdminSessionToken(token?: string | null): boolean {
  if (!token) return false
  const parts = token.split(".")
  if (parts.length !== 3 || parts[0] !== "admin") return false
  const exp = Number(parts[1])
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return false
  }
  const payload = `${parts[0]}.${parts[1]}`
  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("hex")
  const actualBuf = Buffer.from(parts[2])
  const expectedBuf = Buffer.from(expectedSig)
  if (actualBuf.length !== expectedBuf.length) return false
  return crypto.timingSafeEqual(actualBuf, expectedBuf)
}

export async function isAdminSessionActive(): Promise<boolean> {
  const cookieStore = await cookies()
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value
  return verifyAdminSessionToken(token)
}

export function generateClientAccessToken(): string {
  return crypto.randomBytes(24).toString("hex")
}

export function hashClientAccessToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex")
}

export function verifyClientAccessToken(
  token: string | null | undefined,
  expectedHash: string,
): boolean {
  if (!token || !expectedHash) return false
  const actualHash = hashClientAccessToken(token.trim())
  const a = Buffer.from(actualHash)
  const b = Buffer.from(expectedHash)
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}
