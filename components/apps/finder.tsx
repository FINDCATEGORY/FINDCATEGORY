"use client"

import { ServiceSurveyShell } from "@/components/survey/service-survey-shell"
import type { SurveyCategoryId } from "@/data/website-survey"

export interface FinderProps {
  onClose?: () => void
  onOpenChatThread?: (threadId: string) => void
  onOpenSurveyWindow?: (category: SurveyCategoryId, title: string) => void
}

export function Finder({
  onClose,
  onOpenChatThread,
  onOpenSurveyWindow,
}: FinderProps) {
  return (
    <ServiceSurveyShell
      onClose={onClose}
      onOpenChatThread={onOpenChatThread}
      onOpenSurveyWindow={onOpenSurveyWindow}
    />
  )
}
