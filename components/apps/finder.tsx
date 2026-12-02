"use client"

import { ServiceSurveyShell } from "@/components/survey/service-survey-shell"

export interface FinderProps {
  onClose?: () => void
  onOpenChatThread?: (threadId: string) => void
}

export function Finder({ onClose, onOpenChatThread }: FinderProps) {
  return <ServiceSurveyShell onClose={onClose} onOpenChatThread={onOpenChatThread} />
}
