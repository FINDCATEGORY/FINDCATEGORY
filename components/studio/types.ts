import type { ProjectCategory } from "@/data/portfolio"

export type StudioSectionId =
  | "portfolio"
  | "services"
  | "process"
  | "pricing"
  | "faq"
  | "contact"

export interface InquiryPrefillDraft {
  projectType?: "landing" | "brand" | "saas" | "commerce" | "renewal" | "other"
  budgetRange?: "under-300" | "300-700" | "700-1500" | "over-1500" | "undecided"
  selectedPlan?: string
  referenceNote?: string
}

export interface StudioViewCommonProps {
  onNavigateSection: (
    section: StudioSectionId,
    options?: { category?: ProjectCategory | "all"; projectId?: string | null },
  ) => void
  onStartInquiry: (draft?: InquiryPrefillDraft) => void
  onOpenVideo?: (video: { name: string; url: string }) => void
  onOpenUrl?: (url: string, title?: string) => void
}
