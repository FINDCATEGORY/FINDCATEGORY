"use client"

import type { InquiryRecord } from "@/lib/validations/inquiry"

export const STUDIO_INQUIRIES_STORAGE_KEY = "findcategory_studio_inquiries"

export function getLocalInquiryReceipts(): InquiryRecord[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(STUDIO_INQUIRIES_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as InquiryRecord[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveLocalInquiryReceipt(record: InquiryRecord): InquiryRecord[] {
  if (typeof window === "undefined") return []
  const current = getLocalInquiryReceipts()
  const updated = [record, ...current.filter((item) => item.id !== record.id)].slice(0, 15)
  try {
    localStorage.setItem(STUDIO_INQUIRIES_STORAGE_KEY, JSON.stringify(updated))
  } catch {}
  return updated
}
