import { STUDIO_CONFIG } from "@/data/studio"
import {
  BUDGET_RANGE_LABELS,
  PROJECT_TYPE_LABELS,
  TIMELINE_LABELS,
  type InquiryRecord,
} from "@/lib/validations/inquiry"

export interface InquiryNotifyResult {
  channels: string[]
  errors: string[]
}

function formatPlainSummary(record: InquiryRecord): string {
  return [
    `접수번호: ${record.id}`,
    `접수일시: ${record.createdAt}`,
    `담당자: ${record.name}${record.company ? ` (${record.company})` : ""}`,
    `이메일: ${record.email}`,
    record.phone ? `연락처: ${record.phone}` : null,
    `프로젝트 유형: ${PROJECT_TYPE_LABELS[record.projectType]}`,
    `예상 예산: ${BUDGET_RANGE_LABELS[record.budgetRange]}`,
    `희망 일정: ${TIMELINE_LABELS[record.timeline]}`,
    record.selectedPlan ? `선택 플랜: ${record.selectedPlan}` : null,
    record.referenceUrl ? `참고 URL: ${record.referenceUrl}` : null,
    "",
    "[상세 내용]",
    record.message,
  ]
    .filter((line): line is string => line !== null)
    .join("\n")
}

/**
 * 설정된 알림 채널(Resend 이메일 / Slack Webhook / Discord Webhook)로
 * 신규 제작 문의 접수 알림을 비동기 전송합니다.
 */
export async function notifyNewInquiry(record: InquiryRecord): Promise<InquiryNotifyResult> {
  const channels: string[] = []
  const errors: string[] = []
  const plainText = formatPlainSummary(record)

  const tasks: Array<Promise<void>> = []

  // 1. Resend Email Notification
  const resendKey = process.env.RESEND_API_KEY?.trim()
  const notifyTo = process.env.INQUIRY_NOTIFY_EMAIL?.trim()
  const fromEmail =
    process.env.INQUIRY_FROM_EMAIL?.trim() || `${STUDIO_CONFIG.brandName} Studio <onboarding@resend.dev>`

  if (resendKey && notifyTo) {
    tasks.push(
      (async () => {
        try {
          const res = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${resendKey}`,
            },
            body: JSON.stringify({
              from: fromEmail,
              to: [notifyTo],
              reply_to: record.email,
              subject: `[${STUDIO_CONFIG.brandName} 제작 문의] ${record.name}${record.company ? ` (${record.company})` : ""} - ${PROJECT_TYPE_LABELS[record.projectType]}`,
              text: plainText,
            }),
          })
          if (res.ok) {
            channels.push("resend")
          } else {
            errors.push(`resend:HTTP_${res.status}`)
          }
        } catch (err) {
          errors.push(`resend:${err instanceof Error ? err.message : "failed"}`)
        }
      })(),
    )
  }

  // 2. Slack Incoming Webhook
  const slackUrl = process.env.SLACK_WEBHOOK_URL?.trim()
  if (slackUrl) {
    tasks.push(
      (async () => {
        try {
          const res = await fetch(slackUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              text: `*신규 웹사이트 제작 문의 접수 (${record.id})*\n\`\`\`\n${plainText}\n\`\`\``,
            }),
          })
          if (res.ok) {
            channels.push("slack")
          } else {
            errors.push(`slack:HTTP_${res.status}`)
          }
        } catch (err) {
          errors.push(`slack:${err instanceof Error ? err.message : "failed"}`)
        }
      })(),
    )
  }

  // 3. Discord Webhook
  const discordUrl = process.env.DISCORD_WEBHOOK_URL?.trim()
  if (discordUrl) {
    tasks.push(
      (async () => {
        try {
          const res = await fetch(discordUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              content: `**신규 웹사이트 제작 문의 접수 (${record.id})**`,
              embeds: [
                {
                  title: `${record.name}${record.company ? ` · ${record.company}` : ""}`,
                  description: record.message.slice(0, 1800),
                  color: 0x2563eb,
                  fields: [
                    { name: "유형", value: PROJECT_TYPE_LABELS[record.projectType], inline: true },
                    { name: "예산", value: BUDGET_RANGE_LABELS[record.budgetRange], inline: true },
                    { name: "일정", value: TIMELINE_LABELS[record.timeline], inline: true },
                    { name: "이메일", value: record.email, inline: true },
                  ],
                  timestamp: record.createdAt,
                },
              ],
            }),
          })
          if (res.ok) {
            channels.push("discord")
          } else {
            errors.push(`discord:HTTP_${res.status}`)
          }
        } catch (err) {
          errors.push(`discord:${err instanceof Error ? err.message : "failed"}`)
        }
      })(),
    )
  }

  if (tasks.length > 0) {
    await Promise.allSettled(tasks)
  }

  return { channels, errors }
}
