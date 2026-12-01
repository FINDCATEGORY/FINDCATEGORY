"use client"

import { useState } from "react"
import { ArrowRight, Search } from "lucide-react"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { STUDIO_FAQS, type StudioFaqItem } from "@/data/studio"
import type { StudioViewCommonProps } from "./types"

interface StudioFaqViewProps extends StudioViewCommonProps {
  searchQuery: string
}

const FAQ_CATEGORIES: Array<"전체" | StudioFaqItem["category"]> = [
  "전체",
  "제작 진행",
  "비용 · 계약",
  "운영 · 유지보수",
]

export function StudioFaqView({ searchQuery, onStartInquiry }: StudioFaqViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<"전체" | StudioFaqItem["category"]>("전체")
  const q = searchQuery.trim().toLowerCase()

  const items = STUDIO_FAQS.filter((faq) => {
    const matchesCat = selectedCategory === "전체" || faq.category === selectedCategory
    const matchesQuery =
      !q ||
      faq.question.toLowerCase().includes(q) ||
      faq.answer.toLowerCase().includes(q) ||
      faq.category.toLowerCase().includes(q)
    return matchesCat && matchesQuery
  })

  return (
    <div className="p-5 md:p-7 space-y-5 max-w-3xl">
      <div className="space-y-1">
        <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">자주 묻는 질문</h2>
        <p className="text-xs md:text-sm text-slate-500 dark:text-zinc-400">
          웹사이트 제작 진행 방식, 비용, 소유권 및 유지보수에 대해 자주 주시는 질문입니다.
        </p>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5">
        {FAQ_CATEGORIES.map((category) => {
          const count =
            category === "전체"
              ? STUDIO_FAQS.length
              : STUDIO_FAQS.filter((f) => f.category === category).length
          const active = selectedCategory === category
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-200/70 dark:hover:bg-zinc-700"
              }`}
            >
              {category} <span className="opacity-70 font-mono text-[10px]">({count})</span>
            </button>
          )
        })}
      </div>

      {items.length === 0 ? (
        <div className="py-12 rounded-2xl border border-slate-200/80 dark:border-zinc-800 flex flex-col items-center justify-center text-slate-400 dark:text-zinc-500 gap-2">
          <Search className="w-7 h-7 stroke-[1.5]" />
          <p className="text-xs">일치하는 질문이 없습니다.</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 px-4 md:px-5">
          <Accordion type="single" collapsible defaultValue={items[0]?.id} className="w-full">
            {items.map((faq) => (
              <AccordionItem key={faq.id} value={faq.id}>
                <AccordionTrigger className="text-left text-xs md:text-sm font-semibold text-slate-900 dark:text-zinc-100 hover:no-underline">
                  <span className="flex items-center gap-2">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 shrink-0">
                      {faq.category}
                    </span>
                    <span>{faq.question}</span>
                  </span>
                </AccordionTrigger>
                <AccordionContent className="text-xs md:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      )}

      <div className="rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-900/50 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-600 dark:text-zinc-300">
          찾으시는 답변이 없으신가요? 프로젝트 상황을 알려주시면 직접 안내해 드립니다.
        </div>
        <button
          type="button"
          onClick={() => onStartInquiry()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer shrink-0"
        >
          <span>1:1 제작 문의하기</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}
