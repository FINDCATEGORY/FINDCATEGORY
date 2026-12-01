import type { InquiryRecord } from "@/lib/validations/inquiry"

export type InquiryStorageProvider = "supabase" | "notion" | "log-only"

export interface InquiryStorageResult {
  provider: InquiryStorageProvider
  persisted: boolean
  detail?: string
}

/**
 * 제작 문의를 환경변수에 설정된 외부 영속 저장소(Supabase / Notion)에 저장합니다.
 * 외부 저장소가 아직 설정되지 않은 환경에서는 안전하게 구조화 로그로 기록합니다.
 */
export async function saveInquiryRecord(
  record: InquiryRecord,
): Promise<InquiryStorageResult> {
  const supabaseUrl = process.env.SUPABASE_URL?.trim()
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()

  if (supabaseUrl && supabaseKey) {
    const tableName = process.env.SUPABASE_INQUIRIES_TABLE?.trim() || "studio_inquiries"
    try {
      const res = await fetch(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/${tableName}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          inquiry_id: record.id,
          created_at: record.createdAt,
          name: record.name,
          company: record.company || null,
          email: record.email,
          phone: record.phone || null,
          project_type: record.projectType,
          budget_range: record.budgetRange,
          timeline: record.timeline,
          selected_plan: record.selectedPlan || null,
          reference_url: record.referenceUrl || null,
          message: record.message,
        }),
      })
      if (res.ok) {
        return { provider: "supabase", persisted: true }
      }
      const errText = await res.text().catch(() => "")
      console.error("[InquiryStorage] Supabase error:", res.status, errText)
      return {
        provider: "supabase",
        persisted: false,
        detail: `HTTP ${res.status}`,
      }
    } catch (err) {
      console.error("[InquiryStorage] Supabase exception:", err)
      return {
        provider: "supabase",
        persisted: false,
        detail: err instanceof Error ? err.message : "Unknown error",
      }
    }
  }

  const notionKey = process.env.NOTION_API_KEY?.trim()
  const notionDbId = process.env.NOTION_INQUIRIES_DATABASE_ID?.trim()

  if (notionKey && notionDbId) {
    try {
      const res = await fetch("https://api.notion.com/v1/pages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${notionKey}`,
          "Notion-Version": "2022-06-28",
        },
        body: JSON.stringify({
          parent: { database_id: notionDbId },
          properties: {
            Name: {
              title: [{ text: { content: `[${record.id}] ${record.name}` } }],
            },
            Email: { email: record.email },
            Company: {
              rich_text: [{ text: { content: record.company || "-" } }],
            },
            ProjectType: { select: { name: record.projectType } },
            BudgetRange: { select: { name: record.budgetRange } },
            Message: {
              rich_text: [{ text: { content: record.message.slice(0, 1900) } }],
            },
          },
        }),
      })
      if (res.ok) {
        return { provider: "notion", persisted: true }
      }
      const errText = await res.text().catch(() => "")
      console.error("[InquiryStorage] Notion error:", res.status, errText)
      return {
        provider: "notion",
        persisted: false,
        detail: `HTTP ${res.status}`,
      }
    } catch (err) {
      console.error("[InquiryStorage] Notion exception:", err)
      return {
        provider: "notion",
        persisted: false,
        detail: err instanceof Error ? err.message : "Unknown error",
      }
    }
  }

  // Fallback: structured server log when external storage env vars are not yet configured
  console.info("[InquiryStorage] Recorded inquiry (log-only mode):", JSON.stringify(record))
  return {
    provider: "log-only",
    persisted: true,
    detail: "External DB env not configured; recorded to server logs.",
  }
}
