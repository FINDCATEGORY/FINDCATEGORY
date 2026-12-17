import { NextResponse } from "next/server"
import { z } from "zod"
import {
  ADMIN_SESSION_COOKIE,
  createAdminSessionToken,
  getAdminPasswordStatus,
  getConfiguredAdminId,
  isAdminSessionActive,
  updateAdminPassword,
  verifyAdminCredentials,
  verifyAdminPassword,
} from "@/lib/admin-session"
import { adminLoginSchema } from "@/lib/validations/messages"

export const dynamic = "force-dynamic"

const adminChangePasswordSchema = z.object({
  currentPassword: z.string().min(1, "현재 비밀번호를 입력해 주세요."),
  newPassword: z
    .string()
    .trim()
    .min(4, "새 비밀번호는 4자 이상 입력해 주세요.")
    .max(100, "새 비밀번호는 100자 이내로 입력해 주세요."),
})

export async function GET() {
  const [isAdmin, status] = await Promise.all([
    isAdminSessionActive(),
    getAdminPasswordStatus(),
  ])
  const adminId = isAdmin ? await getConfiguredAdminId() : undefined
  return NextResponse.json({
    isAdmin,
    adminId,
    configured: status.configured,
    isDevFallback: status.isDevFallback,
  })
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { ok: false, error: "요청 형식이 올바르지 않습니다." },
      { status: 400 },
    )
  }

  const parsed = adminLoginSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "아이디와 비밀번호를 입력해 주세요." },
      { status: 400 },
    )
  }

  const verified = await verifyAdminCredentials(parsed.data.username, parsed.data.password)
  if (!verified.configured) {
    return NextResponse.json(
      { ok: false, error: "서버에 ADMIN_PASSWORD 환경변수가 설정되지 않았습니다." },
      { status: 503 },
    )
  }
  if (!verified.ok) {
    return NextResponse.json(
      { ok: false, error: "관리자 아이디 또는 비밀번호가 일치하지 않습니다." },
      { status: 401 },
    )
  }

  const token = createAdminSessionToken()
  const response = NextResponse.json({ ok: true, isAdmin: true })
  response.cookies.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  })
  return response
}

export async function PATCH(request: Request) {
  const isAdmin = await isAdminSessionActive()
  if (!isAdmin) {
    return NextResponse.json(
      { ok: false, error: "관리자 로그인 후 비밀번호를 변경할 수 있습니다." },
      { status: 401 },
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { ok: false, error: "요청 형식이 올바르지 않습니다." },
      { status: 400 },
    )
  }

  const parsed = adminChangePasswordSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "입력값을 확인해 주세요." },
      { status: 400 },
    )
  }

  const verified = await verifyAdminPassword(parsed.data.currentPassword)
  if (!verified.ok) {
    return NextResponse.json(
      { ok: false, error: "현재 비밀번호가 일치하지 않습니다." },
      { status: 401 },
    )
  }

  await updateAdminPassword(parsed.data.newPassword)
  return NextResponse.json({ ok: true })
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true, isAdmin: false })
  response.cookies.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  })
  return response
}
